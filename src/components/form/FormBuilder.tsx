import { useMemo, useState } from 'react'
import styles from './index.module.css'
import type { FormBuilderProps, FormField } from '../../Types/form'

export default function FormBuilder({ formProps }: FormBuilderProps) {
  const fieldsMap: Record<string, FormField> = useMemo(() => {
    return Array.isArray(formProps.fields)
      ? Object.fromEntries(
          (formProps.fields as FormField[]).map((f) => [f.id, f]),
        )
      : (formProps.fields as Record<string, FormField>)
  }, [formProps.fields])

  const initialState = useMemo(() => {
    const s: Record<string, any> = {}
    Object.entries(fieldsMap).forEach(([id, f]) => {
      if (f.renderer === 'checkbox' || f.renderer === 'switch')
        s[id] = !!f.defaultValue
      else if (f.renderer === 'multiselect')
        s[id] = Array.isArray(f.defaultValue) ? f.defaultValue : []
      else s[id] = f.defaultValue ?? ''
    })
    return s
  }, [fieldsMap])

  const [formState, setFormState] = useState<Record<string, any>>(initialState)

  const setFieldValue = (fieldId: string, value: any) => {
    setFormState((prev) => ({ ...prev, [fieldId]: value }))
  }

  const evaluateVisible = (visibleWhen: any | undefined) => {
    if (!visibleWhen) return true
    const dep = visibleWhen.field
    const op = visibleWhen.op
    const val = visibleWhen.value
    const current = formState[dep]
    switch (op) {
      case 'equals':
        return current === val
      case 'not_equals':
        return current !== val
      case 'in':
        return Array.isArray(val) ? val.includes(current) : false
      case 'not_in':
        return Array.isArray(val) ? !val.includes(current) : true
      default:
        return current === val
    }
  }

  const renderFieldBlock = (fieldId: string) => {
    const field = fieldsMap[fieldId]
    if (!field) return null
    if (!evaluateVisible(field.visibleWhen)) return null
    const key = `${fieldId}`
    const value = formState[fieldId]
    const name = fieldId

    return (
      <div key={key} className={styles['form-field']}>
        <label htmlFor={key}>{field.label}</label>

        {(field.renderer || field.inputType) === 'textarea' ? (
          <textarea
            id={key}
            value={value}
            onChange={(e) => setFieldValue(fieldId, e.target.value)}
            maxLength={field.rules?.maxLength?.value}
            minLength={field.rules?.minLength?.value}
            rows={field.props?.minRows}
            placeholder={field.placeholder}
            required={!!field.rules?.required}
          />
        ) : (field.renderer || field.inputType) === 'select' ? (
          <select
            id={key}
            value={value ?? ''}
            onChange={(e) => setFieldValue(fieldId, e.target.value)}
            required={!!field.rules?.required}
            aria-label={field.placeholder}
          >
            <option value="" disabled hidden>
              {field.placeholder ?? 'Select...'}
            </option>
            {field.props?.data?.map((option: any, idx: number) =>
              typeof option === 'string' ? (
                <option key={`${option}-${idx}`} value={option}>
                  {option}
                </option>
              ) : (
                <option
                  key={option.value ?? `${option.label ?? 'option'}-${idx}`}
                  value={option.value}
                >
                  {option.label}
                </option>
              ),
            )}
          </select>
        ) : (field.renderer || field.inputType) === 'radio' ? (
          <div>
            {field.props?.options && Array.isArray(field.props.options)
              ? field.props.options.map((opt: any, idx: number) => {
                  const option =
                    typeof opt === 'string' ? { label: opt, value: opt } : opt
                  const id = `${key}-option-${idx}`
                  return (
                    <div key={id}>
                      <label htmlFor={id}>{option.label}</label>
                      <input
                        id={id}
                        name={name}
                        type="radio"
                        value={option.value}
                        checked={value === option.value}
                        onChange={() => setFieldValue(fieldId, option.value)}
                        required={!!field.rules?.required}
                      />
                    </div>
                  )
                })
              : Object.entries(
                  (field.props?.options as Record<string, any>) || {},
                ).map(([optionKey, options]) => {
                  const id = `${key}-${optionKey}`
                  const optVal = options && (options.value ?? options)
                  return (
                    <div key={id}>
                      <label htmlFor={id}>{options.label ?? options}</label>
                      <input
                        id={id}
                        name={name}
                        type="radio"
                        value={optVal}
                        checked={value === optVal}
                        onChange={() => setFieldValue(fieldId, optVal)}
                        required={!!field.rules?.required}
                      />
                    </div>
                  )
                })}
          </div>
        ) : field.renderer === 'checkbox' ? (
          <input
            id={key}
            type="checkbox"
            checked={!!value}
            onChange={(e) => setFieldValue(fieldId, e.target.checked)}
            required={!!field.rules?.required}
            className={styles['form-input']}
          />
        ) : field.renderer === 'switch' ? (
          <label className={styles.switch}>
            <input
              id={key}
              type="checkbox"
              role="switch"
              aria-checked={!!value}
              checked={!!value}
              onChange={(e) => setFieldValue(fieldId, e.target.checked)}
            />
          </label>
        ) : field.renderer === 'multiselect' ? (
          <select
            id={key}
            multiple
            value={Array.isArray(value) ? value : []}
            onChange={(e) =>
              setFieldValue(
                fieldId,
                Array.from(e.target.selectedOptions).map((o: any) => o.value),
              )
            }
            required={!!field.rules?.required}
            aria-label={field.placeholder}
          >
            {field.props?.data?.map((option: any, idx: number) =>
              typeof option === 'string' ? (
                <option key={`${option}-${idx}`} value={option}>
                  {option}
                </option>
              ) : (
                <option
                  key={option.value ?? `${option.label ?? 'option'}-${idx}`}
                  value={option.value}
                >
                  {option.label}
                </option>
              ),
            )}
          </select>
        ) : (
          <input
            id={key}
            type={
              field.inputType ? field.inputType : (field.renderer ?? 'text')
            }
            value={value}
            onChange={(e) => {
              const t = field.inputType ?? field.renderer
              if (t === 'number')
                setFieldValue(
                  fieldId,
                  e.target.value === '' ? '' : Number(e.target.value),
                )
              else setFieldValue(fieldId, e.target.value)
            }}
            placeholder={
              (field.inputType || field.renderer) === 'date'
                ? field.props?.placeholder
                : field.placeholder
            }
            className={styles['form-input']}
            max={
              (field.inputType || field.renderer) === 'date' &&
              field.props?.maxDate
                ? field.props?.maxDate.toISOString().split('T')[0]
                : field.props?.max
            }
            min={field.props?.min}
            required={!!field.rules?.required}
            pattern={field.rules?.pattern?.value?.source}
            step={
              field.props?.step ??
              (field.props?.precision
                ? Math.pow(10, -field.props.precision)
                : undefined)
            }
            maxLength={field.props?.maxSize}
          />
        )}
      </div>
    )
  }

  const renderLayoutNode = (node: any, path = ''): any => {
    if (!node) return null
    const key = node.id ?? `${path}-${node.kind ?? 'node'}`
    if (node.kind === 'field') {
      return <div key={key}>{renderFieldBlock(node.fieldId)}</div>
    }
    if (node.kind === 'grid') {
      const cols = node.cols ?? 2
      const style = { gridTemplateColumns: `repeat(${cols}, 1fr)` }
      return (
        <div key={key} className={styles['form-grid']} style={style}>
          {node.children?.map((child: any, idx: number) =>
            renderLayoutNode(child, `${path}-${idx}`),
          )}
        </div>
      )
    }
    if (node.kind === 'stack' || node.kind === 'section') {
      return (
        <div
          key={key}
          className={
            node.kind === 'section'
              ? styles['form-section']
              : styles['form-stack']
          }
        >
          {node.title && <h3>{node.title}</h3>}
          {node.children?.map((child: any, idx: number) =>
            renderLayoutNode(child, `${path}-${idx}`),
          )}
        </div>
      )
    }
    return (
      <div key={key} className={styles['form-block']}>
        {node.children?.map((child: any, idx: number) =>
          renderLayoutNode(child, `${path}-${idx}`),
        )}
      </div>
    )
  }

  const handleSubmit = (e: any) => {
    e.preventDefault()
  }

  return (
    <form
      onSubmit={handleSubmit}
      id={styles[formProps.id]}
      className={styles['form-builder']}
    >
      <h1>{formProps.meta.title}</h1>
      <h2>{formProps.meta.subtitle}</h2>

      <div className={styles['form-fields']}>
        {formProps.layout && formProps.layout.length > 0
          ? formProps.layout.map((layout, li) => (
              <section
                key={layout.id ?? li}
                className={styles['form-layout-section']}
              >
                {layout.title && (
                  <h2 className={styles['layout-title']}>{layout.title}</h2>
                )}
                {layout.children?.map((child: any, idx: number) =>
                  renderLayoutNode(child, `${li}-${idx}`),
                )}
              </section>
            ))
          : Object.entries(formProps.fields as Record<string, FormField>).map(
              ([key]) => renderFieldBlock(key),
            )}
      </div>
    </form>
  )
}
