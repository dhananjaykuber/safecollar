import Link from 'next/link';
import { PawPrint } from 'lucide-react';
import { ADD_PET_HREF } from '@/lib/constants';

const LINK_GROUPS = [
  {
    title: 'Find pets',
    links: [
      { href: '/lost-and-found', label: 'Missing pets' },
      { href: '/lost-and-found?status=found', label: 'Found pets' },
    ],
  },
  {
    title: 'For owners',
    links: [
      { href: ADD_PET_HREF, label: 'Register your pet' },
      { href: '/dashboard', label: 'Dashboard' },
    ],
  },
  {
    title: 'Account',
    links: [
      { href: '/login', label: 'Log in' },
      { href: '/register', label: 'Create an account' },
    ],
  },
];

/** Site footer: logo and tagline, plus links grouped by purpose. */
export function SiteFooter() {
  return (
    // mt-auto keeps the footer at the bottom on short pages.
    <footer className='mt-auto border-t bg-muted/40'>
      <div className='mx-auto grid w-full max-w-6xl gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4'>
        <div className='flex flex-col gap-3'>
          <Link href='/' className='flex items-center gap-2 text-lg font-bold'>
            <span className='flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground'>
              <PawPrint className='size-5' />
            </span>
            SafeCollar
          </Link>
          <p className='text-sm text-muted-foreground'>
            Helping lost pets find their way home, one neighbour at a time.
          </p>
        </div>

        {LINK_GROUPS.map(({ title, links }) => (
          <nav key={title} className='flex flex-col gap-3'>
            <h2 className='text-sm font-semibold'>{title}</h2>
            <ul className='flex flex-col gap-2'>
              {links.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className='text-sm text-muted-foreground hover:text-foreground'
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className='border-t'>
        <p className='mx-auto w-full max-w-6xl px-6 py-4 text-center text-xs text-muted-foreground'>
          Made with 🧡 for pets and the people who love them.
        </p>
      </div>
    </footer>
  );
}
