import { BellRing, ClipboardList, HeartHandshake } from 'lucide-react';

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
    <section className='flex flex-col gap-6'>
      <h2 className='text-2xl font-semibold'>How it works</h2>
      <ol className='grid gap-6 sm:grid-cols-3'>
        {STEPS.map(({ icon: Icon, title, text }, i) => (
          <li key={title} className='flex flex-col gap-3 rounded-xl border p-6'>
            <div className='flex items-center gap-3'>
              <div className='flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary'>
                <Icon className='size-5' />
              </div>
              <span className='text-sm text-muted-foreground'>
                Step {i + 1}
              </span>
            </div>
            <h3 className='font-semibold'>{title}</h3>
            <p className='text-sm text-muted-foreground'>{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
