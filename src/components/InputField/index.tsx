import type { JSX } from 'react'
import styles from './index.module.css'

function InputField({ field, formId }: { field: any; formId?: string }) {
  const rules = field?.rules ?? {}
  const maxLength: number | undefined = rules?.maxLength?.value ?? undefined
  const minLength: number | undefined = rules?.minLength?.value ?? undefined
  const required: boolean = Boolean(rules?.required)
  const pattern: string | undefined = rules?.pattern?.value?.source
  const type: string = field?.inputType
  const renderer: string = field?.renderer

  const props = field?.props ?? {}
  const placeholder: string = props?.placeholder ?? field.placeholder
  const minRows: number | undefined = props?.minRows ?? undefined
  const maxRows: number | undefined = props?.maxRows ?? undefined
  const maxDate: Date | undefined = props?.maxDate ?? undefined
  const data: { label: string; value: string }[] | undefined =
    props?.data ?? undefined

  const id = `${formId ?? 'form'}-${field.id}`

  const commonProps: any = {
    id,
    name: id,
    placeholder,
    defaultValue: field.defaultValue,
    maxLength,
    minLength,
    required,
    pattern,
  }

  let inputElement: JSX.Element | null = null

  switch (type || renderer) {
    case 'textarea':
      inputElement = <textarea rows={minRows} {...commonProps} />
      break
    case 'select':
      inputElement = (
        <select {...commonProps}>
          {data &&
            data.map((option, idx) => (
              <option
                key={option.value ?? `${option.label ?? 'option'}-${idx}`}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
        </select>
      )
      break
    default:
      inputElement = (
        <input
          {...commonProps}
          type={type ? type : renderer}
          max={
            type === 'date' && maxDate
              ? maxDate.toISOString().split('T')[0]
              : undefined
          }
        />
      )
  }

  return inputElement
}

export default InputField
