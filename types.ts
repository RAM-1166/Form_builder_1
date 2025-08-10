export type FieldType = 'text'|'number'|'textarea'|'select'|'radio'|'checkbox'|'date'

export interface Validation {
  notEmpty?: boolean
  minLength?: number | null
  maxLength?: number | null
  email?: boolean
  passwordRule?: boolean
}

export interface DerivedConfig {
  parents: string[] // parent field ids
  expression: string // simple JS expression using parent ids as variables, e.g. "Math.floor((dobYears))"
}

export interface FieldSchema {
  id: string
  type: FieldType
  label: string
  required?: boolean
  defaultValue?: any
  options?: string[] // for select/radio/checkbox
  validation?: Validation
  derived?: DerivedConfig | null
}

export interface FormSchema {
  id: string
  name: string
  createdAt: string
  fields: FieldSchema[]
}
