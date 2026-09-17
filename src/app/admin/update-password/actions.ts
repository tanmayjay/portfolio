'use server';

import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import { passwordUpdateSchema } from '@/lib/validation/auth';
import { zodFormError, type FormErrorState } from '@/lib/validation/form-error';

export type PasswordUpdateState = FormErrorState;

export async function updatePasswordAction(
  prevState: PasswordUpdateState,
  formData: FormData,
): Promise<PasswordUpdateState> {
  const parsed = passwordUpdateSchema.safeParse({
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  });

  if (!parsed.success) {
    return zodFormError(parsed.error, 'Invalid password.');
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/admin/login');
  }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });

  if (error) {
    return { error: 'Could not update password. Try again.' };
  }

  redirect('/admin');
}
