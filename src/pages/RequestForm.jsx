import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'

function makeJobCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = 'RW-'
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)]
  return code
}

export default function RequestForm() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '',
    phone: '',
    vehicle_year: '',
    vehicle_make: '',
    vehicle_model: '',
    problem_description: '',
  })
  const [photo, setPhoto] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  function handlePhoto(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setPhoto(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!form.name || !form.phone || !form.problem_description) {
      setError('Please fill in your name, phone number, and describe the problem.')
      return
    }

    setSubmitting(true)
    try {
      let photo_url = null

      if (photo) {
        const filePath = `${Date.now()}-${photo.name}`
        const { error: uploadError } = await supabase.storage
          .from('job-photos')
          .upload(filePath, photo)
        if (uploadError) throw uploadError
        const { data: publicUrlData } = supabase.storage
          .from('job-photos')
          .getPublicUrl(filePath)
        photo_url = publicUrlData.publicUrl
      }

      const job_code = makeJobCode()

      const { data, error: insertError } = await supabase
        .from('jobs')
        .insert({
          job_code,
          customer_name: form.name,
          customer_phone: form.phone,
          vehicle_year: form.vehicle_year,
          vehicle_make: form.vehicle_make,
          vehicle_model: form.vehicle_model,
          problem_description: form.problem_description,
          photo_url,
          stage: 'submitted',
        })
        .select()
        .single()

      if (insertError) throw insertError

      navigate(`/intake/${data.job_code}`)
    } catch (err) {
      console.error(err)
      setError('Something went wrong submitting your request. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="ticket">
      <div className="ticket-body">
        <div className="ticket-eyebrow">
          <span>New Job Request</span>
          <span>Phone-Only Service</span>
        </div>
        <h1>Tell Us What's Wrong</h1>
        <p className="subtitle">
          No shop visit needed. Submit your details here and we'll call or text you —
          everything is handled by phone from request to repair.
        </p>

        {error && <div className="status-banner error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field-group">
            <label className="field-label" htmlFor="name">Your Name</label>
            <input
              id="name"
              className="field-input"
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              placeholder="Jane Rivera"
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="phone">Phone Number</label>
            <input
              id="phone"
              className="field-input"
              value={form.phone}
              onChange={(e) => update('phone', e.target.value)}
              placeholder="(956) 555-0110"
            />
            <div className="field-hint">We'll text you status updates at this number.</div>
          </div>

          <hr className="perforation" />

          <div className="field-group">
            <label className="field-label" htmlFor="year">Vehicle Year</label>
            <input
              id="year"
              className="field-input"
              value={form.vehicle_year}
              onChange={(e) => update('vehicle_year', e.target.value)}
              placeholder="2018"
            />
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="make">Make</label>
            <input
              id="make"
              className="field-input"
              value={form.vehicle_make}
              onChange={(e) => update('vehicle_make', e.target.value)}
              placeholder="Honda"
            />
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="model">Model</label>
            <input
              id="model"
              className="field-input"
              value={form.vehicle_model}
              onChange={(e) => update('vehicle_model', e.target.value)}
              placeholder="Civic"
            />
          </div>

          <hr className="perforation" />

          <div className="field-group">
            <label className="field-label" htmlFor="problem">What's Going On?</label>
            <textarea
              id="problem"
              className="field-textarea"
              value={form.problem_description}
              onChange={(e) => update('problem_description', e.target.value)}
              placeholder="Grinding noise when braking, started about a week ago..."
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="photo">Add a Photo (optional)</label>
            <input id="photo" type="file" accept="image/*" onChange={handlePhoto} />
            {photoPreview && (
              <div style={{ marginTop: 10 }}>
                <img src={photoPreview} alt="Preview" className="photo-thumb" />
              </div>
            )}
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Submitting…' : 'Submit Request'}
          </button>
        </form>
      </div>
    </div>
  )
}
