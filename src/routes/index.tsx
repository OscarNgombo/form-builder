import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import FormBuilder from '@/components/form'
import {
  addressFormSchema,
  agentUpdateSchema,
  contactFormSchema,
  insuranceQuoteSchema,
  jobApplicationSchema,
  productFormSchema,
  registrationFormSchema,
} from '@/Types/formSchemas'
import type { FormField } from '@/Types/form'
import { SelectInput } from '@/components/fields'

function App() {
  const forms = [
    contactFormSchema,
    registrationFormSchema,
    agentUpdateSchema,
    productFormSchema,
    addressFormSchema,
    jobApplicationSchema,
    insuranceQuoteSchema,
  ]

  const [selectedFormId, setSelectedFormId] = useState(forms[0]?.id)

  const selectedForm = forms.find((f) => f.id === selectedFormId) ?? forms[0]

  const selectProps: FormField = {
    id: 'form-select',
    inputType: 'select',
    label: 'Select a form to preview',
    placeholder: 'Select a form',
    props: {
      data: forms.map((form) => ({
        label: form.meta.title,
        value: form.id,
      })),
    },
  }
  return (
    <div className="App">
      <label
        htmlFor="form-select"
        style={{ display: 'block', marginBottom: 8, fontWeight: 'bold' }}
      >
        Select a form to preview
      </label>
      <SelectInput
        field={selectProps}
        {...selectProps}
        value={selectedFormId}
        onChange={(val) => setSelectedFormId(val)}
        onBlur={() => {}}
      />

      {selectedForm ? (
        <FormBuilder key={selectedForm.id} formProps={selectedForm} />
      ) : (
        <div>No form selected</div>
      )}
    </div>
  )
}

export const Route = createFileRoute('/')({
  component: App,
})

export default App
