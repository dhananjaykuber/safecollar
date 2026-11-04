import {
  BellRing,
  ClipboardList,
  HeartHandshake,
  Sparkles,
} from 'lucide-react';
import { SectionHeading } from '@/components/home/section-heading';

const STEPS = [
  {
    icon: ClipboardList,
    title: 'Register your pet',
    text: 'Add a photo, breed and your contact details while your pet is safe at home.',
  },
  {
    icon: BellRing,
    title: 'Report it missing',
    text: 'If they go missing, flip one switch and add where they were last seen.',
  },
  {
    icon: HeartHandshake,
    title: 'Neighbours help',
    text: 'Your pet shows up on Lost & Found, and anyone who spots them can call you.',
  },
];

/** Three steps explaining how SafeCollar works. */
export function HowItWorks() {
  return (
    <section className='flex flex-col gap-8'>
      <SectionHeading icon={Sparkles} label='Simple' title='How it works' />

      <ol className='relative grid gap-6 sm:grid-cols-3'>
        {/* Dashed line joining the steps on wide screens. */}
        <div
          aria-hidden
          className='absolute top-10 right-[16%] left-[16%] hidden border-t-2 border-dashed border-primary/30 sm:block'
        />

        {STEPS.map(({ icon: Icon, title, text }, i) => (
          <li
            key={title}
            className='relative flex flex-col items-center gap-3 rounded-3xl border bg-card p-6 text-center'
          >
            <div className='relative'>
              <div className='flex size-14 items-center justify-center rounded-full bg-accent text-primary-strong'>
                <Icon className='size-6' />
              </div>
              <span className='absolute -top-1 -right-1 flex size-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground'>
                {i + 1}
              </span>
            </div>
            <h3 className='text-lg font-semibold'>{title}</h3>
            <p className='text-sm text-muted-foreground'>{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
