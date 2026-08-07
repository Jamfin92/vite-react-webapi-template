import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  email: z.email('Enter a valid email address.'),
  topic: z.enum(['bug', 'feature', 'question']),
  message: z.string().min(10, 'Message must be at least 10 characters.'),
})

type ContactForm = z.infer<typeof contactSchema>

type SubmitState =
  | { status: 'idle' }
  | { status: 'error'; error: string }
  | { status: 'success'; receivedAt: string }

export function FormPage() {
  const form = useForm<ContactForm>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', email: '', topic: 'question', message: '' },
  })
  // Submission state belongs in the submit handler, not an effect: the network
  // call is a direct consequence of a user event.
  const [submitted, setSubmitted] = useState<SubmitState>({ status: 'idle' })

  async function onSubmit(values: ContactForm) {
    setSubmitted({ status: 'idle' })
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
      const data = (await res.json()) as { receivedAt: string }
      setSubmitted({ status: 'success', receivedAt: data.receivedAt })
      form.reset()
    } catch (error) {
      setSubmitted({ status: 'error', error: String(error) })
    }
  }

  const { errors, isSubmitting } = form.formState

  return (
    <section className="mx-auto max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Form</h1>
        <p className="text-muted-foreground">
          react-hook-form + zod on the client, re-validated by the minimal API on the server.
        </p>
      </div>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <FieldGroup>
          <Field data-invalid={!!errors.name || undefined}>
            <FieldLabel htmlFor="name">Name</FieldLabel>
            <Input id="name" {...form.register('name')} aria-invalid={!!errors.name} />
            <FieldError errors={[errors.name]} />
          </Field>
          <Field data-invalid={!!errors.email || undefined}>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input id="email" type="email" {...form.register('email')} aria-invalid={!!errors.email} />
            <FieldError errors={[errors.email]} />
          </Field>
          <Field>
            <FieldLabel htmlFor="topic">Topic</FieldLabel>
            <Select
              value={form.watch('topic')}
              onValueChange={(value) => form.setValue('topic', value as ContactForm['topic'])}
            >
              <SelectTrigger id="topic" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="question">Question</SelectItem>
                <SelectItem value="bug">Bug report</SelectItem>
                <SelectItem value="feature">Feature request</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field data-invalid={!!errors.message || undefined}>
            <FieldLabel htmlFor="message">Message</FieldLabel>
            <Textarea id="message" rows={4} {...form.register('message')} aria-invalid={!!errors.message} />
            <FieldError errors={[errors.message]} />
          </Field>
          <Field orientation="horizontal">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Sending…' : 'Send'}
            </Button>
            {submitted.status === 'success' && (
              <p className="text-sm text-muted-foreground">
                Received by the server at {new Date(submitted.receivedAt).toLocaleTimeString()}.
              </p>
            )}
            {submitted.status === 'error' && (
              <p className="text-sm text-destructive">Failed to send: {submitted.error}</p>
            )}
          </Field>
        </FieldGroup>
      </form>
    </section>
  )
}
