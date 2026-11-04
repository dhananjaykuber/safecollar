'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';

/**
 * Switches between light and dark.
 * Both icons are rendered and CSS shows the right one, so the server and
 * browser HTML match even though the theme is only known in the browser.
 */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Button
      variant='ghost'
      size='icon'
      aria-label='Toggle dark mode'
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
    >
      <Sun className='dark:hidden' />
      <Moon className='hidden dark:block' />
    </Button>
  );
}
