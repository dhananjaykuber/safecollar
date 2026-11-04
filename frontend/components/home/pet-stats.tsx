import { House, PawPrint, Search } from 'lucide-react';
import { PawPrints } from '@/components/home/paw-prints';
import { getPetCounts } from '@/lib/pets';

/** Counts of missing, found and registered pets, on an orange band. */
export async function PetStats() {
  const counts = await getPetCounts();

  const stats = [
    { icon: Search, label: 'Pets missing', value: counts.missing },
    { icon: House, label: 'Strays found', value: counts.found },
    { icon: PawPrint, label: 'Pets registered', value: counts.all },
  ];

  return (
    <section className='relative isolate overflow-hidden rounded-3xl bg-primary px-6 py-10 text-primary-foreground'>
      <PawPrints className='-z-10 text-primary-foreground/10' />

      <div className='grid gap-8 sm:grid-cols-3'>
        {stats.map(({ icon: Icon, label, value }) => (
          <div key={label} className='flex flex-col items-center gap-2'>
            <Icon className='size-6 opacity-80' />
            <span className='text-4xl font-bold tabular-nums'>{value}</span>
            <span className='text-sm opacity-90'>{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
