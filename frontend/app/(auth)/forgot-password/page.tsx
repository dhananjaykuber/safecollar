import type { Metadata } from 'next';
import Link from 'next/link';
import { ForgotPasswordForm } from '@/components/auth/forgot-password-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export const metadata: Metadata = {
  title: 'Forgot password | SafeCollar',
};

export default function ForgotPasswordPage() {
  return (
    <main className='flex flex-1 items-center justify-center p-6'>
      <Card className='w-full max-w-sm'>
        <CardHeader>
          <CardTitle>Forgot your password?</CardTitle>
        </CardHeader>
        <CardContent className='flex flex-col gap-4'>
          <p className='text-sm text-muted-foreground'>
            Enter your email and we&apos;ll send you a link to choose a new one.
          </p>
          <ForgotPasswordForm />
          <Link href='/login' className='text-sm underline'>
            Back to log in
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}
