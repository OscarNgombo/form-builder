import { createFileRoute } from '@tanstack/react-router'
import FormBuilder from '@/components/form'
import { agentUpdateSchema, contactFormSchema } from '@/Types/formSchemas'

export const Route = createFileRoute('/')({
  component: App,
})

function App() {
  return (
    <div className="App">
      <FormBuilder formProps={contactFormSchema} />
      <FormBuilder formProps={agentUpdateSchema} />
    </div>
  )
}
export default App
