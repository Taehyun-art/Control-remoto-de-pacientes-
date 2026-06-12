package com.example.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.api.GeminiClient
import com.example.database.AppDatabase
import com.example.database.DoseLog
import com.example.database.MedicalReport
import com.example.database.Treatment
import com.example.repository.TreatmentRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

sealed interface ReportState {
    object Idle : ReportState
    object Loading : ReportState
    data class Success(val markdownContent: String) : ReportState
    data class Error(val message: String) : ReportState
}

class TreatmentViewModel(application: Application) : AndroidViewModel(application) {

    private val repository: TreatmentRepository

    val allTreatments: StateFlow<List<Treatment>>
    val allReports: StateFlow<List<MedicalReport>>
    val allDoseLogs: StateFlow<List<DoseLog>>

    private val _todayDoseLogs = MutableStateFlow<List<DoseLog>>(emptyList())
    val todayDoseLogs: StateFlow<List<DoseLog>> = _todayDoseLogs.asStateFlow()

    private val _reportState = MutableStateFlow<ReportState>(ReportState.Idle)
    val reportState: StateFlow<ReportState> = _reportState.asStateFlow()

    private val _selectedReport = MutableStateFlow<MedicalReport?>(null)
    val selectedReport: StateFlow<MedicalReport?> = _selectedReport.asStateFlow()

