export interface FormMeta {
  title: string
  subtitle?: string
}

export interface RulePattern {
  value: RegExp
  message: string
}

export interface RuleLength {
  value: number
  message: string
}

export interface FieldRules {
  required?: string
  validate?: (value: any, formValues?: Record<string, any>) => boolean | string
  pattern?: RulePattern
  minLength?: RuleLength
  maxLength?: RuleLength
  min?: number
  max?: number
}

export interface VisibleWhen {
  field: string
  op: 'equals' | 'not_equals' | 'in' | 'not_in'
  value: any
}

export interface SelectOption {
  label: string
  value: string
}

export interface FieldPropsOptions {
  data?: SelectOption[] | string[]
  options?: SelectOption[]
  minRows?: number
  maxRows?: number
  placeholder?: string
  min?: number
  max?: number
  precision?: number
  searchable?: boolean
  maxValues?: number
  maxSize?: number
  suffix?: string
  step?: number
  maxDate?: Date
}

export interface FormField {
  id: string
  label: string
  renderer?: string
  placeholder?: string
  inputType?: string
  defaultValue?: any
  rules?: FieldRules
  visibleWhen?: VisibleWhen | VisibleWhen[]
  props?: FieldPropsOptions
}

export type LayoutChild = {
  kind: string
  cols?: number
  spacing?: string
  fieldId?: string
  colSpan?: number
  children?: LayoutChild[]
  id?: string
  className?: string
  styles?: Record<string, any>
}

export interface LayoutProps {
  kind: string
  id?: string
  title?: string
  spacing?: string
  cols?: number
  withDivider?: boolean
  collapsible?: boolean
  children: LayoutChild[]
  className?: string
  styles?: Record<string, any>
}

export interface FormProps {
  id: string
  meta: FormMeta
  fields: Record<string, FormField> | FormField[]
  layout?: LayoutProps[]
}

export interface FormBuilderProps {
  formProps: FormProps
}
