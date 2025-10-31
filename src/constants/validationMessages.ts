export const VALIDATION_MESSAGES = {
  REQUIRED: 'This field is required',
  MIN_LENGTH: (value: number) => `Minimum length is ${value}`,
  MAX_LENGTH: (value: number) => `Maximum length is ${value}`,
  PATTERN: 'Invalid format',
  MIN: (value: number) => `Minimum value is ${value}`,
  MAX: (value: number) => `Maximum value is ${value}`,
  INVALID: 'Invalid value',
} as const

/**
 * Get default message for validation rule
 */
export const getDefaultMessage = (
  ruleType: keyof typeof VALIDATION_MESSAGES,
  value?: number,
): string => {
  const message = VALIDATION_MESSAGES[ruleType]
  if (typeof message === 'function' && value !== undefined) {
    return message(value)
  }
  return typeof message === 'function' ? '' : message
}