    init {
        val appDao = AppDatabase.getDatabase(application).appDao()
        repository = TreatmentRepository(appDao)

        allTreatments = repository.allTreatments.stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5000),
            initialValue = emptyList()
        )

        allReports = repository.allReports.stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5000),
            initialValue = emptyList()
        )

        allDoseLogs = repository.allDoseLogs.stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5000),
            initialValue = emptyList()
        )

        // Generate logs for today on start and monitor today's doses
        viewModelScope.launch {
            val today = repository.getTodayDateString()
            repository.generateDoseLogsForDate(today)
            
            // Collect today's dose logs as they change
            repository.getDoseLogsByDate(today).collect { logs ->
                _todayDoseLogs.value = logs
            }
        }
    }

    fun selectReport(report: MedicalReport?) {
        _selectedReport.value = report
    }

    fun clearReportState() {
        _reportState.value = ReportState.Idle
    }

    fun addTreatment(
        name: String,
        dose: String,
        frequencyDescription: String,
        dailyTimes: String,
        notes: String
    ) {
        viewModelScope.launch {
            val treatment = Treatment(
                name = name,
                dose = dose,
                frequencyDescription = frequencyDescription,
                dailyTimes = dailyTimes,
                notes = notes,
                isActive = true
            )
            repository.addTreatment(treatment)
        }
    }

    fun updateTreatment(treatment: Treatment) {
        viewModelScope.launch {
            repository.updateTreatment(treatment)
        }
    }

    fun deleteTreatment(treatment: Treatment) {
        viewModelScope.launch {
            repository.deleteTreatment(treatment)
        }
    }

    fun markDoseAsTaken(doseLog: DoseLog) {
        viewModelScope.launch {
            repository.updateDoseLogStatus(
                id = doseLog.id,
                status = "TAKEN",
                timestamp = System.currentTimeMillis()
            )
        }
    }

    fun markDoseAsMissed(doseLog: DoseLog) {
        viewModelScope.launch {
            repository.updateDoseLogStatus(
                id = doseLog.id,
                status = "MISSED",
                timestamp = System.currentTimeMillis()
            )
        }
    }

    fun resetDoseStatus(doseLog: DoseLog) {
        viewModelScope.launch {
            repository.updateDoseLogStatus(
                id = doseLog.id,
                status = "PENDING",
                timestamp = 0L
            )
        }
    }

    fun generateMedicalReport() {
        viewModelScope.launch {
            _reportState.value = ReportState.Loading
            try {
                val treatmentList = allTreatments.value
                val doseLogsList = allDoseLogs.value

                val treatmentsText = if (treatmentList.isEmpty()) {
                    "Ningún medicamento o tratamiento crónico registrado en el sistema."
                } else {
                    treatmentList.joinToString(separator = "\n") {
                        "- ${it.name}: ${it.dose} (${it.frequencyDescription}) - ${if (it.isActive) "Activo" else "Inactivo (Archivado)"}"
                    }
                }

                val totalDoses = doseLogsList.size
                val takenDoses = doseLogsList.count { it.status == "TAKEN" }
                val missedDoses = doseLogsList.count { it.status == "MISSED" }
                val pendingDoses = doseLogsList.count { it.status == "PENDING" }
                val compliancePercent = if (totalDoses > 0) {
                    (takenDoses.toDouble() / totalDoses.toDouble()) * 100
                } else {
                    100.0
                }

                // Clinical summary content prompt
                val prompt = """
                Eres un cardiólogo y consultor de IA médica de alta precisión para el análisis de cumplimiento de tratamientos crónicos. Analiza la siguiente lista de tratamientos crónicos del paciente y el registro de tomas de dosis de los últimos días y genera un REPORTE MÉDICO estructurado en español en formato Markdown formal.

                ### DATOS DE TRATAMIENTO DEL PACIENTE:
                $treatmentsText

                ### ESTADÍSTICAS DEL REGISTRO DE DOSIS:
                - Total de dosis registradas: $totalDoses
                - Dosis tomadas (TAKEN): $takenDoses
                - Dosis omitidas (MISSED): $missedDoses
                - Dosis pendientes (PENDING): $pendingDoses
                - Porcentaje de Cumplimiento / Adherencia: ${String.format(Locale.getDefault(), "%.1f", compliancePercent)}%

                ### REQUISITOS DEL REPORTE (Asegúrate de incluir exactamente):
                1. Título formal: "📋 REPORTE MÉDICO DE CONTROL Y ADHERENCIA TERAPÉUTICA"
                2. Un párrafo con el análisis clínico detallado del porcentaje de cumplimiento (${String.format(Locale.getDefault(), "%.1f", compliancePercent)}%). Define si califica como Cumplimiento Óptimo (>= 90%), Moderado (70% - 89%) o Crítico (< 70%).
                3. Sección de **Alertas y Advertencias de Riesgo**: Lista de advertencias específicas sobre lo que significa saltarse dosis de los medicamentos del paciente (por ejemplo, si usa antihipertensivos el riesgo de hipertensión de rebote o infarto; si usa antidiabéticos el riesgo de cetoacidosis o hiperglucemia). Sé muy directo y educativo con los riesgos crónicos.
                4. Sección de **Plan de Acción Personalizado**: 3 recomendaciones prácticas para optimizar el cumplimiento (ej. integrar tomas con rutinas diarias, utilizar alarmas, pedir apoyo de familiares).
                5. Descargo de responsabilidad médico estándar: Recordar de manera muy visible que este reporte es una alerta automatizada de asistencia de salud y que debe ser compartido y analizado con su médico tratante.

                Genera el contenido de forma detallada, clara y limpia con un estilo clínico sofisticado que motive y eduque al paciente para cuidar su salud de manera crónica.
                """.trimIndent()

                val result = GeminiClient.generateReport(prompt)

                if (result.startsWith("Error") && result.contains("Gemini")) {
                    _reportState.value = ReportState.Error(result)
                } else {
                    // Create formatted date ranges or simple string dates
                    val sdf = SimpleDateFormat("dd/MM/yyyy", Locale.getDefault())
                    val currentDate = sdf.format(Date())

                    val newReport = MedicalReport(
                        rangeStartDateString = "Histórico",
                        rangeEndDateString = currentDate,
                        adherenceRatePercentage = compliancePercent,
                        contentMarkdown = result
                    )
                    repository.insertMedicalReport(newReport)
                    _reportState.value = ReportState.Success(result)
                }
            } catch (e: Exception) {
                _reportState.value = ReportState.Error("Error: ${e.localizedMessage ?: e.message ?: "Desconocido"}")
            }
        }
    }

    fun deleteReport(report: MedicalReport) {
        viewModelScope.launch {
            repository.deleteMedicalReport(report.id)
            if (selectedReport.value?.id == report.id) {
                _selectedReport.value = null
            }
        }
    }
}
