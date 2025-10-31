import type { FormField } from '../../Types/form'
import styles from '../form/index.module.css'
import {
  getFieldInputType,
  getFieldId,
  getErrorId,
  formatDateForInput,
  getFieldStep,
  getPatternSource,
} from '../../utils/fieldHelpers'

interface TextInputProps {
  field: FormField
  value: any
  error?: string
  onChange: (value: any) => void
  onBlur: () => void
}

export function TextInput({
  field,
  value,
  error,
  onChange,
  onBlur,
}: TextInputProps) {
  const fieldId = getFieldId(field.id)
  const inputType = getFieldInputType(field.renderer, field.inputType)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (inputType === 'number') {
      onChange(e.target.value === '' ? '' : Number(e.target.value))
    } else {
      onChange(e.target.value)
    }
  }

  return (
    <input
      id={fieldId}
      type={inputType}
      value={value ?? ''}
      className={styles['form-input']}
      aria-describedby={error ? getErrorId(fieldId) : undefined}
      onBlur={onBlur}
      onChange={handleChange}
      placeholder={
        inputType === 'date' ? field.props?.placeholder : field.placeholder
      }
      max={
        inputType === 'date' && field.props?.maxDate
          ? formatDateForInput(field.props.maxDate)
          : field.props?.max
      }
      min={field.props?.min}
      required={!!field.rules?.required}
      pattern={getPatternSource(field.rules?.pattern?.value)}
      step={getFieldStep(field.props?.precision, field.props?.step)}
      maxLength={field.props?.maxSize}
    />
  )
}
