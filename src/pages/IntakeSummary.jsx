import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'

export default function IntakeSummary() {
  const { jobCode } = useParams()
  const [job, setJob] = useState(null)
  const [summary, setSummary] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function run() {
      setLoading(true)
      setError('')

      const { data: jobData, error: jobError } = await supabase
        .from('jobs')
        .select('*')
        .eq('job_code', jobCode)
        .single()

      if (jobError || !jobData) {
        if (!cancelled) setError('We could not find that job request.')
        setLoading(false)
        return
      }
      if (cancelled) return
      setJob(jobData)

      if (jobData.ai_summary) {
        setSummary(jobData.ai_summary)
        setLoading(false)
        return
      }

      try {
        const res = await fetch('/api/analyze-intake', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            vehicle: `${jobData.vehicle_year} ${jobData.vehicle_make} ${jobData.vehicle_model}`,
            problem_description: jobData.problem_description,
          }),
        })
        const result = await res.json()
        if (!res.ok) throw new Error(result.error || 'AI summary failed')

        if (!cancelled) setSummary(result.summary)

        await supabase
          .from('jobs')
          .update({ ai_summary: result.summary, stage: 'review' })
          .eq('job_code', jobCode)
      } catch (err) {
        console.error(err)
        if (!cancelled) {
          setError('Your request was submitted, but the AI summary could not be generated. A mechanic will review it manually.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    run()
    return () => { cancelled = true }
  }, [jobCode])

  return (
    <div className="ticket">
      <div className="ticket-body">
        <div className="ticket-eyebrow">
          <span>Job Code</span>
          <span>{jobCode}</span>
        </div>
        <h1>Request Received</h1>
        <p className="subtitle">
          Save your job code — you'll use it to track your repair. We texted a copy to the number you provided.
        </p>

        {error && <div className="status-banner error">{error}</div>}

        {job && (
          <>
            <div className="field-group">
              <label className="field-label">Vehicle</label>
              <div>{job.vehicle_year} {job.vehicle_make} {job.vehicle_model}</div>
            </div>
            <div className="field-group">
              <label className="field-label">What You Told Us</label>
              <div>{job.problem_description}</div>
            </div>
          </>
        )}

        <div className="ai-summary-box">
          <div className="ai-label">AI-Assisted Intake Summary</div>
          {loading ? (
            <div>Reading your description and preparing a summary for the mechanic…</div>
          ) : (
            <div>{summary || 'A mechanic will review your request shortly.'}</div>
          )}
        </div>

        <Link to={`/status?job=${jobCode}`} className="btn btn-primary btn-block">
          Track This Job
        </Link>
      </div>
    </div>
  )
}
