import { Timestamp } from 'firebase/firestore'
import { toDateInput } from './format'

function emptyValue(field) {
  if (field.type === 'images') return []
  if (field.type === 'number') return field.default ?? ''
  return field.default ?? ''
}

export function blankForm(fields) {
  const form = {}
  for (const field of fields) form[field.key] = emptyValue(field)
  return form
}

/** Firestore data → nilai form (tanggal menjadi string input date). */
export function toFormValues(fields, source = {}) {
  const form = blankForm(fields)
  for (const field of fields) {
    const value = source[field.key]
    if (value === undefined || value === null) continue
    if (field.type === 'date') form[field.key] = toDateInput(value)
    else if (field.type === 'images') form[field.key] = Array.isArray(value) ? [...value] : []
    else if (field.type === 'number') form[field.key] = String(value)
    else form[field.key] = String(value)
  }
  return form
}

/** Nilai form → payload Firestore (tanggal menjadi Timestamp). */
export function toFirestoreValues(fields, form) {
  const payload = {}
  for (const field of fields) {
    const value = form[field.key]
    if (field.type === 'date') {
      payload[field.key] = value ? Timestamp.fromDate(new Date(`${value}T00:00:00`)) : null
    } else if (field.type === 'number') {
      payload[field.key] = value === '' || value === null ? 0 : Number(value)
    } else if (field.type === 'images') {
      payload[field.key] = Array.isArray(value) ? [...value] : []
    } else if (field.type === 'lines') {
      payload[field.key] = String(value || '')
    } else {
      payload[field.key] = typeof value === 'string' ? value.trim() : value ?? ''
    }
  }
  return payload
}

export function validateFields(fields, form) {
  const errors = {}
  for (const field of fields) {
    if (!field.required) continue
    const value = form[field.key]
    if (field.type === 'images') {
      if (!Array.isArray(value) || !value.length) errors[field.key] = `${field.label} wajib diisi.`
    } else if (typeof value === 'string' && !value.trim()) {
      errors[field.key] = `${field.label} wajib diisi.`
    } else if (value === null || value === undefined || value === '') {
      errors[field.key] = `${field.label} wajib diisi.`
    }
  }
  return errors
}

export function fieldMeta(fields, key) {
  return fields.find((field) => field.key === key) || null
}
