import type { Metadata } from 'next';
import { ReportFoundForm } from '@/components/dashboard/report-found-form';
import { getPetTerms } from '@/lib/pets';

export const metadata: Metadata = {
  title: 'Report a found pet | SafeCollar',
};

export default async function ReportFoundPage() {
  const { species, breeds } = await getPetTerms();

  return (
    <div className='flex max-w-2xl flex-col gap-6 p-6'>
      <div className='flex flex-col gap-1'>
        <h1 className='text-3xl font-semibold'>Report a found pet</h1>
        <p className='text-muted-foreground'>
          Found a pet wandering? Add a photo and where you found them.
          They&apos;ll be listed on Lost &amp; Found so the owner can call you.
        </p>
      </div>

      <ReportFoundForm species={species} breeds={breeds} />
    </div>
  );
}
