import type { Metadata } from 'next';
import { AddPetForm } from '@/components/dashboard/add-pet-form';
import { getPetTerms } from '@/lib/pets';

export const metadata: Metadata = {
  title: 'Add pet | SafeCollar',
};

export default async function AddPetPage() {
  const { species, breeds } = await getPetTerms();

  return (
    <div className='flex max-w-2xl flex-col gap-6 p-6'>
      <div className='flex flex-col gap-1'>
        <h1 className='text-3xl font-semibold'>Add pet</h1>
        <p className='text-muted-foreground'>
          Save your pet&apos;s details now, so you can report them quickly if
          they go missing.
        </p>
      </div>

      <AddPetForm species={species} breeds={breeds} />
    </div>
  );
}
