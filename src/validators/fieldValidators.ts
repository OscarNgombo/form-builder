import type { FormField } from '../Types/form'
import { isEmpty, stringToRegex } from '../utils/fieldHelpers'
import { getDefaultMessage } from '../constants/validationMessages'

export type ValidatorResult = string | undefined

export interface Validator {
  validate: (
    value: any,
    config: any,
    formState?: Record<string, any>,
  ) => ValidatorResult
}

export const requiredValidator: Validator = {
  validate: (value: any, config: any): ValidatorResult => {
    if (isEmpty(value)) {
      return typeof config === 'string' ? config : getDefaultMessage('REQUIRED')
    }
    return undefined
  },
}

export const minLengthValidator: Validator = {
  validate: (value: any, config: any): ValidatorResult => {
    if (!config?.value || !Number.isFinite(config.value)) {
      return undefined
    }
    if (
      (typeof value === 'string' || Array.isArray(value)) &&
      value.length < config.value
    ) {
      return config.message || getDefaultMessage('MIN_LENGTH', config.value)
    }
    return undefined
  },
}

export const maxLengthValidator: Validator = {
  validate: (value: any, config: any): ValidatorResult => {
    if (!config?.value || !Number.isFinite(config.value)) {
      return undefined
    }
    if (
      (typeof value === 'string' || Array.isArray(value)) &&
      value.length > config.value
    ) {
      return config.message || getDefaultMessage('MAX_LENGTH', config.value)
    }
    return undefined
  },
}

export const patternValidator: Validator = {
  validate: (value: any, config: any): ValidatorResult => {
    if (!config?.value) {
      return undefined
    }
    try {
      const regex = stringToRegex(config.value)
      if (!regex) {
        return undefined
      }
      if (typeof value === 'string' && !regex.test(value)) {
        return config.message || getDefaultMessage('PATTERN')
      }
    } catch {
      return undefined
    }
    return undefined
  },
}

export const minValidator: Validator = {
  validate: (value: any, config: any): ValidatorResult => {
    if (!config?.value || !Number.isFinite(config.value)) {
      return undefined
    }
    if (typeof value === 'number' && value < config.value) {
      return config.message || getDefaultMessage('MIN', config.value)
    }
    return undefined
  },
}

export const maxValidator: Validator = {
  validate: (value: any, config: any): ValidatorResult => {
    if (!config?.value || !Number.isFinite(config.value)) {
      return undefined
    }
    if (typeof value === 'number' && value > config.value) {
      return config.message || getDefaultMessage('MAX', config.value)
    }
    return undefined
  },
}

export const customValidator: Validator = {
  validate: (
    value: any,
    config: any,
    formState?: Record<string, any>,
  ): ValidatorResult => {
    if (typeof config !== 'function') {
      return undefined
    }
    try {
      const result = config(value, formState)
      if (result === false) {
        return getDefaultMessage('INVALID')
      }
      if (typeof result === 'string') {
        return result
      }
    } catch {
      return undefined
    }
    return undefined
  },
}

const validatorMap: Record<string, Validator> = {
  required: requiredValidator,
  minLength: minLengthValidator,
  maxLength: maxLengthValidator,
  pattern: patternValidator,
  min: minValidator,
  max: maxValidator,
  validate: customValidator,
}

export const validateField = (
  field: FormField,
  value: any,
  formState?: Record<string, any>,
): ValidatorResult => {
  if (!field.rules) {
    return undefined
  }

  const rules = field.rules as Record<string, any>

  for (const [ruleKey, ruleConfig] of Object.entries(rules)) {
    const validator = validatorMap[ruleKey]

    if (validator && ruleConfig !== undefined && ruleConfig !== false) {
      const error = validator.validate(value, ruleConfig, formState)
      if (error) {
        return error
      }
    }
  }

  return undefined
}
