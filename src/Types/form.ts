interface formMetaProps {
  title: string
  subtitle: string
}

interface formFieldsProps {
  id: string
  label: string
  renderer?: string
  inputType?: string
  placeholder: string
  defaultValue?: string | number | boolean
  props?: {
    minRows?: number
    maxRows?: number
    maxDate?: Date
    placeholder?: string
    data?: [{ label: string; value: string }]
  }
  visibleWhen?:{
    fieldId: string
    op: 'equals' | 'notEquals' | 'greaterThan' | 'lessThan' | 'includes' | 'notIncludes'
    value: string
  }
  rules?: {
    required: string
    validate?: { (value: any): boolean | string }
    pattern?: { value: RegExp; message: string }
    minLength?: { value: number; message: string }
    maxLength?: { value: number; message: string }
  }
}
interface layoutProps {
  kind: string
  spacing?: string
  title?: string
  cols?: number
  withDivider?: boolean
  collapsible?: boolean
  colSpan?: number
  // children: [
  //   {
  //     kind: string
  //     fieldId?: string
  //     cols?: number
  //     spacing?: string
  //     colSpan?: number
  //     children?: [
  //       {
  //         kind: string
  //         fieldId: string
  //         colSpan?: number
  //         cols?: number
  //         spacing?: string
  //         children?: [{ kind: string; fieldId: string; colSpan?: number }]
  //       },
  //     ]
  //   },
  // ]

}
interface FormBuilderProps {
  formProps: {
    id: string
    meta: formMetaProps
    fields: formFieldsProps
    layout?: [layoutProps]
  }
}
export type { FormBuilderProps }
