import { useMemo, useRef, useState, useEffect } from 'react'
import styles from './index.module.css'
import type { FormBuilderProps, FormField } from '../../Types/form'
import { FieldRenderer } from './FieldRenderer'
import { validateField as validateFieldRule } from '../../validators/fieldValidators'
import { evaluateVisible } from '../../utils/fieldHelpers'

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

  const validateField = (field: FormField, value: any): string | undefined => {
    return validateFieldRule(field, value, formState)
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

  const renderFieldBlock = (fieldId: string) => {
    const field = fieldsMap[fieldId]
    if (!field) return null
    if (!evaluateVisible(field.visibleWhen, formState)) return null

    return (
      <div key={fieldId}>
        <FieldRenderer
          field={field}
          value={formState[fieldId]}
          error={errors[fieldId]}
          onChange={(value) => setFieldValue(fieldId, value)}
          onBlur={() => runValidation(fieldId)}
        />
      </div>
    )
  }

  const renderLayoutNode = (node: any, path = ''): any => {
    if (!node) return null
    const key = node.id ?? `${path}-${node.kind ?? 'node'}`
    const spacingMap: Record<string, number> = { sm: 8, md: 12, lg: 20 }
    const nodeClassName = node.className ?? ''
    const nodeStyles = node.styles ?? {}
    if (node.kind === 'field') {
      return <div key={key}>{renderFieldBlock(node.fieldId)}</div>
    }
    if (node.kind === 'grid') {
      const cols = node.cols ?? 2
      const gap = spacingMap[node.spacing] ?? 12
      const style: any = {
        gridTemplateColumns: `repeat(${cols}, 1fr)`,
        gap: `${gap}px`,
        ...nodeStyles,
      }
      return (
        <div
          key={key}
          className={`${styles['form-grid']} ${nodeClassName}`}
          style={style}
        >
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
            className={`${styles['form-section']} ${nodeClassName}`}
            data-with-divider={node.withDivider ? 'true' : 'false'}
            data-collapsible={node.collapsible ? 'true' : 'false'}
            data-collapsed={isCollapsed ? 'true' : 'false'}
            style={nodeStyles}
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

      const stackGap = spacingMap[node.spacing] ?? 12
      return (
        <div
          key={key}
          className={`${styles['form-stack']} ${nodeClassName}`}
          style={{ gap: `${stackGap}px`, ...nodeStyles }}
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
    const newErrors: Record<string, string> = {}
    Object.entries(fieldsMap).forEach(([fid, f]) => {
      if (!evaluateVisible(f.visibleWhen, formState)) return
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
          <span className={styles['error-icon']} aria-hidden="true">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
              <path d="M320 64C334.7 64 348.2 72.1 355.2 85L571.2 485C577.9 497.4 577.6 512.4 570.4 524.5C563.2 536.6 550.1 544 536 544L104 544C89.9 544 76.8 536.6 69.6 524.5C62.4 512.4 62.1 497.4 68.8 485L284.8 85C291.8 72.1 305.3 64 320 64zM320 416C302.3 416 288 430.3 288 448C288 465.7 302.3 480 320 480C337.7 480 352 465.7 352 448C352 430.3 337.7 416 320 416zM320 224C301.8 224 287.3 239.5 288.6 257.7L296 361.7C296.9 374.2 307.4 384 319.9 384C332.5 384 342.9 374.3 343.8 361.7L351.2 257.7C352.5 239.5 338.1 224 319.8 224z" />
            </svg>
          </span>
          <div>
            <strong>{Object.keys(errors).length} errors found.</strong>
            <ul>
              {Object.entries(errors).map(([k, v]) => (
                <li key={k}>{v}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
      <h1>{formProps.meta.title}</h1>
      <h2>{formProps.meta.subtitle}</h2>

      <div className={styles['form-fields']}>
        {formProps.layout && formProps.layout.length > 0
          ? formProps.layout.map((layout, li) => (
              <section
                key={layout.id ?? li}
                className={`${styles['form-layout-section']} ${layout.className ?? ''}`}
                style={layout.styles ?? {}}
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
