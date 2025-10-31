import type { FormField } from '../../Types/form'
import styles from '../form/index.module.css'
import {
  getFieldId,
  getErrorId,
  getLabelId,
  normalizeOption,
  getOptionKey,
} from '../../utils/fieldHelpers'

interface MultiSelectInputProps {
  field: FormField
  value: any
  error?: string
  onChange: (value: any) => void
  onBlur: () => void
}

export function MultiSelectInput({
  field,
  value,
  error,
  onChange,
  onBlur,
}: MultiSelectInputProps) {
  const fieldId = getFieldId(field.id)
  const options = field.props?.data || []

  return (
    <select
      id={fieldId}
      className={styles['form-input']}
      multiple
      value={Array.isArray(value) ? value : []}
      onChange={(e) =>
        onChange(Array.from(e.target.selectedOptions).map((o: any) => o.value))
      }
      required={!!field.rules?.required}
      aria-labelledby={getLabelId(fieldId)}
      aria-describedby={error ? getErrorId(fieldId) : undefined}
      onBlur={onBlur}
    >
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
