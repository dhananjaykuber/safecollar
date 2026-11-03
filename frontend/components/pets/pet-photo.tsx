import Image from 'next/image';
import { PawPrint } from 'lucide-react';
import type { Pet } from '@/lib/types';

/** The pet's photo in a square frame, or a paw icon when there's none. */
export function PetPhoto({ pet }: { pet: Pet }) {
  const image = pet.featuredImage?.node;

  return (
    <div className='relative aspect-square overflow-hidden rounded-xl bg-muted'>
      {image ? (
        <Image
          src={image.sourceUrl}
          alt={image.altText || pet.title}
          fill
          priority
          sizes='(min-width: 768px) 50vw, 100vw'
          className='object-cover'
        />
      ) : (
        <div className='flex h-full items-center justify-center text-muted-foreground'>
          <PawPrint className='size-16' />
        </div>
      )}
    </div>
  );
}
