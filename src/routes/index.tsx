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

  return (
    <div className="App">
      <label htmlFor="form-select" style={{ display: 'block', marginBottom: 8, fontWeight: 'bold' }}>
        Select a form to preview
      </label>
      <select
        id="form-select"
        value={selectedFormId}
        onChange={(e) => setSelectedFormId(e.target.value)}
        aria-label="Select form"
        style={{ marginBottom: 16 }}
      >
        {forms.map((f) => (
          <option key={f.id} value={f.id}>
            {f.meta?.title ?? f.id}
          </option>
        ))}
      </select>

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
