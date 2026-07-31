import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { STAGES, stageIndex } from '../components/StatusBadge'

export default function StatusTracker() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [inputCode, setInputCode] = useState(searchParams.get('job') || '')
  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function lookup(code) {
    if (!code) return
    setLoading(true)
    setError('')
    setJob(null)

    const { data, error: lookupError } = await supabase
      .from('jobs')
      .select('*')
      .eq('job_code', code.trim().toUpperCase())
      .single()

    if (lookupError || !data) {
      setError('No job found with that code. Double check it and try again.')
    } else {
      setJob(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    const jobParam = searchParams.get('job')
    if (jobParam) lookup(jobParam)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleSubmit(e) {
    e.preventDefault()
    setSearchParams({ job: inputCode.trim().toUpperCase() })
    lookup(inputCode)
  }

  const currentIndex = job ? stageIndex(job.stage) : -1

  return (
    <div className="ticket">
      <div className="ticket-body">
        <div className="ticket-eyebrow">
          <span>Track Your Job</span>
          <span>Live Status</span>
        </div>
        <h1>Where's My Repair?</h1>
        <p className="subtitle">Enter the job code you received when you submitted your request.</p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
          <input
            className="field-input"
            value={inputCode}
            onChange={(e) => setInputCode(e.target.value)}
            placeholder="RW-4F7K2Q"
          />
          <button className="btn btn-primary" type="submit">Look Up</button>
        </form>

        {loading && <div>Looking up your job…</div>}
        {error && <div className="status-banner error">{error}</div>}

        {job && (
          <>
            <hr className="perforation" />
            <div className="stepper">
              {STAGES.map((s, i) => (
                <div
                  key={s.key}
                  className={`step ${i < currentIndex ? 'done' : ''} ${i === currentIndex ? 'current' : ''}`}
                >
                  <div className="dot">{i + 1}</div>
                  <div className="label">{s.label}</div>
                </div>
              ))}
            </div>

            <hr className="perforation" />

            <div className="field-group">
              <label className="field-label">Vehicle</label>
              <div>{job.vehicle_year} {job.vehicle_make} {job.vehicle_model}</div>
            </div>
            <div className="field-group">
              <label className="field-label">Reported Issue</label>
              <div>{job.problem_description}</div>
            </div>
            {job.quote_amount && (
              <div className="field-group">
                <label className="field-label">Quote</label>
                <div>${job.quote_amount}</div>
              </div>
            )}
            {job.mechanic_notes && (
              <div className="field-group">
                <label className="field-label">Notes From The Shop</label>
                <div>{job.mechanic_notes}</div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
