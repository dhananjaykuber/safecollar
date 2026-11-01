'use client';

import { useState, type ComponentProps } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

/** A password input with a button to show or hide the value. */
export function PasswordInput(props: Omit<ComponentProps<'input'>, 'type'>) {
  const [visible, setVisible] = useState(false);

  return (
    <div className='relative'>
      <Input {...props} type={visible ? 'text' : 'password'} className='pr-9' />
      <Button
        type='button'
        variant='ghost'
        size='icon-sm'
        className='absolute top-1/2 right-0.5 -translate-y-1/2 text-muted-foreground'
        aria-label={visible ? 'Hide password' : 'Show password'}
        onClick={() => setVisible((v) => !v)}
      >
        {visible ? <EyeOff /> : <Eye />}
      </Button>
    </div>
  );
}
