'use client'

import { useRef, useState, type FormEvent } from 'react'
import { usePortfolioData } from '@/context/portfolio-data'
import { apiRequest } from '@/lib/api'

type FormValues = {
  name: string
  email: string
  subject: string
  message: string
  honeypot: string
}

type FormErrors = Partial<Record<'name' | 'email' | 'subject' | 'message', string>>

const CONTACT_EMAIL = 'your.email@example.com'

const initialValues: FormValues = {
  name: '',
  email: '',
  subject: '',
  message: '',
  honeypot: '',
}

function validateForm(values: FormValues): FormErrors {
  const errors: FormErrors = {}

  if (values.name.trim().length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).'
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.'
  }

  if (values.subject.trim().length < 3) {
    errors.subject = 'Please add a short subject (at least 3 characters).'
  }

  if (values.message.trim().length < 10) {
    errors.message = 'Please write a brief message (at least 10 characters).'
  }

  return errors
}

export default function ContactPage() {
  const { profile } = usePortfolioData()
  const contactEmail = profile.email || CONTACT_EMAIL
  const [values, setValues] = useState<FormValues>(initialValues)
  const [errors, setErrors] = useState<FormErrors>({})
  const [status, setStatus] = useState<'idle' | 'submitting' | 'error' | 'success'>('idle')
  const [statusMessage, setStatusMessage] = useState('')
  const mountedAtRef = useRef<number | null>(null)

  function updateField(field: keyof FormValues, value: string) {
    if (mountedAtRef.current === null) {
      mountedAtRef.current = Date.now()
    }
    setValues((prev) => ({ ...prev, [field]: value }))
    if (field !== 'honeypot' && errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    // Honeypot spam check: silently ignore automated bot fills
    if (values.honeypot.trim() !== '') {
      setStatus('success')
      setStatusMessage('Thank you. Your message has been received.')
      setValues(initialValues)
      return
    }

    const validationErrors = validateForm(values)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setStatus('error')
      setStatusMessage('Please fix the highlighted fields before sending.')
      return
    }

    // Minimal time-on-form spam check
    const elapsedMs =
      mountedAtRef.current === null ? 0 : Date.now() - mountedAtRef.current
    if (elapsedMs > 0 && elapsedMs < 800) {
      setStatus('error')
      setStatusMessage('Please take a moment to review your message and try again.')
      return
    }

    setStatus('submitting')
    setErrors({})

    const apiRes = await apiRequest<{ id: string }>('/api/messages', {
      method: 'POST',
      body: JSON.stringify({
        name: values.name.trim(),
        email: values.email.trim(),
        subject: values.subject.trim(),
        message: values.message.trim(),
      }),
    })

    if (apiRes.ok) {
      setStatus('success')
      setStatusMessage(
        'Message sent and saved. Thank you for reaching out—I will get back to you soon.',
      )
      setValues(initialValues)
      return
    }

    // Fallback to mailto draft if backend API is not running
    const mailtoSubject = encodeURIComponent(values.subject.trim())
    const mailtoBody = encodeURIComponent(
      `Name: ${values.name.trim()}\nEmail: ${values.email.trim()}\n\n${values.message.trim()}`,
    )
    window.location.href = `mailto:${contactEmail}?subject=${mailtoSubject}&body=${mailtoBody}`

    setStatus('success')
    setStatusMessage(
      `Your email draft is ready. If your mail app didn’t open automatically, you can email me directly at ${contactEmail}.`,
    )
    setValues(initialValues)
  }

  return (
    <main className="contact-page-shell">
      <section aria-labelledby="contact-heading" className="page-section">
        <div className="swiss-grid contact-hero-grid">
          <header className="section-heading">
            <p className="eyebrow">Let’s connect</p>
            <h1 className="page-heading" id="contact-heading">
              Let’s connect.
            </h1>
            <p className="page-intro">
              Looking for an entry-level IT professional or developer? I’d be happy to
              discuss opportunities.
            </p>
          </header>
        </div>
      </section>

      <section aria-labelledby="contact-details-heading" className="page-section band">
        <div className="swiss-grid contact-main-grid">
          <div className="contact-info-col">
            <article className="card contact-info-card">
              <p className="eyebrow" id="contact-details-heading">
                Contact information
              </p>

              <dl className="contact-info-list">
                <div className="contact-info-row">
                  <dt className="mono-label">Email</dt>
                  <dd>
                    <a className="contact-info-link" href={`mailto:${contactEmail}`}>
                      {contactEmail}
                    </a>
                  </dd>
                </div>
                {profile.linkedinUrl && (
                  <div className="contact-info-row">
                    <dt className="mono-label">LinkedIn</dt>
                    <dd>
                      <a
                        className="contact-info-link"
                        href={profile.linkedinUrl}
                        rel="noreferrer"
                        target="_blank"
                      >
                        {profile.linkedinUrl.replace(/^https?:\/\/(www\.)?/, '')}{' '}
                        <span aria-hidden="true">↗</span>
                      </a>
                    </dd>
                  </div>
                )}
                {profile.githubUrl && (
                  <div className="contact-info-row">
                    <dt className="mono-label">GitHub</dt>
                    <dd>
                      <a
                        className="contact-info-link"
                        href={profile.githubUrl}
                        rel="noreferrer"
                        target="_blank"
                      >
                        {profile.githubUrl.replace(/^https?:\/\/(www\.)?/, '')}{' '}
                        <span aria-hidden="true">↗</span>
                      </a>
                    </dd>
                  </div>
                )}
                <div className="contact-info-row">
                  <dt className="mono-label">Location</dt>
                  <dd>{profile.location || 'Cebu, Philippines'}</dd>
                </div>
              </dl>

              <div className="contact-resume-box">
                {profile.resumeFileUrl ? (
                  <a
                    className="button button--outline"
                    download={profile.resumeFileName || true}
                    href={profile.resumeFileUrl}
                  >
                    Download Resume
                  </a>
                ) : (
                  <>
                    <button
                      aria-describedby="contact-resume-note"
                      className="button button--outline"
                      disabled
                      title="Add a resume PDF in Admin Profile or public/resume.pdf to enable this download."
                      type="button"
                    >
                      Download Resume
                    </button>
                    <p id="contact-resume-note">
                      Upload a resume in Admin Profile or add <code>public/resume.pdf</code> to enable direct
                      download.
                    </p>
                  </>
                )}
              </div>
            </article>
          </div>

          <div className="contact-form-col">
            <div className="card contact-form-card">
              <p className="eyebrow" id="contact-form-heading">
                Send me a message
              </p>

              <form
                aria-labelledby="contact-form-heading"
                className="contact-form"
                noValidate
                onSubmit={handleSubmit}
              >
                {/* Honeypot field for spam protection */}
                <div aria-hidden="true" className="contact-honeypot">
                  <label htmlFor="company-website">Leave this field empty</label>
                  <input
                    autoComplete="off"
                    id="company-website"
                    name="companyWebsite"
                    onChange={(event) => updateField('honeypot', event.target.value)}
                    tabIndex={-1}
                    type="text"
                    value={values.honeypot}
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="contact-name">
                    Name
                  </label>
                  <input
                    aria-describedby={errors.name ? 'contact-name-error' : undefined}
                    aria-invalid={Boolean(errors.name)}
                    autoComplete="name"
                    className="form-input"
                    id="contact-name"
                    name="name"
                    onChange={(event) => updateField('name', event.target.value)}
                    placeholder="Your full name"
                    required
                    type="text"
                    value={values.name}
                  />
                  {errors.name && (
                    <p className="form-error" id="contact-name-error" role="alert">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="contact-email">
                    Email
                  </label>
                  <input
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                    aria-invalid={Boolean(errors.email)}
                    autoComplete="email"
                    className="form-input"
                    id="contact-email"
                    name="email"
                    onChange={(event) => updateField('email', event.target.value)}
                    placeholder="you@example.com"
                    required
                    type="email"
                    value={values.email}
                  />
                  {errors.email && (
                    <p className="form-error" id="contact-email-error" role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="contact-subject">
                    Subject
                  </label>
                  <input
                    aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                    aria-invalid={Boolean(errors.subject)}
                    className="form-input"
                    id="contact-subject"
                    name="subject"
                    onChange={(event) => updateField('subject', event.target.value)}
                    placeholder="Role, project, or question"
                    required
                    type="text"
                    value={values.subject}
                  />
                  {errors.subject && (
                    <p className="form-error" id="contact-subject-error" role="alert">
                      {errors.subject}
                    </p>
                  )}
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="contact-message">
                    Message
                  </label>
                  <textarea
                    aria-describedby={errors.message ? 'contact-message-error' : undefined}
                    aria-invalid={Boolean(errors.message)}
                    className="form-input form-textarea"
                    id="contact-message"
                    name="message"
                    onChange={(event) => updateField('message', event.target.value)}
                    placeholder="Tell me a little about the opportunity or how I can help."
                    required
                    rows={5}
                    value={values.message}
                  />
                  {errors.message && (
                    <p className="form-error" id="contact-message-error" role="alert">
                      {errors.message}
                    </p>
                  )}
                </div>

                {status !== 'idle' && status !== 'submitting' && (
                  <div
                    className={`form-status form-status--${status}`}
                    role={status === 'error' ? 'alert' : 'status'}
                  >
                    {statusMessage}
                  </div>
                )}

                <div className="form-actions">
                  <button
                    className="button"
                    disabled={status === 'submitting'}
                    type="submit"
                  >
                    {status === 'submitting' ? 'Sending…' : 'Send Message'}{' '}
                    <span aria-hidden="true">↗</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Availability status" className="page-section">
        <div className="swiss-container contact-availability-strip">
          <span aria-hidden="true" className="status-dot" />
          <p>{profile.availability || 'Open to opportunities · Entry-level / Fresh Graduate'}</p>
        </div>
      </section>
    </main>
  )
}
