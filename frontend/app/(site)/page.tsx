import { Hero } from '@/components/home/hero';
import { HowItWorks } from '@/components/home/how-it-works';
import { PetStats } from '@/components/home/pet-stats';
import { RecentMissing } from '@/components/home/recent-missing';
import { RegisterCta } from '@/components/home/register-cta';

export default function Home() {
  return (
    <main className='mx-auto flex w-full max-w-6xl flex-col gap-20 px-6 py-8 pb-20'>
      <Hero />
      <RecentMissing />
      <HowItWorks />
      <PetStats />
      <RegisterCta />
    </main>
  );
}
