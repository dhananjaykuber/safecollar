import Link from 'next/link';
import { Pencil } from 'lucide-react';
import { MissingToggle } from '@/components/dashboard/missing-toggle';
import { PetCard } from '@/components/pets/pet-card';
import { buttonVariants } from '@/components/ui/button';
import type { Pet } from '@/lib/types';

/**
 * A pet card on the dashboard with actions for its owner.
 * The actions sit below the card, because the card itself is a link.
 */
export function OwnPetCard({ pet }: { pet: Pet }) {
  return (
    <div className='flex flex-col gap-2'>
      <PetCard pet={pet} />

      <div className='flex items-center justify-between gap-2'>
        <Link
          href={`/dashboard/pets/${pet.databaseId}/edit`}
          className={buttonVariants({ variant: 'outline', size: 'sm' })}
        >
          <Pencil />
          Edit
        </Link>
        <MissingToggle pet={pet} />
      </div>
    </div>
  );
}
