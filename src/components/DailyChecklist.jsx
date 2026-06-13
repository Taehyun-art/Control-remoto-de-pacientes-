import { useState, useEffect } from 'react'
import { Check, X, RefreshCcw, Info } from 'lucide-react'

function DailyChecklist({ treatments, doseLogs, setDoseLogs }) {
  const today = new Date().toISOString().split('T')[0]

  useEffect(() => {
    // Generate logs for today if they don't exist
    // Using functional update to avoid duplication issues and stale state
    setDoseLogs(prevLogs => {
      const activeTreatments = treatments.filter(t => t.isActive)
      const newLogs = []

      activeTreatments.forEach(treatment => {
        const times = treatment.dailyTimes.split(',').map(t => t.trim())
        times.forEach(time => {
          const exists = prevLogs.find(log =>
            log.dateString === today &&
            log.treatmentId === treatment.id &&
            log.scheduledTime === time
          )

          if (!exists) {
            newLogs.push({
              id: Date.now() + Math.random(),
              treatmentId: treatment.id,
              treatmentName: treatment.name,
              doseText: treatment.dose,
              dateString: today,
              scheduledTime: time,
              status: 'PENDING',
              loggedTimestamp: 0
            })
          }
        })
      })

      if (newLogs.length === 0) return prevLogs
      return [...prevLogs, ...newLogs]
    })
  }, [treatments, today, setDoseLogs])

  const todayLogs = doseLogs
    .filter(log => log.dateString === today)
    .sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime))

  const updateStatus = (logId, status) => {
    setDoseLogs(prev => prev.map(log =>
      log.id === logId
        ? { ...log, status, loggedTimestamp: status === 'PENDING' ? 0 : Date.now() }
        : log
    ))
  }

  if (todayLogs.length === 0) {
    return (
      <div className="empty-state">
        <Info size={64} />
        <h2>No hay dosis hoy</h2>
        <p>Agregue tratamientos crónicos activos en la pestaña 'Tratamientos' para autogenerar su agenda diaria de tomas médicas.</p>
      </div>
    )
  }

  return (
    <div className="checklist-container">
      <h3>Dosis Programadas de Hoy</h3>
      <p className="subtitle">Evite omitir dosis de sus tratamientos para mantener estable su salud críptica.</p>

      <div className="dose-list">
        {todayLogs.map(log => (
          <div key={log.id} className={`dose-card ${log.status.toLowerCase()}`}>
            <div className="dose-header">
              <div className="time-info">
                <span className={`status-dot ${log.status.toLowerCase()}`}></span>
                <strong>Hora: {log.scheduledTime}</strong>
              </div>
              <span className={`status-badge ${log.status.toLowerCase()}`}>
                {log.status === 'TAKEN' ? 'Tomada' : log.status === 'MISSED' ? 'Omitida' : 'Pendiente'}
              </span>
            </div>

            <div className="dose-body">
              <h4>{log.treatmentName}</h4>
              <p>Dosis recomendada: {log.doseText}</p>
            </div>

            <div className="dose-footer">
              {log.status === 'PENDING' ? (
                <>
                  <button className="btn-missed" onClick={() => updateStatus(log.id, 'MISSED')}>
                    Omitir
                  </button>
                  <button className="btn-taken" onClick={() => updateStatus(log.id, 'TAKEN')}>
                    <Check size={16} /> Tomada
                  </button>
                </>
              ) : (
                <>
                  <span className={`feedback-text ${log.status.toLowerCase()}`}>
                    {log.status === 'TAKEN' ? '✓ Registrada con éxito' : '⚠ Advertencia de salud activa'}
                  </span>
                  <button className="btn-reset" onClick={() => updateStatus(log.id, 'PENDING')}>
                    <RefreshCcw size={14} /> Corregir
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default DailyChecklist
