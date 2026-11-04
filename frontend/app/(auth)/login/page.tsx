import Link from 'next/link';
import { LoginForm } from '@/components/auth/login-form';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function LoginPage() {
  return (
    <main className='flex flex-1 items-center justify-center p-6'>
      <Card className='w-full max-w-sm'>
        <CardHeader>
          <CardTitle>Log in</CardTitle>
          <CardDescription>
            Welcome back. Log in to manage your pets.
          </CardDescription>
        </CardHeader>
        <CardContent className='flex flex-col gap-4'>
          <LoginForm />
          <p className='text-sm text-muted-foreground'>
            Don&apos;t have an account?{' '}
            <Link href='/register' className='underline'>
              Register
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
