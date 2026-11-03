import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Dashboard | SafeCollar',
};

export default function DashboardPage() {
  return (
    <div className='flex flex-col gap-6 p-6'>
      <h1 className='text-3xl font-semibold'>All pets</h1>

      <div className='flex min-h-64 items-center justify-center rounded-xl border border-dashed text-muted-foreground'>
        Your pets will show up here.
      </div>
    </div>
  );
}
