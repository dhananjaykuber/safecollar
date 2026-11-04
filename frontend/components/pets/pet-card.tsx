import Image from 'next/image';
import Link from 'next/link';
import { Clock, MapPin, PawPrint, Wallet } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDate } from '@/lib/helpers';
import { statusBadge } from '@/lib/pet-status';
import type { Pet } from '@/lib/types';

export function PetCard({ pet }: { pet: Pet }) {
  const isMissing = pet.petStatus === 'missing';
  const isFound = pet.petStatus === 'found';
  const badge = statusBadge(pet.petStatus);
  const image = pet.featuredImage?.node;
  const species = pet.allSpecies.nodes[0]?.name;
  const breed = pet.breeds.nodes[0]?.name;
  const { lastSeenLocation, missingSince, reward } = pet.petDetails;

  return (
    <Link href={`/pets/${pet.slug}`} className='group'>
      <Card className='h-full overflow-hidden pt-0 transition-shadow group-hover:shadow-md'>
        <div className='relative aspect-4/3 bg-muted'>
          {image ? (
            <Image
              src={image.sourceUrl}
              alt={image.altText || pet.title}
              fill
              sizes='(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw'
              className='object-cover'
            />
          ) : (
            <div className='flex h-full items-center justify-center text-muted-foreground'>
              <PawPrint className='size-12' />
            </div>
          )}
        </div>

        <CardHeader>
          <div className='flex items-center justify-between gap-2'>
            <CardTitle className='text-lg'>{pet.title}</CardTitle>
            {badge && <Badge variant={badge.variant}>{badge.label}</Badge>}
          </div>
          {(species || breed) && (
            <p className='text-sm text-muted-foreground'>
              {[species, breed].filter(Boolean).join(' · ')}
            </p>
          )}
        </CardHeader>

        {/* Missing: last seen. Found strays: where and when they were found. */}
        {(isMissing || isFound) && (
          <CardContent className='flex flex-col gap-2 text-sm'>
            {lastSeenLocation && (
              <p className='flex items-center gap-2'>
                <MapPin className='size-4 shrink-0 text-muted-foreground' />
                {lastSeenLocation}
              </p>
            )}
            {missingSince && (
              <p className='flex items-center gap-2'>
                <Clock className='size-4 shrink-0 text-muted-foreground' />
                {isFound ? 'Found on' : 'Missing since'}{' '}
                {formatDate(missingSince)}
              </p>
            )}
            {isMissing && reward && (
              <p className='flex items-center gap-2 font-medium'>
                <Wallet className='size-4 shrink-0 text-muted-foreground' />
                Reward {reward}
              </p>
            )}
          </CardContent>
        )}
      </Card>
    </Link>
  );
}
