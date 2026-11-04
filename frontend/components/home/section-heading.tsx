import type { LucideIcon } from 'lucide-react';

type SectionHeadingProps = {
  icon: LucideIcon;
  /** Small pill label above the title. */
  label: string;
  title: string;
  description?: string;
};

/** Pill label, title and optional description used by homepage sections. */
export function SectionHeading({
  icon: Icon,
  label,
  title,
  description,
}: SectionHeadingProps) {
  return (
    <div className='flex flex-col gap-2'>
      <span className='inline-flex w-fit items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold tracking-wide text-accent-foreground uppercase'>
        <Icon className='size-3.5' />
        {label}
      </span>
      <h2 className='text-3xl font-bold tracking-tight'>{title}</h2>
      {description && <p className='text-muted-foreground'>{description}</p>}
    </div>
  );
}
