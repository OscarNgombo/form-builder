import type { FormField } from '../../Types/form'
import styles from '../form/index.module.css'
import {
  getFieldId,
  getErrorId,
  normalizeOption,
  getOptionKey,
} from '../../utils/fieldHelpers'

interface SelectInputProps {
  field: FormField
  value: any
  error?: string
  onChange: (value: any) => void
  onBlur: () => void
}

export function SelectInput({
  field,
  value,
  error,
  onChange,
  onBlur,
}: SelectInputProps) {
  const fieldId = getFieldId(field.id)
  const options = field.props?.data || []

  return (
    <select
      id={fieldId}
      className={styles['form-input']}
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
      aria-describedby={error ? getErrorId(fieldId) : undefined}
      required={!!field.rules?.required}
      aria-label={field.placeholder}
    >
      <option value="" disabled hidden>
        {field.placeholder ?? 'Select...'}
      </option>
      {options.map((option: any, idx: number) => {
        const normalized = normalizeOption(option)
        const key = getOptionKey(option, idx)
        return (
          <option key={key} value={normalized.value}>
            {normalized.label}
          </option>
        )
      })}
    </select>
  )
}
