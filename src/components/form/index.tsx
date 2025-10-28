import styles from './index.module.css'

function FormBuilder({ formProps }: FormBuilderProps) {
  return (
    <>
      <form id={styles[formProps.id]} className={styles['form-builder']}>
        <h1>{formProps.meta.title}</h1>
        <h2>{formProps.meta.subtitle}</h2>

        <div className={styles['form-fields']}>
          {Object.entries(formProps.fields).map(([key, field]) => (
            <div key={key} className={styles['form-field']}>
              <label htmlFor={key}>
                {field.label}
              </label>
              <input
                id={key}
                type={field.renderer}
                placeholder={field.placeholder}
                className={styles['form-input']}
              />
            </div>
          ))}
        </div>
      </form>
    </>
  )
}
export default FormBuilder
