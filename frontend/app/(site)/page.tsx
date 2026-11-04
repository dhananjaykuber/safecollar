import { getPets } from '@/lib/pets';

export default async function Home() {
  const { pets } = await getPets();

  return (
    <main className='flex flex-1 flex-col gap-4 p-6'>
      <h1 className='text-3xl font-semibold'>SafeCollar</h1>
      <pre className='overflow-auto rounded-md bg-muted p-4 text-sm'>
        {JSON.stringify(pets, null, 2)}
      </pre>
    </main>
  );
}
