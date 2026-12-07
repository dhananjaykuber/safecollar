import { HeartHandshake } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { PetContacts } from '@/components/pets/pet-contacts';
import { PetMissingInfo } from '@/components/pets/pet-missing-info';
import { PetPhoto } from '@/components/pets/pet-photo';
import { statusBadge } from '@/lib/pet-status';
import type { Pet } from '@/lib/types';

type PetDetailsProps = {
  pet: Pet;
  /**
   * Opened from the pet's QR code (app/(site)/t/[token]): a safe pet's
   * contacts show too, unless the owner turned that off.
   */
  scanned?: boolean;
};

/** Full pet profile: photo on the left, details on the right. */
export function PetDetails({ pet, scanned = false }: PetDetailsProps) {
  const isMissing = pet.petStatus === 'missing';
  const isFound = pet.petStatus === 'found';
  const badge = statusBadge(pet.petStatus);
  // Contacts show for missing pets, found strays (the finder's contact), or
  // for someone who scanned a safe pet's QR code, if the owner allows it.
  const showContacts =
    isMissing ||
    isFound ||
    (scanned && pet.petDetails.showContactsOnScan !== false);
  const species = pet.allSpecies.nodes[0]?.name;
  const breed = pet.breeds.nodes[0]?.name;
  const { distinctiveMarks, medicalNotes } = pet.petDetails;

  return (
    <div className='grid gap-8 md:grid-cols-2'>
      <PetPhoto pet={pet} />

      <div className='flex flex-col gap-6'>
        <div className='flex flex-col gap-1'>
          <div className='flex items-center justify-between gap-2'>
            <h1 className='text-3xl font-semibold'>{pet.title}</h1>
            {badge && <Badge variant={badge.variant}>{badge.label}</Badge>}
          </div>
          {(species || breed) && (
            <p className='text-muted-foreground'>
              {[species, breed].filter(Boolean).join(' · ')}
            </p>
          )}
        </div>

        {(isMissing || isFound) && (
          <PetMissingInfo details={pet.petDetails} found={isFound} />
        )}

        {distinctiveMarks && (
          <Detail title='Distinctive marks'>{distinctiveMarks}</Detail>
        )}

        {/* Private details are only shown while the pet is missing. */}
        {isMissing && medicalNotes && (
          <Detail title='Medical notes'>{medicalNotes}</Detail>
        )}

        {showContacts && (
          <div className='flex flex-col gap-4 rounded-xl border bg-accent/50 p-4'>
            <div className='flex gap-3'>
              <HeartHandshake className='mt-0.5 size-5 shrink-0 text-primary-strong' />
              {isFound ? (
                <div className='flex flex-col gap-1'>
                  <p className='font-medium'>Is this your pet?</p>
                  <p className='text-sm text-muted-foreground'>
                    Someone found this pet and is looking after it. If it&apos;s
                    yours, call the finder to arrange picking it up.
                  </p>
                </div>
              ) : isMissing ? (
                <div className='flex flex-col gap-1'>
                  <p className='font-medium'>Help {pet.title} get home</p>
                  <p className='text-sm text-muted-foreground'>
                    {pet.title}&apos;s family is looking for them. If you have
                    seen {pet.title}, or think you might have, please call the
                    owner. Even a quick sighting can help bring them home.
                  </p>
                </div>
              ) : (
                <div className='flex flex-col gap-1'>
                  <p className='font-medium'>Found {pet.title}?</p>
                  <p className='text-sm text-muted-foreground'>
                    Thank you for scanning {pet.title}&apos;s tag. Please call
                    the owner so they can come and pick {pet.title} up.
                  </p>
                </div>
              )}
            </div>
            <PetContacts
              details={pet.petDetails}
              callLabel={isFound ? 'Call finder' : 'Call owner'}
            />
          </div>
        )}
      </div>
    </div>
  );
}

/** Placeholder shown while the pet details load. */
export function PetDetailsSkeleton() {
  return (
    <div className='grid gap-8 md:grid-cols-2'>
      <Skeleton className='aspect-square rounded-xl' />
      <div className='flex flex-col gap-3'>
        <Skeleton className='h-9 w-1/2' />
        <Skeleton className='h-5 w-1/3' />
        <Skeleton className='h-24 w-full' />
      </div>
    </div>
  );
}

function Detail({ title, children }: { title: string; children: string }) {
  return (
    <div className='flex flex-col gap-1'>
      <h2 className='font-medium'>{title}</h2>
      <p className='whitespace-pre-line text-sm text-muted-foreground'>
        {children}
      </p>
    </div>
  );
}
