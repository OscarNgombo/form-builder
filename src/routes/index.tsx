import { createFileRoute } from '@tanstack/react-router'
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

export const Route = createFileRoute('/')({
  component: App,
})

function App() {
  return (
    <div>
      <FormBuilder formProps={contactFormSchema} />
      <FormBuilder formProps={registrationFormSchema} />
      <FormBuilder formProps={agentUpdateSchema} />
      <FormBuilder formProps={productFormSchema} />
      <FormBuilder formProps={addressFormSchema} />
      <FormBuilder formProps={jobApplicationSchema} />
      <FormBuilder formProps={insuranceQuoteSchema} />
    </div>
  )
}
export default App
