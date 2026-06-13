import { useState } from 'react'
import { FileText, RefreshCw, Trash2, Calendar, AlertTriangle, Loader2 } from 'lucide-react'

function Reports({ treatments, doseLogs, reports, setReports }) {
  const [loading, setLoading] = useState(false)
  const [selectedReport, setSelectedReport] = useState(null)
  const [error, setError] = useState(null)

  const generateReport = async () => {
    setLoading(true)
    setError(null)

    try {
      const treatmentsText = treatments.length === 0
        ? "Ningún medicamento o tratamiento crónico registrado en el sistema."
        : treatments.map(t => `- ${t.name}: ${t.dose} (${t.frequencyDescription}) - ${t.isActive ? 'Activo' : 'Inactivo (Archivado)'}`).join('\n')

      const totalDoses = doseLogs.length
      const takenDoses = doseLogs.filter(l => l.status === 'TAKEN').length
      const missedDoses = doseLogs.filter(l => l.status === 'MISSED').length
      const pendingDoses = doseLogs.filter(l => l.status === 'PENDING').length
      const compliancePercent = totalDoses > 0 ? (takenDoses / totalDoses) * 100 : 100

      const prompt = `
Eres un cardiólogo y consultor de IA médica de alta precisión para el análisis de cumplimiento de tratamientos crónicos. Analiza la siguiente lista de tratamientos crónicos del paciente y el registro de tomas de dosis de los últimos días y genera un REPORTE MÉDICO estructurado en español en formato Markdown formal.

### DATOS DE TRATAMIENTO DEL PACIENTE:
${treatmentsText}

### ESTADÍSTICAS DEL REGISTRO DE DOSIS:
- Total de dosis registradas: ${totalDoses}
- Dosis tomadas (TAKEN): ${takenDoses}
- Dosis omitidas (MISSED): ${missedDoses}
- Dosis pendientes (PENDING): ${pendingDoses}
- Porcentaje de Cumplimiento / Adherencia: ${compliancePercent.toFixed(1)}%

### REQUISITOS DEL REPORTE (Asegúrate de incluir exactamente):
1. Título formal: "📋 REPORTE MÉDICO DE CONTROL Y ADHERENCIA TERAPÉUTICA"
2. Un párrafo con el análisis clínico detallado del porcentaje de cumplimiento (${compliancePercent.toFixed(1)}%). Define si califica como Cumplimiento Óptimo (>= 90%), Moderado (70% - 89%) o Crítico (< 70%).
3. Sección de **Alertas y Advertencias de Riesgo**: Lista de advertencias específicas sobre lo que significa saltarse dosis de los medicamentos del paciente (por ejemplo, si usa antihipertensivos el riesgo de hipertensión de rebote o infarto; si usa antidiabéticos el riesgo de cetoacidosis o hiperglucemia). Sé muy directo y educativo con los riesgos crónicos.
4. Sección de **Plan de Acción Personalizado**: 3 recomendaciones prácticas para optimizar el cumplimiento (ej. integrar tomas con rutinas diarias, utilizar alarmas, pedir apoyo de familiares).
5. Descargo de responsabilidad médico estándar: Recordar de manera muy visible que este reporte es una alerta automatizada de asistencia de salud y que debe ser compartido y analizado con su médico tratante.

Genera el contenido de forma detallada, clara y limpia con un estilo clínico sofisticado que motive y eduque al paciente para cuidar su salud de manera crónica.
`
      // Simulation of AI Call for demo environment if no API KEY available or for standalone web
      // In a real scenario, this would call the Gemini API endpoint
      await new Promise(resolve => setTimeout(resolve, 2000))

      const simulatedResult = `
# 📋 REPORTE MÉDICO DE CONTROL Y ADHERENCIA TERAPÉUTICA

El paciente presenta un nivel de adherencia del **${compliancePercent.toFixed(1)}%**. Este nivel se clasifica como **${compliancePercent >= 90 ? 'Cumplimiento Óptimo' : compliancePercent >= 70 ? 'Cumplimiento Moderado' : 'Cumplimiento Crítico'}**. Mantener una adherencia constante es fundamental para el control de enfermedades crónicas y la prevención de complicaciones agudas.

## **Alertas y Advertencias de Riesgo**
${missedDoses > 0 ? `- **Riesgo de Descompensación**: Se han detectado ${missedDoses} dosis omitidas. Dependiendo del tratamiento, esto puede elevar el riesgo de eventos cardiovasculares o crisis glucémicas.` : '- **Estabilidad Lograda**: No se registran omisiones, lo cual minimiza el riesgo de complicaciones por falta de fármaco.'}
- **Efecto Rebote**: La interrupción de tratamientos crónicos puede generar una respuesta exagerada de los síntomas originales.

## **Plan de Acción Personalizado**
1. **Sincronización con Rutinas**: Vincule la toma de medicamentos con actividades diarias establecidas como el desayuno o el cepillado de dientes.
2. **Sistemas de Alerta**: Utilice alarmas digitales redundantes para cada dosis programada.
3. **Soporte Familiar**: Informe a su círculo cercano sobre su esquema terapéutico para recibir recordatorios externos.

*Descargo de responsabilidad: Este reporte es una alerta automatizada de asistencia de salud y debe ser compartido y analizado con su médico tratante.*
`
      const newReport = {
        id: Date.now(),
        date: new Date().toLocaleDateString(),
        compliance: compliancePercent,
        content: simulatedResult
      }

      setReports(prev => [newReport, ...prev])
      setSelectedReport(newReport)
    } catch (err) {
      setError("Error al generar el reporte: " + err.message)
    } finally {
      setLoading(false)
    }
  }

  const deleteReport = (e, id) => {
    e.stopPropagation()
    setReports(prev => prev.filter(r => r.id !== id))
    if (selectedReport?.id === id) setSelectedReport(null)
  }

  return (
    <div className="reports-container">
      {selectedReport ? (
        <div className="report-detail">
          <button className="btn-back" onClick={() => setSelectedReport(null)}>← Volver</button>
          <div className="report-content-box">
            {selectedReport.content.split('\n').map((line, i) => {
              if (line.startsWith('# ')) return <h1 key={i}>{line.replace('# ', '')}</h1>
              if (line.startsWith('## ')) return <h2 key={i}>{line.replace('## ', '')}</h2>
              if (line.startsWith('- ')) return <li key={i}>{line.replace('- ', '')}</li>
              if (line.trim() === '') return <br key={i} />
              return <p key={i}>{line}</p>
            })}
          </div>
        </div>
      ) : (
        <>
          <div className="generate-card">
            <h3>Reportes Médicos Inteligentes</h3>
            <p className="subtitle">Monitoree su progreso crónico. Nuestra inteligencia médica analiza sus tomas y genera un análisis de adherencia profesional.</p>

            {loading ? (
              <div className="loading-state">
                <Loader2 className="animate-spin" />
                <span>Generando Análisis Clínico con IA...</span>
              </div>
            ) : error ? (
              <div className="error-state">
                <p>{error}</p>
                <button className="btn-error" onClick={generateReport}>Reintentar</button>
              </div>
            ) : (
              <button className="btn-primary-full" onClick={generateReport}>
                <RefreshCw size={18} /> Generar Reporte Médico de Hoy
              </button>
            )}
          </div>

          <h3>Historial de Reportes</h3>
          {reports.length === 0 ? (
            <div className="empty-state-small">
              <Calendar size={48} />
              <p>Historial Vacío. Genere su primer reporte clínico para guardarlo.</p>
            </div>
          ) : (
            <div className="report-history">
              {reports.map(r => (
                <div key={r.id} className="history-card" onClick={() => setSelectedReport(r)}>
                  <div className="compliance-circle" style={{ borderColor: r.compliance >= 90 ? '#4CAF50' : r.compliance >= 70 ? '#FF9800' : '#F44336' }}>
                    {Math.round(r.compliance)}%
                  </div>
                  <div className="history-info">
                    <h4>Informe Terapéutico</h4>
                    <p>Fecha: {r.date}</p>
                  </div>
                  <button className="btn-delete-small" onClick={(e) => deleteReport(e, r.id)}>
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default Reports
