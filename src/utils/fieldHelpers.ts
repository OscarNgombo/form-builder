import type { VisibleWhen } from '../Types/form'

export interface NormalizedOption {
  label: string
  value: string
}

export const normalizeOption = (option: any): NormalizedOption => {
  if (typeof option === 'string') {
    return { label: option, value: option }
  }
  return {
    label: option.label ?? String(option.value),
    value: option.value ?? '',
  }
}

export const getOptionKey = (option: any, index: number): string => {
  if (typeof option === 'string') {
    return `${option}-${index}`
  }
  return option.value ?? `${option.label ?? 'option'}-${index}`
}

export const isEmpty = (value: any): boolean => {
  if (value === '' || value === undefined || value === null) {
    return true
  }
  if (Array.isArray(value)) {
    return value.length === 0
  }
  return false
}

export const getFieldInputType = (
  renderer?: string,
  inputType?: string,
): string => {
  return inputType || renderer || 'text'
}

export const getFieldId = (fieldId: string): string => {
  return fieldId
}

export const getErrorId = (fieldId: string): string => {
  return `error-${fieldId}`
}

export const getLabelId = (fieldId: string): string => {
  return `label-${fieldId}`
}

export const formatDateForInput = (date?: Date): string | undefined => {
  if (!date) return undefined
  return date.toISOString().split('T')[0]
}

export const getFieldStep = (
  precision?: number,
  step?: number,
): string | undefined => {
  if (step !== undefined) return String(step)
  if (precision !== undefined) return String(Math.pow(10, -precision))
  return undefined
}

export const stringToRegex = (pattern: string | RegExp): RegExp | null => {
  try {
    if (pattern instanceof RegExp) return pattern
    return new RegExp(pattern)
  } catch {
    return null
  }
}

export const getPatternSource = (
  pattern?: string | RegExp,
): string | undefined => {
  if (!pattern) return undefined
  if (pattern instanceof RegExp) return pattern.source
  return String(pattern)
}

export const evaluateCondition = (
  condition: VisibleWhen,
  formState: Record<string, any>,
): boolean => {
  const current = formState[condition.field]
  const { op, value } = condition

  switch (op) {
    case 'equals':
      return current === value
    case 'not_equals':
      return current !== value
    case 'in':
      return Array.isArray(value) ? value.includes(current) : false
    case 'not_in':
      return Array.isArray(value) ? !value.includes(current) : true
    default:
      return current === value
  }
}

export const evaluateVisible = (
  visibleWhen: VisibleWhen | VisibleWhen[] | undefined,
  formState: Record<string, any>,
): boolean => {
  if (!visibleWhen) return true

  const conditions = Array.isArray(visibleWhen) ? visibleWhen : [visibleWhen]

  return conditions.every((condition) =>
    evaluateCondition(condition, formState),
  )
}

export const getOptionData = (options: any[]): NormalizedOption[] =>
  options?.map((option) => normalizeOption(option)) ?? []
