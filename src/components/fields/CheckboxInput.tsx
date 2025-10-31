import type { FormField } from '../../Types/form'
import styles from '../form/index.module.css'
import { getFieldId, getErrorId } from '../../utils/fieldHelpers'

interface CheckboxInputProps {
  field: FormField
  value: any
  error?: string
  onChange: (value: any) => void
  onBlur: () => void
}

export function CheckboxInput({
  field,
  value,
  error,
  onChange,
  onBlur,
}: CheckboxInputProps) {
  const fieldId = getFieldId(field.id)

  return (
    <input
      id={fieldId}
      type="checkbox"
      checked={!!value}
      className={styles['form-input']}
      onChange={(e) => {
        onChange(e.target.checked)
        onBlur()
      }}
      onBlur={onBlur}
      required={!!field.rules?.required}
      aria-describedby={error ? getErrorId(fieldId) : undefined}
    />
  )
}
