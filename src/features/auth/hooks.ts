import { useMutation } from '@tanstack/react-query'
import { sendPasswordReset, signIn, signOut, updatePassword } from './api'

export function useSignIn() {
  return useMutation({ mutationFn: ({ email, password }: { email: string; password: string }) => signIn(email, password) })
}

export function useSignOut() {
  return useMutation({ mutationFn: signOut })
}

export function useSendPasswordReset() {
  return useMutation({ mutationFn: (email: string) => sendPasswordReset(email) })
}

export function useUpdatePassword() {
  return useMutation({ mutationFn: (password: string) => updatePassword(password) })
}
