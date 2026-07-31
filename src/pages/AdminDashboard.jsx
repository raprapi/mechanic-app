import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import StatusBadge, { STAGES } from '../components/StatusBadge'

const PIN = import.meta.env.VITE_ADMIN_PIN || '' // set VITE_ADMIN_PIN in .env for a basic gate

export default function AdminDashboard() {
  const [unlocked, setUnlocked] = useState(!PIN)
  const [pinInput, setPinInput] = useState('')
  const [jobs, setJobs] = useState([])
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  async function loadJobs() {
    setLoading(true)
    const { data, error } = await supabase
      .from('jobs')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error) setJobs(data)
    setLoading(false)
  }

  useEffect(() => {
    if (unlocked) loadJobs()
  }, [unlocked])

  async function updateJob(fields) {
    if (!selected) return
    setSaving(true)
    const { data, error } = await supabase
      .from('jobs')
      .update(fields)
      .eq('id', selected.id)
      .select()
      .single()
    setSaving(false)
    if (!error) {
      setSelected(data)
      setJobs((prev) => prev.map((j) => (j.id === data.id ? data : j)))
    }
  }

  if (!unlocked) {
    return (
      <div className="ticket">
        <div className="ticket-body">
          <h1>Shop Access</h1>
          <p className="subtitle">Enter the shop PIN to view incoming jobs.</p>
          <div className="field-group">
            <input
              className="field-input"
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="PIN"
            />
          </div>
          <button
            className="btn btn-primary btn-block"
            onClick={() => setUnlocked(pinInput === PIN)}
          >
            Enter
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="ticket">
      <div className="ticket-body">
        <div className="ticket-eyebrow">
          <span>Shop View</span>
          <span>{jobs.length} Jobs</span>
        </div>
        <h1>Mechanic Dashboard</h1>
        <p className="subtitle">Review incoming requests, send quotes, and move jobs through the pipeline.</p>

        {loading && <div>Loading jobs…</div>}

        {!loading && !selected && (
          <div>
            {jobs.length === 0 && <div className="field-hint">No jobs yet.</div>}
            {jobs.map((job) => (
              <div
                key={job.id}
                className="job-row"
                style={{ cursor: 'pointer' }}
                onClick={() => setSelected(job)}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{job.customer_name}</div>
                  <div className="job-id">{job.job_code} · {job.vehicle_year} {job.vehicle_make} {job.vehicle_model}</div>
                </div>
                <StatusBadge stage={job.stage} />
              </div>
            ))}
          </div>
        )}

        {selected && (
          <div>
            <button className="btn btn-ghost" onClick={() => setSelected(null)} style={{ marginBottom: 16 }}>
              ← Back to list
            </button>

            <div className="ticket-eyebrow">
              <span>{selected.job_code}</span>
              <StatusBadge stage={selected.stage} />
            </div>

            <div className="field-group">
              <label className="field-label">Customer</label>
              <div>{selected.customer_name} · {selected.customer_phone}</div>
            </div>
            <div className="field-group">
              <label className="field-label">Vehicle</label>
              <div>{selected.vehicle_year} {selected.vehicle_make} {selected.vehicle_model}</div>
            </div>
            <div className="field-group">
              <label className="field-label">Reported Issue</label>
              <div>{selected.problem_description}</div>
            </div>
            {selected.photo_url && (
              <div className="field-group">
                <label className="field-label">Photo</label>
                <a href={selected.photo_url} target="_blank" rel="noreferrer">
                  <img src={selected.photo_url} alt="Job" className="photo-thumb" />
                </a>
              </div>
            )}

            {selected.ai_summary && (
              <div className="ai-summary-box">
                <div className="ai-label">AI Intake Summary</div>
                <div>{selected.ai_summary}</div>
              </div>
            )}

            <hr className="perforation" />

            <div className="field-group">
              <label className="field-label">Move To Stage</label>
              <select
                className="field-select"
                value={selected.stage}
                onChange={(e) => updateJob({ stage: e.target.value })}
              >
                {STAGES.map((s) => (
                  <option key={s.key} value={s.key}>{s.label}</option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label className="field-label">Quote Amount ($)</label>
              <input
                className="field-input"
                defaultValue={selected.quote_amount || ''}
                onBlur={(e) => updateJob({ quote_amount: e.target.value })}
                placeholder="450"
              />
            </div>

            <div className="field-group">
              <label className="field-label">Notes For Customer</label>
              <textarea
                className="field-textarea"
                defaultValue={selected.mechanic_notes || ''}
                onBlur={(e) => updateJob({ mechanic_notes: e.target.value })}
                placeholder="Diagnosed as worn brake pads, quote includes parts and phone-guided install..."
              />
            </div>

            {saving && <div className="field-hint">Saving…</div>}
          </div>
        )}
      </div>
    </div>
  )
}
