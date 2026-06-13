import { useState } from 'react'
import { Plus, Trash2, List, Archive, Check } from 'lucide-react'

function Treatments({ treatments, setTreatments }) {
  const [showAddForm, setShowAddForm] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    dose: '',
    frequencyDescription: 'Cada 24 horas',
    dailyTimes: '08:00',
    notes: ''
  })

  const presets = [
    { label: 'Una vez al día', times: '08:00', freq: 'Cada 24 horas' },
    { label: 'Dos veces al día', times: '08:00, 20:00', freq: 'Cada 12 horas' },
    { label: 'Tres veces al día', times: '08:00, 16:00, 24:00', freq: 'Cada 8 horas' }
  ]

  const handleAdd = (e) => {
    e.preventDefault()
    if (!formData.name || !formData.dose) return

    const newTreatment = {
      ...formData,
      id: Date.now(),
      isActive: true,
      startDate: Date.now()
    }
    setTreatments(prev => [...prev, newTreatment])
    setShowAddForm(false)
    setFormData({
      name: '',
      dose: '',
      frequencyDescription: 'Cada 24 horas',
      dailyTimes: '08:00',
      notes: ''
    })
  }

  const toggleActive = (id) => {
    setTreatments(prev => prev.map(t =>
      t.id === id ? { ...t, isActive: !t.isActive } : t
    ))
  }

  const deleteTreatment = (id) => {
    if (window.confirm('¿Eliminar este tratamiento?')) {
      setTreatments(prev => prev.filter(t => t.id !== id))
    }
  }

  return (
    <div className="treatments-container">
      <div className="section-header">
        <h3>Tratamientos bajo Control</h3>
        <button className="btn-icon-primary" onClick={() => setShowAddForm(true)}>
          <Plus size={24} />
        </button>
      </div>

      {treatments.length === 0 && !showAddForm ? (
        <div className="empty-state">
          <List size={64} />
          <h2>Sin tratamientos activos</h2>
          <p>Agregue medicamentos crónicos (Insulina, Metformina, Losartán, etc.) para monitorear sus dosis diarias.</p>
          <button className="btn-primary" onClick={() => setShowAddForm(true)}>
            Registrar Primer Medicamento
          </button>
        </div>
      ) : (
        <div className="treatment-list">
          {treatments.map(t => (
            <div key={t.id} className={`treatment-card ${!t.isActive ? 'archived' : ''}`}>
              <div className="treatment-main">
                <div>
                  <h4>{t.name}</h4>
                  <p className="dose">Dosis: {t.dose}</p>
                </div>
                <button className="btn-delete" onClick={() => deleteTreatment(t.id)}>
                  <Trash2 size={20} />
                </button>
              </div>
              <div className="treatment-details">
                <div className="meta">
                  <p><strong>Frecuencia:</strong> {t.frequencyDescription}</p>
                  <p><strong>Horas:</strong> {t.dailyTimes}</p>
                </div>
                <button
                  className={`btn-toggle ${t.isActive ? 'btn-archive' : 'btn-activate'}`}
                  onClick={() => toggleActive(t.id)}
                >
                  {t.isActive ? 'Archivar' : 'Activar'}
                </button>
              </div>
              {t.notes && (
                <div className="treatment-notes">
                  <p>Nota clínica: {t.notes}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showAddForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Agregar Tratamiento Crónico</h3>
            <p className="subtitle">Configure las dosis para asegurar el monitoreo terapéutico continuo.</p>

            <form onSubmit={handleAdd}>
              <div className="form-group">
                <label htmlFor="treatment-name">Nombre del medicamento (ej: Metformina)</label>
                <input
                  id="treatment-name"
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="treatment-dose">Dosis sugerida (ej: 850 mg / 1 Tableta)</label>
                <input
                  id="treatment-dose"
                  type="text"
                  value={formData.dose}
                  onChange={e => setFormData({...formData, dose: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label>Frecuencia de Dosificación:</label>
                <div className="preset-grid">
                  {presets.map(p => (
                    <button
                      key={p.label}
                      type="button"
                      className={formData.frequencyDescription === p.freq ? 'active' : ''}
                      onClick={() => setFormData({...formData, frequencyDescription: p.freq, dailyTimes: p.times})}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="treatment-freq">Descripción de frecuencia</label>
                <input
                  id="treatment-freq"
                  type="text"
                  value={formData.frequencyDescription}
                  onChange={e => setFormData({...formData, frequencyDescription: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label htmlFor="treatment-times">Horas de toma (separado por comas)</label>
                <input
                  id="treatment-times"
                  type="text"
                  value={formData.dailyTimes}
                  onChange={e => setFormData({...formData, dailyTimes: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label htmlFor="treatment-notes">Notas o advertencias médicas (Opcional)</label>
                <textarea
                  id="treatment-notes"
                  value={formData.notes}
                  onChange={e => setFormData({...formData, notes: e.target.value})}
                />
              </div>

              <div className="form-actions">
                <button type="button" className="btn-text" onClick={() => setShowAddForm(false)}>Cancelar</button>
                <button type="submit" className="btn-primary">Registrar Tratamiento</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {treatments.length > 0 && (
        <button className="fab" onClick={() => setShowAddForm(true)}>
          <Plus size={24} />
          <span>Añadir Tratamiento</span>
        </button>
      )}
    </div>
  )
}

export default Treatments
