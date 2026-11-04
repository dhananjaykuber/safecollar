import { getPetCounts } from '@/lib/pets';

/** Counts of missing, found and registered pets. */
export async function PetStats() {
  const counts = await getPetCounts();

  const stats = [
    { label: 'Pets missing', value: counts.missing },
    { label: 'Pets found', value: counts.found },
    { label: 'Pets registered', value: counts.all },
  ];

  return (
    <section className='grid gap-4 rounded-xl bg-muted/50 p-6 sm:grid-cols-3'>
      {stats.map(({ label, value }) => (
        <div key={label} className='flex flex-col items-center gap-1'>
          <span className='text-3xl font-semibold tabular-nums'>{value}</span>
          <span className='text-sm text-muted-foreground'>{label}</span>
        </div>
      ))}
    </section>
  );
}
