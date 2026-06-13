import { useState, useEffect } from 'react'
import DailyChecklist from './components/DailyChecklist'
import Treatments from './components/Treatments'
import Reports from './components/Reports'
import { Activity, Pill, FileText, CheckCircle, AlertCircle } from 'lucide-react'

function App() {
  const [activeTab, setActiveTab] = useState('checklist')
  const [treatments, setTreatments] = useState(() => {
    const saved = localStorage.getItem('treatments')
    return saved ? JSON.parse(saved) : []
  })
  const [doseLogs, setDoseLogs] = useState(() => {
    const saved = localStorage.getItem('doseLogs')
    return saved ? JSON.parse(saved) : []
  })
  const [reports, setReports] = useState(() => {
    const saved = localStorage.getItem('reports')
    return saved ? JSON.parse(saved) : []
  })

  useEffect(() => {
    localStorage.setItem('treatments', JSON.stringify(treatments))
  }, [treatments])

  useEffect(() => {
    localStorage.setItem('doseLogs', JSON.stringify(doseLogs))
  }, [doseLogs])

  useEffect(() => {
    localStorage.setItem('reports', JSON.stringify(reports))
  }, [reports])

  // Get compliance for header
  const today = new Date().toISOString().split('T')[0]
  const todayLogs = doseLogs.filter(log => log.dateString === today)
  const totalToday = todayLogs.length
  const takenToday = todayLogs.filter(log => log.status === 'TAKEN').length
  const compliancePercent = totalToday > 0 ? Math.round((takenToday / totalToday) * 100) : 100
  const hasMissed = todayLogs.some(log => log.status === 'MISSED')

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
          <div>
            <span className="label-medium">MONITOR DE SALUD</span>
            <h1>Tratamientos Crónicos</h1>
          </div>
          <div className="compliance-badge">
            <CheckCircle size={16} />
            <span>{compliancePercent}%</span>
          </div>
        </div>

        {hasMissed && (
          <div className="alert-banner">
            <AlertCircle size={24} />
            <div>
              <strong>ADVERTENCIA CRÍTICA</strong>
              <p>Se omitió una o más dosis crónicas hoy. Esto aumenta el riesgo clínico. Registre sus causas y genere un Reporte Médico IA.</p>
            </div>
          </div>
        )}
      </header>

      <nav className="tab-row">
        <button
          className={activeTab === 'checklist' ? 'active' : ''}
          onClick={() => setActiveTab('checklist')}
        >
          Checklist Hoy
        </button>
        <button
          className={activeTab === 'treatments' ? 'active' : ''}
          onClick={() => setActiveTab('treatments')}
        >
          Tratamientos
        </button>
        <button
          className={activeTab === 'reports' ? 'active' : ''}
          onClick={() => setActiveTab('reports')}
        >
          Reporte IA
        </button>
      </nav>

      <main className="tab-content">
        {activeTab === 'checklist' && (
          <DailyChecklist
            treatments={treatments}
            doseLogs={doseLogs}
            setDoseLogs={setDoseLogs}
          />
        )}
        {activeTab === 'treatments' && (
          <Treatments
            treatments={treatments}
            setTreatments={setTreatments}
          />
        )}
        {activeTab === 'reports' && (
          <Reports
            treatments={treatments}
            doseLogs={doseLogs}
            reports={reports}
            setReports={setReports}
          />
        )}
      </main>
    </div>
  )
}

export default App
