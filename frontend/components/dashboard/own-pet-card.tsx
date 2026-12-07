import Image from 'next/image';
import Link from 'next/link';
import { PawPrint, Pencil } from 'lucide-react';
import { DeletePetButton } from '@/components/dashboard/delete-pet-button';
import { MissingToggle } from '@/components/dashboard/missing-toggle';
import { PetQrDialog } from '@/components/dashboard/pet-qr-dialog';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import type { OwnPet } from '@/lib/types';

/**
 * A compact pet card on the dashboard: photo, name, species and breed, with
 * the owner's actions in the footer. Only the photo and name are links, so
 * the buttons can sit inside the card.
 */
export function OwnPetCard({ pet }: { pet: OwnPet }) {
  const image = pet.featuredImage?.node;
  const species = pet.allSpecies.nodes[0]?.name;
  const breed = pet.breeds.nodes[0]?.name;
  const href = `/pets/${pet.slug}`;
  // A stray this user reported finding, not their own pet.
  const isFoundReport = pet.petStatus === 'found';

  return (
    <Card className='overflow-hidden pt-0'>
      <Link href={href} className='relative block aspect-4/3 bg-muted'>
        {image ? (
          <Image
            src={image.sourceUrl}
            alt={image.altText || pet.title}
            fill
            sizes='(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw'
            className='object-cover'
          />
        ) : (
          <span className='flex h-full items-center justify-center text-muted-foreground'>
            <PawPrint className='size-12' />
          </span>
        )}
      </Link>

      <CardHeader>
        <div className='flex items-center justify-between gap-2'>
          <CardTitle className='text-lg'>
            <Link href={href} className='hover:underline'>
              {pet.title}
            </Link>
          </CardTitle>
          {isFoundReport && <Badge variant='secondary'>Found</Badge>}
        </div>
        {(species || breed) && (
          <p className='text-sm text-muted-foreground'>
            {[species, breed].filter(Boolean).join(' · ')}
          </p>
        )}
      </CardHeader>

      {isFoundReport ? (
        // Owners get the full actions; a finder can only remove the report
        // once the pet is back with its owner.
        <CardFooter className='mt-auto justify-between gap-2'>
          <span className='text-sm text-muted-foreground'>
            You reported finding this pet
          </span>
          <DeletePetButton pet={pet} />
        </CardFooter>
      ) : (
        <CardFooter className='mt-auto justify-between gap-2'>
          <div className='flex gap-2'>
            <Link
              href={`/dashboard/pets/${pet.databaseId}/edit`}
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              <Pencil />
              Edit
            </Link>
            <PetQrDialog pet={pet} />
            <DeletePetButton pet={pet} />
          </div>
          <MissingToggle pet={pet} />
        </CardFooter>
      )}
    </Card>
  );
}
