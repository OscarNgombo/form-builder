import { useMemo, useRef, useState, useEffect } from 'react'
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
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [collapsedSections, setCollapsedSections] = useState<
    Record<string, boolean>
  >({})
  const alertRef = useRef<HTMLDivElement | null>(null)

  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({})

  useEffect(() => {
    Object.entries(sectionRefs.current).forEach(([id, el]) => {
      if (!el) return
      const collapsed = !!collapsedSections[id]
      if (!collapsed) {
        el.style.display = ''
        el.style.maxHeight = `${el.scrollHeight}px`
        el.style.opacity = '1'
        const onEnd = () => {
          el.style.maxHeight = 'none'
          el.removeEventListener('transitionend', onEnd)
        }
        el.addEventListener('transitionend', onEnd)
      } else {
        el.style.maxHeight = `${el.scrollHeight}px`
        void el.offsetHeight
        el.style.maxHeight = '0px'
        el.style.opacity = '0'
      }
    })
  }, [collapsedSections])

  const toggleSection = (sectionId: string) => {
    setCollapsedSections((prev) => ({ ...prev, [sectionId]: !prev[sectionId] }))
  }

  const setFieldValue = (fieldId: string, value: any) => {
    setFormState((prev) => ({ ...prev, [fieldId]: value }))
    setErrors((prev) => {
      if (!prev[fieldId]) return prev
      const copy = { ...prev }
      delete copy[fieldId]
      return copy
    })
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
        {field.renderer === 'radio' ? null : field.renderer ===
          'multiselect' ? (
          <div id={`label-${key}`} className={styles['field-label']}>
            {field.label}
          </div>
        ) : (
          <label htmlFor={key}>{field.label}</label>
        )}

        {(field.renderer || field.inputType) === 'textarea' ? (
          <textarea
            id={key}
            value={value}
            className={styles['form-input']}
            onChange={(e) => setFieldValue(fieldId, e.target.value)}
            onBlur={() => runValidation(fieldId)}
            aria-describedby={errors[fieldId] ? `error-${key}` : undefined}
            maxLength={field.rules?.maxLength?.value}
            minLength={field.rules?.minLength?.value}
            rows={field.props?.minRows}
            placeholder={field.placeholder}
            required={!!field.rules?.required}
          />
        ) : (field.renderer || field.inputType) === 'select' ? (
          <select
            id={key}
            className={styles['form-input']}
            value={value ?? ''}
            onChange={(e) => setFieldValue(fieldId, e.target.value)}
            onBlur={() => runValidation(fieldId)}
            aria-describedby={errors[fieldId] ? `error-${key}` : undefined}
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
          <fieldset
            className={styles['radio-group']}
            aria-labelledby={`legend-${key}`}
            aria-describedby={errors[fieldId] ? `error-${key}` : undefined}
          >
            <legend id={`legend-${key}`} className={styles['field-label']}>
              {field.label}
            </legend>
            {field.props?.options && Array.isArray(field.props.options)
              ? field.props.options.map((opt: any, idx: number) => {
                  const option =
                    typeof opt === 'string' ? { label: opt, value: opt } : opt
                  const id = `${key}-option-${idx}`
                  return (
                    <div key={id} className={styles['radio-option']}>
                      <label htmlFor={id}>{option.label}</label>
                      <input
                        id={id}
                        name={name}
                        type="radio"
                        className={styles['form-input']}
                        value={option.value}
                        checked={value === option.value}
                        onChange={() => {
                          setFieldValue(fieldId, option.value)
                          runValidation(fieldId)
                        }}
                        onBlur={() => runValidation(fieldId)}
                        required={!!field.rules?.required}
                        aria-describedby={
                          errors[fieldId] ? `error-${key}` : undefined
                        }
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
                    <div key={id} className={styles['radio-option']}>
                      <label htmlFor={id}>{options.label ?? options}</label>
                      <input
                        id={id}
                        name={name}
                        type="radio"
                        className={styles['form-input']}
                        value={optVal}
                        checked={value === optVal}
                        onChange={() => {
                          setFieldValue(fieldId, optVal)
                          runValidation(fieldId)
                        }}
                        onBlur={() => runValidation(fieldId)}
                        required={!!field.rules?.required}
                        aria-describedby={
                          errors[fieldId] ? `error-${key}` : undefined
                        }
                      />
                    </div>
                  )
                })}
          </fieldset>
        ) : field.renderer === 'checkbox' ? (
          <input
            id={key}
            type="checkbox"
            checked={!!value}
            className={styles['form-input']}
            onChange={(e) => {
              setFieldValue(fieldId, e.target.checked)
              runValidation(fieldId)
            }}
            onBlur={() => runValidation(fieldId)}
            required={!!field.rules?.required}
            aria-describedby={errors[fieldId] ? `error-${key}` : undefined}
          />
        ) : field.renderer === 'switch' ? (
          <label className={styles.switch} htmlFor={key}>
            <input
              id={key}
              type="checkbox"
              role="switch"
              aria-checked={!!value}
              checked={!!value}
              onChange={(e) => {
                setFieldValue(fieldId, e.target.checked)
                runValidation(fieldId)
              }}
              onBlur={() => runValidation(fieldId)}
              aria-describedby={errors[fieldId] ? `error-${key}` : undefined}
            />
            <span className={styles['switch-track']}>
              <span className={styles['switch-thumb']} />
            </span>
          </label>
        ) : field.renderer === 'multiselect' ? (
          <select
            id={key}
            className={styles['form-input']}
            multiple
            value={Array.isArray(value) ? value : []}
            onChange={(e) =>
              setFieldValue(
                fieldId,
                Array.from(e.target.selectedOptions).map((o: any) => o.value),
              )
            }
            required={!!field.rules?.required}
            aria-labelledby={`label-${key}`}
            aria-describedby={errors[fieldId] ? `error-${key}` : undefined}
            onBlur={() => runValidation(fieldId)}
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
            className={styles['form-input']}
            aria-describedby={errors[fieldId] ? `error-${key}` : undefined}
            onBlur={() => runValidation(fieldId)}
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
            max={
              (field.inputType || field.renderer) === 'date' &&
              field.props?.maxDate
                ? field.props?.maxDate.toISOString().split('T')[0]
                : field.props?.max
            }
            min={field.props?.min}
            required={!!field.rules?.required}
            pattern={
              field.rules?.pattern?.value
                ? field.rules.pattern.value instanceof RegExp
                  ? field.rules.pattern.value.source
                  : String(field.rules.pattern.value)
                : undefined
            }
            step={
              field.props?.step ??
              (field.props?.precision
                ? Math.pow(10, -field.props.precision)
                : undefined)
            }
            maxLength={field.props?.maxSize}
          />
        )}
        {errors[fieldId] && (
          <div
            id={`error-${fieldId}`}
            className={styles['field-error']}
            role="alert"
            aria-live="assertive"
          >
            <span>{errors[fieldId]}</span>
          </div>
        )}
      </div>
    )
  }

  const validateField = (field: FormField, value: any): string | undefined => {
    const rules: any = field.rules || {}
    if (rules.required) {
      const msg =
        typeof rules.required === 'string'
          ? rules.required
          : 'This field is required'
      const empty =
        value === '' ||
        value === undefined ||
        value === null ||
        (Array.isArray(value) && value.length === 0) ||
        (field.renderer === 'checkbox' && !value)
      if (empty) return msg
    }
    if (rules.minLength && typeof rules.minLength.value === 'number') {
      if (
        (typeof value === 'string' || Array.isArray(value)) &&
        value.length < rules.minLength.value
      )
        return (
          rules.minLength.message ||
          `Minimum length is ${rules.minLength.value}`
        )
    }
    if (rules.maxLength && typeof rules.maxLength.value === 'number') {
      if (
        (typeof value === 'string' || Array.isArray(value)) &&
        value.length > rules.maxLength.value
      )
        return (
          rules.maxLength.message ||
          `Maximum length is ${rules.maxLength.value}`
        )
    }
    if (rules.pattern && rules.pattern.value) {
      try {
        let rx: RegExp
        const p = rules.pattern.value
        if (p instanceof RegExp) rx = p
        else rx = new RegExp(String(p))
        if (typeof value === 'string' && !rx.test(value))
          return rules.pattern.message || 'Invalid format'
      } catch (err) {
        // ignore invalid regex
      }
    }
    if (rules.min && typeof rules.min.value === 'number') {
      if (typeof value === 'number' && value < rules.min.value)
        return rules.min.message || `Minimum is ${rules.min.value}`
    }
    if (rules.max && typeof rules.max.value === 'number') {
      if (typeof value === 'number' && value > rules.max.value)
        return rules.max.message || `Maximum is ${rules.max.value}`
    }
    if (typeof rules.validate === 'function') {
      try {
        const res = rules.validate(value, formState)
        if (res === false) return 'Invalid value'
        if (typeof res === 'string') return res
      } catch (err) {
        // ignore validation exceptions
      }
    }

    return undefined
  }

  function runValidation(fieldId: string): string | undefined {
    const field = fieldsMap[fieldId]
    if (!field) return undefined
    const err = validateField(field, formState[fieldId])
    setErrors((prev) => {
      const copy = { ...prev }
      if (err) copy[fieldId] = err
      else delete copy[fieldId]
      return copy
    })
    return err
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
          {node.children?.map((child: any, idx: number) => {
            const span = child?.colSpan ?? 1
            const childKey = `${key}-${idx}`
            return (
              <div key={childKey} style={{ gridColumn: `span ${span}` }}>
                {renderLayoutNode(child, `${path}-${idx}`)}
              </div>
            )
          })}
        </div>
      )
    }
    if (node.kind === 'stack' || node.kind === 'section') {
      const isSection = node.kind === 'section'
      const sectionId = node.id ?? key
      const isCollapsed = !!collapsedSections[sectionId]
      if (isSection) {
        return (
          <section
            key={key}
            className={styles['form-section']}
            data-with-divider={node.withDivider ? 'true' : 'false'}
            data-collapsible={node.collapsible ? 'true' : 'false'}
            data-collapsed={isCollapsed ? 'true' : 'false'}
          >
            {node.title && (
              <div
                className={styles['section-header']}
                role={node.collapsible ? 'button' : undefined}
                tabIndex={node.collapsible ? 0 : undefined}
                onClick={
                  node.collapsible ? () => toggleSection(sectionId) : undefined
                }
                onKeyDown={
                  node.collapsible
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          toggleSection(sectionId)
                        }
                      }
                    : undefined
                }
                aria-expanded={node.collapsible ? !isCollapsed : undefined}
              >
                <h3
                  className={styles['section-title']}
                  id={`section-title-${sectionId}`}
                >
                  {node.title}
                </h3>
                {node.collapsible && (
                  <span
                    className={styles['section-chevron']}
                    aria-hidden="true"
                  >
                    ▾
                  </span>
                )}
              </div>
            )}

            <div
              className={styles['section-body']}
              aria-hidden={isCollapsed}
              aria-labelledby={`section-title-${sectionId}`}
              ref={(el) => {
                sectionRefs.current[sectionId] = el
              }}
            >
              {node.children?.map((child: any, idx: number) =>
                renderLayoutNode(child, `${path}-${idx}`),
              )}
            </div>
          </section>
        )
      }

      return (
        <div key={key} className={styles['form-stack']}>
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
    const newErrors: Record<string, string> = {}
    Object.entries(fieldsMap).forEach(([fid, f]) => {
      if (!evaluateVisible(f.visibleWhen)) return
      const err = validateField(f, formState[fid])
      if (err) newErrors[fid] = err
    })
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) {
      const keys = Object.keys(newErrors)
      if (keys.length > 1) {
        setTimeout(() => {
          if (alertRef.current) {
            alertRef.current.focus()
            alertRef.current.scrollIntoView({
              behavior: 'smooth',
              block: 'center',
            })
          }
        }, 0)
      } else {
        const firstKey = keys[0]
        setTimeout(() => {
          const elById = document.getElementById(firstKey) as HTMLElement | null
          const elByName = document.querySelector(
            `[name="${firstKey}"]`,
          ) as HTMLElement | null
          const target = elById ?? elByName
          if (target) {
            target.focus()
            target.scrollIntoView({ behavior: 'smooth', block: 'center' })
          }
        }, 0)
      }
      return
    }

    try {
      console.log('Form submit:', { formId: formProps.id, data: formState })
    } catch (err) {
      console.log('Form submit (failed to serialize):', formProps.id)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      id={styles[formProps.id]}
      className={styles['form-builder']}
    >
      {Object.keys(errors).length > 1 && (
        <div
          ref={alertRef}
          tabIndex={-1}
          role="alert"
          aria-live="assertive"
          className={styles['form-global-error']}
        >
          <strong>{Object.keys(errors).length} errors found.</strong>
          <ul>
            {Object.entries(errors).map(([k, v]) => (
              <li key={k}>{v}</li>
            ))}
          </ul>
        </div>
      )}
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
      <div className={styles['form-actions']}>
        <button type="submit">Submit</button>
      </div>
    </form>
  )
}
