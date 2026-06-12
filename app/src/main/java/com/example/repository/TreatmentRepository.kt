package com.example.repository

import com.example.database.AppDao
import com.example.database.DoseLog
import com.example.database.MedicalReport
import com.example.database.Treatment
import kotlinx.coroutines.flow.Flow
import java.text.SimpleDateFormat
import java.util.*

class TreatmentRepository(private val appDao: AppDao) {

    val allTreatments: Flow<List<Treatment>> = appDao.getAllTreatments()
    val allReports: Flow<List<MedicalReport>> = appDao.getAllMedicalReports()
    val allDoseLogs: Flow<List<DoseLog>> = appDao.getAllDoseLogs()

    fun getDoseLogsByDate(date: String): Flow<List<DoseLog>> {
        return appDao.getDoseLogsByDate(date)
    }

    suspend fun addTreatment(treatment: Treatment): Long {
        val id = appDao.insertTreatment(treatment)
        generateDoseLogsForDate(getTodayDateString())
        return id
    }

    suspend fun updateTreatment(treatment: Treatment) {
        appDao.updateTreatment(treatment)
        generateDoseLogsForDate(getTodayDateString())
    }

    suspend fun deleteTreatment(treatment: Treatment) {
        appDao.deleteTreatment(treatment)
        appDao.deleteDoseLogsForTreatment(treatment.id)
    }

    suspend fun updateDoseLogStatus(id: Int, status: String, timestamp: Long) {
        appDao.updateDoseLogStatus(id, status, timestamp)
    }

    suspend fun insertMedicalReport(report: MedicalReport): Long {
        return appDao.insertMedicalReport(report)
    }

    suspend fun deleteMedicalReport(id: Int) {
        appDao.deleteMedicalReport(id)
    }

    suspend fun generateDoseLogsForDate(date: String) {
        val activeTreatments = appDao.getActiveTreatmentsSync()
        val existingLogs = appDao.getDoseLogsByDateSync(date)
        val logsToInsert = mutableListOf<DoseLog>()

        for (treatment in activeTreatments) {
            val treatmentHasLogs = existingLogs.any { it.treatmentId == treatment.id }
            if (!treatmentHasLogs) {
                val times = treatment.dailyTimes.split(",")
                    .map { it.trim() }
                    .filter { it.isNotEmpty() }

                for (time in times) {
                    logsToInsert.add(
                        DoseLog(
                            treatmentId = treatment.id,
                            treatmentName = treatment.name,
                            doseText = treatment.dose,
                            scheduledTime = time,
                            dateString = date,
                            status = "PENDING",
                            loggedTimestamp = 0L
                        )
                    )
                }
            }
        }

        if (logsToInsert.isNotEmpty()) {
            appDao.insertDoseLogs(logsToInsert)
        }
    }

    fun getTodayDateString(): String {
        val sdf = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault())
        return sdf.format(Date())
    }
}
