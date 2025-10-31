import type { FormField } from '../../Types/form'
import styles from './index.module.css'
import {
  TextInput,
  TextareaInput,
  SelectInput,
  RadioInput,
  CheckboxInput,
  SwitchInput,
  MultiSelectInput,
} from '../fields'
import { getFieldId, getErrorId } from '../../utils/fieldHelpers'

interface FieldRendererProps {
  field: FormField
  value: any
  error?: string
  onChange: (value: any) => void
  onBlur: () => void
}

export function FieldRenderer({
  field,
  value,
  error,
  onChange,
  onBlur,
}: FieldRendererProps) {
  const fieldId = getFieldId(field.id)
  const renderer = field.renderer || field.inputType

  const showLabel =
    renderer !== 'radio' && renderer !== 'switch' && renderer !== 'checkbox'
  const showMultiselectLabel = renderer === 'multiselect'

  return (
    <div className={styles['form-field']}>
      {showMultiselectLabel && (
        <div id={`label-${fieldId}`} className={styles['field-label']}>
          {field.label}
        </div>
      )}

      {showLabel && !showMultiselectLabel && (
        <label htmlFor={fieldId}>{field.label}</label>
      )}

      {renderer === 'textarea' ? (
        <TextareaInput
          field={field}
          value={value}
          error={error}
          onChange={onChange}
          onBlur={onBlur}
        />
      ) : renderer === 'select' ? (
        <SelectInput
          field={field}
          value={value}
          error={error}
          onChange={onChange}
          onBlur={onBlur}
        />
      ) : renderer === 'radio' ? (
        <RadioInput
          field={field}
          value={value}
          error={error}
          onChange={onChange}
          onBlur={onBlur}
        />
      ) : renderer === 'checkbox' ? (
        <div className={styles['checkbox-wrapper']}>
          <CheckboxInput
            field={field}
            value={value}
            error={error}
            onChange={onChange}
            onBlur={onBlur}
          />
          <label htmlFor={fieldId} className={styles['checkbox-label']}>
            {field.label}
          </label>
        </div>
      ) : renderer === 'switch' ? (
        <SwitchInput
          field={field}
          value={value}
          error={error}
          onChange={onChange}
          onBlur={onBlur}
        />
      ) : renderer === 'multiselect' ? (
        <MultiSelectInput
          field={field}
          value={value}
          error={error}
          onChange={onChange}
          onBlur={onBlur}
        />
      ) : (
        <TextInput
          field={field}
          value={value}
          error={error}
          onChange={onChange}
          onBlur={onBlur}
        />
      )}

      {error && (
        <div
          id={getErrorId(fieldId)}
          className={styles['field-error']}
          role="alert"
          aria-live="assertive"
        >
          <span className={styles['error-icon']} aria-hidden="true">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
              <path d="M320 496C342.1 496 360 513.9 360 536C360 558.1 342.1 576 320 576C297.9 576 280 558.1 280 536C280 513.9 297.9 496 320 496zM320 64C346.5 64 368 85.5 368 112C368 112.6 368 113.1 368 113.7L352 417.7C351.1 434.7 337 448 320 448C303 448 289 434.7 288 417.7L272 113.7C272 113.1 272 112.6 272 112C272 85.5 293.5 64 320 64z" />
            </svg>
          </span>
          <span className={styles['error-message']}>{error}</span>
        </div>
      )}
    </div>
  )
}
