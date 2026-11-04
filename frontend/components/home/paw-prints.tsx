import { PawPrint } from 'lucide-react';
import { cn } from '@/lib/utils';

// Position, size and tilt of each print, as Tailwind classes.
const PRINTS = [
  'top-[8%] left-[6%] size-8 -rotate-12',
  'top-[22%] left-[18%] size-5 rotate-12',
  'top-[60%] left-[4%] size-6 rotate-45',
  'top-[78%] left-[22%] size-9 -rotate-6',
  'top-[12%] right-[10%] size-6 rotate-[30deg]',
  'top-[45%] right-[4%] size-9 -rotate-12',
  'top-[80%] right-[16%] size-5 rotate-12',
];

/** Faint paw prints scattered behind a section. Purely decorative. */
export function PawPrints({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-0 overflow-hidden',
        className,
      )}
    >
      {PRINTS.map((position) => (
        <PawPrint key={position} className={cn('absolute', position)} />
      ))}
    </div>
  );
}
