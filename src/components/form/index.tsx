import styles from './index.module.css'
import { type FormBuilderProps } from '../../Types/form'
import InputField from '../InputField'

function FormBuilder({ formProps }: FormBuilderProps) {
  const layouts = formProps.layout || []

  return (
    <>
      <form id={styles[formProps.id]}>
        <h1>{formProps.meta.title}</h1>
        <h2>{formProps.meta.subtitle}</h2>

        {layouts.map((layout: any, layoutIdx: number) => (
          <div
            key={(layout as any)?.id ?? layoutIdx}
            className={`${layout?.kind ? styles[layout.kind] : ''} ${layout?.spacing ? styles[layout.spacing] : ''} ${layout?.withDivider ? styles['with-divider'] : ''} ${'cols-' + layout?.cols}`.trim()}
          >
            {layout?.title && <h3>{layout.title}</h3>}
            {layout?.children?.map((child: any, idx: number) => {
              const fields = formProps.fields
              const field = Array.isArray(fields)
                ? fields.find((f: any) =>
                    f.id ===
                    (child.fieldId ? child.fieldId : child.children?.fieldId)
                      ? child.fieldId
                      : child.children
                          ?.map((c: any) => c.fieldId)
                          .includes((f as any).id),
                  )
                : Object.values(fields).find(
                    (f: any) => (f as any).id === child.fieldId,
                  )
              {
                console.log(child.children?.map((c: any) => c.fieldId))
              }
              return (
                <div key={child?.id ?? `${child?.fieldId ?? 'child'}-${idx}`}>
                  {field ? (
                    <>
                      <label htmlFor={`${formProps.id ?? 'form'}-${field.id}`}>
                        {field.label}
                      </label>
                      <InputField field={field} formId={formProps.id} />
                    </>
                  ) : null}
                </div>
              )
            })}
          </div>
        ))}
      </form>
    </>
  )
}
export default FormBuilder
