interface formMetaProps {
  title: string
  subtitle: string
}

interface formFieldsProps {
  id: string
  label: string
  renderer: string
  placeholder: string
  rules?: {
    required: string
    validate?: { (value: any): boolean | string }
    pattern?: { value: RegExp; message: string }
    minLength?: { value: number; message: string }
    maxLength?: { value: number; message: string }
  }
  props?: {
    minRows?: number
    maxRows?: number
  }
}
interface layoutProps {
  kind: string
  title?: string
  spacing: string
  cols?: number
  withDivider?: boolean
  collapsible?: boolean
  children: [
    {
      kind: string
      cols?: number
      spacing?: string
      fieldId?: string
      children?: [{ kind: string; fieldId: string; colSpan?: number }]
    },
  ]
}
interface FormBuilderProps {
  formProps: {
    id: string
    meta: formMetaProps
    fields: formFieldsProps
    layout?: Array<any>
  }
}
