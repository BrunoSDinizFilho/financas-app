import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { FormField } from '@/components/form/FormField'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useUpdatePassword } from '@/features/auth/hooks'
import { resetPasswordSchema, type ResetPasswordInput } from '@/features/auth/schema'
import { useAuth } from '@/features/auth/useAuth'

export function ResetPasswordPage() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const update = useUpdatePassword()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordInput>({ resolver: zodResolver(resetPasswordSchema), defaultValues: { password: '', confirm: '' } })

  // O link do e-mail cria uma sessão temporária. Sem ela, o link expirou ou já foi usado.
  if (!session) {
    return (
      <AuthLayout title="Link inválido" description="Este link expirou ou já foi usado. Peça um novo.">
        <Button asChild className="w-full">
          <Link to="/recuperar-senha">Pedir novo link</Link>
        </Button>
      </AuthLayout>
    )
  }

  const onSubmit = handleSubmit(({ password }) =>
    update.mutate(password, {
      onSuccess: () => {
        toast.success('Senha alterada')
        navigate('/', { replace: true })
      },
    }),
  )

  return (
    <AuthLayout title="Nova senha" description="Escolha uma senha com pelo menos 8 caracteres.">
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <FormField id="password" label="Nova senha" error={errors.password?.message}>
          <Input id="password" type="password" autoComplete="new-password" autoFocus aria-invalid={!!errors.password} {...register('password')} />
        </FormField>
        <FormField id="confirm" label="Confirmar senha" error={errors.confirm?.message}>
          <Input id="confirm" type="password" autoComplete="new-password" aria-invalid={!!errors.confirm} {...register('confirm')} />
        </FormField>
        {update.isError && (
          <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {update.error.message}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={update.isPending}>
          {update.isPending && <Loader2 className="animate-spin" aria-hidden />}
          Salvar nova senha
        </Button>
      </form>
    </AuthLayout>
  )
}
