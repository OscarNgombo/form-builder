import type { FormField } from '../../Types/form'
import styles from '../form/index.module.css'
import {
  getFieldId,
  getErrorId,
  normalizeOption,
} from '../../utils/fieldHelpers'

interface RadioInputProps {
  field: FormField
  value: any
  error?: string
  onChange: (value: any) => void
  onBlur: () => void
}

export function RadioInput({ field, value, error, onChange, onBlur }: RadioInputProps) {
  const fieldId = getFieldId(field.id)
  const name = fieldId

  const renderRadioOptions = () => {
    if (Array.isArray(field.props?.options)) {
      return field.props.options.map((opt: any, idx: number) => {
        const normalized = normalizeOption(opt)
        const optionId = `${fieldId}-option-${idx}`

        return (
          <div key={optionId} className={styles['radio-option']}>
            <label htmlFor={optionId}>{normalized.label}</label>
            <input
              id={optionId}
              name={name}
              type="radio"
              className={styles['form-input']}
              value={normalized.value}
              checked={value === normalized.value}
              onChange={() => {
                onChange(normalized.value)
                onBlur()
              }}
              onBlur={onBlur}
              required={!!field.rules?.required}
              aria-describedby={error ? getErrorId(fieldId) : undefined}
            />
          </div>
        )
      })
    }

    return Object.entries(field.props?.options || {}).map(([optionKey, options]: any) => {
      const normalized = normalizeOption(options)
      const optionId = `${fieldId}-${optionKey}`

      return (
        <div key={optionId} className={styles['radio-option']}>
          <label htmlFor={optionId}>{normalized.label}</label>
          <input
            id={optionId}
            name={name}
            type="radio"
            className={styles['form-input']}
            value={normalized.value}
            checked={value === normalized.value}
            onChange={() => {
              onChange(normalized.value)
              onBlur()
            }}
            onBlur={onBlur}
            required={!!field.rules?.required}
            aria-describedby={error ? getErrorId(fieldId) : undefined}
          />
        </div>
      )
    })
  }

  return (
    <fieldset
      className={styles['radio-group']}
      aria-labelledby={`legend-${fieldId}`}
      aria-describedby={error ? getErrorId(fieldId) : undefined}
    >
      <legend id={`legend-${fieldId}`} className={styles['field-label']}>
        {field.label}
      </legend>
      {renderRadioOptions()}
    </fieldset>
  )
}
