'use client'

import { startTransition, useActionState, useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { ACCEPT, ACCEPT_LABEL, MAX_DRAWING_BYTES, extensionOf } from '@/lib/enquiry/drawing'
import {
  LIMITS,
  QUANTITIES,
  firstError,
  readFields,
  validateFields,
  type EnquiryFields,
  type FieldErrors,
  type FieldName,
} from '@/lib/enquiry/schema'
import { company } from '@/lib/site'
import { endpoint, submit } from '@/app/contact/submit'
import { initialEnquiryState, type EnquiryState } from './state'
import s from './form.module.css'

const DRAWING_EXTENSIONS = new Set(ACCEPT.split(',').map((x) => x.slice(1)))

function checkDrawingInBrowser(file: File | undefined): string | undefined {
  if (!file || file.size === 0) return undefined
  if (!DRAWING_EXTENSIONS.has(extensionOf(file.name))) return `Attach the drawing as ${ACCEPT_LABEL}.`
  if (file.size > MAX_DRAWING_BYTES) {
    const mb = (file.size / (1024 * 1024)).toFixed(1)
    return `This file is ${mb}\u00A0MB. The limit is 4\u00A0MB: send a PDF of the drawing here, and we will ask for larger CAD files by email.`
  }
  return undefined
}

function mailtoFor(values: Partial<EnquiryFields>) {
  const lines = [
    `Name: ${values.name ?? ''}`,
    `Company: ${values.company ?? ''}`,
    `Email: ${values.email ?? ''}`,
    `Phone: ${values.phone ?? ''}`,
    `Part: ${values.part ?? ''}`,
    `Material: ${values.material ?? ''}`,
    `Annual quantity: ${values.quantity ?? ''}`,
    '',
    values.notes ?? '',
    '',
    'Drawing: attached to this email.',
  ]
  const subject = `Enquiry: ${values.part ?? 'component'} (${values.company ?? ''})`
  return `mailto:${company.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`
}

export function EnquiryForm() {
  const [state, formAction, pending] = useActionState<EnquiryState, FormData>(submit, initialEnquiryState)
  const [clientErrors, setClientErrors] = useState<FieldErrors | null>(null)
  const [acknowledged, setAcknowledged] = useState<string | null>(null)
  const [formKey, setFormKey] = useState(0)
  const [dirty, setDirty] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const startedRef = useRef<HTMLInputElement>(null)
  const statusRef = useRef<HTMLDivElement>(null)
  const uid = useId()
  const id = (name: string) => `${uid}-${name}`

  const serverErrors: FieldErrors = state.status === 'invalid' ? state.errors : {}
  const errors: FieldErrors = clientErrors ?? serverErrors
  const values: Partial<EnquiryFields> = 'values' in state ? state.values : {}
  const showSuccess = state.status === 'sent' && acknowledged !== state.reference

  // Record when the form was opened; on sending, the time it was open goes to the server, which
  // refuses forms filled faster than a person can type. A new form after a sent enquiry gets focus.
  useEffect(() => {
    if (startedRef.current && !startedRef.current.value) startedRef.current.value = String(Date.now())
    if (formKey) document.getElementById(`${uid}-name`)?.focus()
  }, [formKey, uid])

  // After the server answers, move focus to the first problem or to the result.
  useEffect(() => {
    if (state.status === 'idle') return
    if (state.status === 'invalid') {
      const name = firstError(state.errors)
      if (name) document.getElementById(`${uid}-${name}`)?.focus()
      return
    }
    // The result replaces or tops the form, which may be far above the button that was pressed.
    const result = statusRef.current
    if (!result) return
    result.scrollIntoView({ block: 'start' })
    result.focus({ preventScroll: true })
  }, [state, uid])

  // Warn before leaving with an unsent enquiry: on closing or reloading the page, and on links
  // to other pages of the site, which change page without unloading it.
  useEffect(() => {
    if (!dirty || showSuccess) return
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault()
    }
    const guardLinks = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null
      if (!(link instanceof HTMLAnchorElement)) return
      if ((link.target && link.target !== '_self') || link.hasAttribute('download')) return
      const url = new URL(link.href, window.location.href)
      if (url.origin !== window.location.origin) return
      if (url.pathname === window.location.pathname && url.search === window.location.search) return
      if (window.confirm('Leave this page? Your enquiry has not been sent.')) {
        window.removeEventListener('beforeunload', warn)
      } else {
        event.preventDefault()
      }
    }
    window.addEventListener('beforeunload', warn)
    document.addEventListener('click', guardLinks, true)
    return () => {
      window.removeEventListener('beforeunload', warn)
      document.removeEventListener('click', guardLinks, true)
    }
  }, [dirty, showSuccess])

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    // Validate here first; the server checks everything again.
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const found: FieldErrors = validateFields(readFields((name) => data.get(name)))
    const file = data.get('drawing')
    const fileError = checkDrawingInBrowser(file instanceof File ? file : undefined)
    if (fileError) found.drawing = fileError
    const first = firstError(found)
    if (first) {
      // Render the error before moving focus, so it is read out with the field.
      flushSync(() => setClientErrors(found))
      document.getElementById(id(first))?.focus()
      return
    }
    setClientErrors(null)
    // Send how long the form was open, measured on this one clock.
    const opened = Number(data.get('started'))
    data.delete('started')
    if (opened > 0) data.set('elapsed', String(Date.now() - opened))
    startTransition(() => formAction(data))
  }

  function clearError(name: FieldName) {
    if (!errors[name]) return
    setClientErrors({ ...errors, [name]: undefined })
  }

  if (showSuccess) {
    return (
      <div ref={statusRef} tabIndex={-1} className={s.success} role="status">
        <h2 className={s.resultTitle}>Enquiry sent</h2>
        <p>
          Your reference is{' '}
          <strong className="tabular" translate="no">
            {state.reference}
          </strong>
          . We will reply to{' '}
          <strong>{state.email}</strong>. If you do not hear from us, call{' '}
          <a className="link tabular" href={`tel:${company.phones[0].e164}`}>
            {company.phones[0].display}
          </a>{' '}
          and quote the reference.
        </p>
        <button
          type="button"
          className="button button--quiet"
          onClick={() => {
            setAcknowledged(state.reference)
            setFormKey((k) => k + 1)
            setDirty(false)
          }}
        >
          Send Another Enquiry
        </button>
      </div>
    )
  }

  const fieldProps = (name: FieldName, hint = true) => ({
    id: id(name),
    name,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby':
      [errors[name] ? `${id(name)}-error` : '', hint ? `${id(name)}-hint` : ''].filter(Boolean).join(' ') || undefined,
    onChange: () => {
      setDirty(true)
      clearError(name)
    },
  })

  const error = (name: FieldName) =>
    errors[name] ? (
      <p id={`${id(name)}-error`} className={s.error}>
        {errors[name]}
      </p>
    ) : null

  return (
    <form
      key={formKey}
      ref={formRef}
      // Without JavaScript the form posts itself: to the Server Action, or on a static host to enquiry.php.
      {...(endpoint ? { action: endpoint, method: 'post', encType: 'multipart/form-data' } : { action: formAction })}
      onSubmit={onSubmit}
      noValidate
      className={s.form}
      aria-describedby={`${uid}-intro`}
    >
      <p id={`${uid}-intro`} className={s.intro}>
        Fields marked optional can be left empty. Everything else is needed to prepare a quotation.
      </p>

      <div ref={statusRef} tabIndex={-1} className={s.statusRegion} aria-live="polite">
        {state.status === 'unavailable' ? (
          <div className={s.notice} data-tone="warning">
            <p>
              <strong>Online enquiries are not connected yet, so this enquiry was not sent.</strong> Your details are
              still in the form. Send them by email instead:
            </p>
            <p className={s.noticeActions}>
              <a className="button button--quiet" href={mailtoFor(values)}>
                Open in Email
              </a>
              <span>
                or write to <a className="link" href={`mailto:${company.email}`}>{company.email}</a> and attach the
                drawing.
              </span>
            </p>
          </div>
        ) : null}
        {state.status === 'failed' || state.status === 'rejected' || state.status === 'rate_limited' ? (
          <p className={s.notice} data-tone="error">
            {state.message}
          </p>
        ) : null}
        {state.status === 'invalid' && state.hadDrawing && !errors.drawing ? (
          <p className={s.notice} data-tone="warning">
            Please attach the drawing again: browsers clear the file after a correction.
          </p>
        ) : null}
      </div>

      <div className={s.honeypot} aria-hidden="true">
        <label htmlFor={id('website')}>Leave this field empty</label>
        <input id={id('website')} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <input ref={startedRef} type="hidden" name="started" defaultValue="" />

      <div className={s.row}>
        <div className={s.field}>
          <label htmlFor={id('name')}>Name</label>
          <input
            {...fieldProps('name', false)}
            type="text"
            autoComplete="name"
            required
            maxLength={LIMITS.name}
            defaultValue={values.name}
          />
          {error('name')}
        </div>
        <div className={s.field}>
          <label htmlFor={id('company')}>Company</label>
          <input
            {...fieldProps('company', false)}
            type="text"
            autoComplete="organization"
            required
            maxLength={LIMITS.company}
            defaultValue={values.company}
          />
          {error('company')}
        </div>
      </div>

      <div className={s.row}>
        <div className={s.field}>
          <label htmlFor={id('email')}>Email</label>
          <input
            {...fieldProps('email')}
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            required
            maxLength={LIMITS.email}
            defaultValue={values.email}
          />
          <p id={`${id('email')}-hint`} className={s.hint}>
            We reply to this address.
          </p>
          {error('email')}
        </div>
        <div className={s.field}>
          <label htmlFor={id('phone')}>
            Phone <span className={s.optional}>(optional)</span>
          </label>
          <input
            {...fieldProps('phone')}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            spellCheck={false}
            maxLength={LIMITS.phone}
            defaultValue={values.phone}
          />
          <p id={`${id('phone')}-hint`} className={s.hint}>
            With country code.
          </p>
          {error('phone')}
        </div>
      </div>

      <div className={s.field}>
        <label htmlFor={id('part')}>Part</label>
        <input
          {...fieldProps('part')}
          type="text"
          autoComplete="off"
          required
          maxLength={LIMITS.part}
          defaultValue={values.part}
        />
        <p id={`${id('part')}-hint`} className={s.hint}>
          Part name, drawing number or what it does, for example “pump drive shaft”.
        </p>
        {error('part')}
      </div>

      <div className={s.row}>
        <div className={s.field}>
          <label htmlFor={id('material')}>
            Material <span className={s.optional}>(optional)</span>
          </label>
          <input
            {...fieldProps('material')}
            type="text"
            autoComplete="off"
            spellCheck={false}
            maxLength={LIMITS.material}
            defaultValue={values.material}
          />
          <p id={`${id('material')}-hint`} className={s.hint}>
            Grade or specification, as on the drawing.
          </p>
          {error('material')}
        </div>
        <div className={s.field}>
          <label htmlFor={id('quantity')}>
            Annual quantity <span className={s.optional}>(optional)</span>
          </label>
          <select {...fieldProps('quantity', false)} defaultValue={values.quantity ?? ''}>
            <option value="">Choose a range</option>
            {QUANTITIES.map((q) => (
              <option key={q} value={q}>
                {q}
              </option>
            ))}
          </select>
          {error('quantity')}
        </div>
      </div>

      <div className={s.field}>
        <label htmlFor={id('drawing')}>
          Drawing <span className={s.optional}>(optional)</span>
        </label>
        <input
          {...fieldProps('drawing')}
          type="file"
          accept={ACCEPT}
          className={s.file}
          onChange={(event) => {
            setDirty(true)
            const problem = checkDrawingInBrowser(event.currentTarget.files?.[0])
            setClientErrors({ ...errors, drawing: problem })
          }}
        />
        <p id={`${id('drawing')}-hint`} className={s.hint}>
          {ACCEPT_LABEL}, up to 4&nbsp;MB. Drawings are sent only to Rotadyne and stored privately.
        </p>
        {error('drawing')}
      </div>

      <div className={s.field}>
        <label htmlFor={id('notes')}>
          Notes <span className={s.optional}>(optional)</span>
        </label>
        <textarea
          {...fieldProps('notes')}
          rows={5}
          autoComplete="off"
          maxLength={LIMITS.notes}
          defaultValue={values.notes}
        />
        <p id={`${id('notes')}-hint`} className={s.hint}>
          Heat treatment, finish, inspection reports or delivery schedule.
        </p>
        {error('notes')}
      </div>

      <div className={s.submitRow}>
        <button type="submit" className="button" aria-disabled={pending || undefined} disabled={pending}>
          {pending ? (
            <>
              <span className={s.spinner} aria-hidden="true" />
              Sending…
            </>
          ) : (
            'Send Enquiry'
          )}
        </button>
        <p className={s.privacy}>
          We use these details only to answer this enquiry. Read the{' '}
          <a className="link" href="/privacy">
            privacy notice
          </a>
          .
        </p>
      </div>
    </form>
  )
}
