import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Loader2, MailCheck } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { FormField } from '@/components/form/FormField'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useSendPasswordReset } from '@/features/auth/hooks'
import { forgotPasswordSchema, type ForgotPasswordInput } from '@/features/auth/schema'

export function ForgotPasswordPage() {
  const reset = useSendPasswordReset()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: '' } })

  const back = (
    <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
      <Link to="/login">
        <ArrowLeft aria-hidden /> Voltar para o login
      </Link>
    </Button>
  )

  if (reset.isSuccess) {
    return (
      <AuthLayout title="Verifique seu e-mail">
        <div className="flex gap-3 rounded-md bg-accent p-3 text-sm text-accent-foreground">
          <MailCheck className="size-5 shrink-0" aria-hidden />
          <p>Se o e-mail estiver cadastrado, você vai receber um link para criar uma nova senha.</p>
        </div>
        {back}
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Recuperar senha" description="Enviaremos um link para você criar uma nova senha.">
      <form onSubmit={handleSubmit(({ email }) => reset.mutate(email))} className="space-y-4" noValidate>
        <FormField id="email" label="E-mail" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" autoFocus aria-invalid={!!errors.email} {...register('email')} />
        </FormField>
        {reset.isError && (
          <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {reset.error.message}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={reset.isPending}>
          {reset.isPending && <Loader2 className="animate-spin" aria-hidden />}
          Enviar link
        </Button>
      </form>
      {back}
    </AuthLayout>
  )
}
