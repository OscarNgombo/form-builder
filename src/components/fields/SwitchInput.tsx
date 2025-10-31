import type { FormField } from '../../Types/form'
import styles from '../form/index.module.css'
import { getFieldId, getErrorId } from '../../utils/fieldHelpers'

interface SwitchInputProps {
  field: FormField
  value: any
  error?: string
  onChange: (value: any) => void
  onBlur: () => void
}

export function SwitchInput({
  field,
  value,
  error,
  onChange,
  onBlur,
}: SwitchInputProps) {
  const fieldId = getFieldId(field.id)

  return (
    <label className={styles.switch} htmlFor={fieldId}>
      <input
        id={fieldId}
        type="checkbox"
        role="switch"
        aria-checked={!!value}
        checked={!!value}
        onChange={(e) => {
          onChange(e.target.checked)
          onBlur()
        }}
        onBlur={onBlur}
        aria-describedby={error ? getErrorId(fieldId) : undefined}
      />
      <span className={styles['switch-track']}>
        <span className={styles['switch-thumb']} />
      </span>
    </label>
  )
}
