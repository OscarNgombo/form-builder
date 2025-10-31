import type { FormField } from '../../Types/form'
import styles from '../form/index.module.css'
import { getFieldId, getErrorId } from '../../utils/fieldHelpers'

interface TextareaInputProps {
  field: FormField
  value: any
  error?: string
  onChange: (value: any) => void
  onBlur: () => void
}

export function TextareaInput({
  field,
  value,
  error,
  onChange,
  onBlur,
}: TextareaInputProps) {
  const fieldId = getFieldId(field.id)

  return (
    <textarea
      id={fieldId}
      value={value ?? ''}
      className={styles['form-input']}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
      aria-describedby={error ? getErrorId(fieldId) : undefined}
      maxLength={field.rules?.maxLength?.value}
      minLength={field.rules?.minLength?.value}
      rows={field.props?.minRows}
      placeholder={field.placeholder}
      required={!!field.rules?.required}
    />
  )
}
