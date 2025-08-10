export const uid = (prefix = '') => prefix + Math.random().toString(36).slice(2,9)

export const LOCAL_KEY = 'dfb_forms_v1'

import { FormSchema } from './types'

export function saveFormSchema(schema: FormSchema) {
  const all = loadAllForms()
  all.unshift(schema)
  localStorage.setItem(LOCAL_KEY, JSON.stringify(all))
}

export function loadAllForms(): FormSchema[] {
  const raw = localStorage.getItem(LOCAL_KEY)
  if (!raw) return []
  try {
    return JSON.parse(raw) as FormSchema[]
  } catch {
    return []
  }
}

export function loadForm(id: string): FormSchema | undefined {
  return loadAllForms().find(f => f.id === id)
}
