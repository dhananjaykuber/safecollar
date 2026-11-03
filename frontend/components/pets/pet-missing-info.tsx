import { Clock, MapPin, Wallet } from 'lucide-react';
import { formatDate } from '@/lib/helpers';
import type { Pet } from '@/lib/types';

/** Highlighted box with when and where a missing pet was last seen. */
export function PetMissingInfo({ details }: { details: Pet['petDetails'] }) {
  const { missingSince, lastSeenLocation, reward } = details;

  if (!missingSince && !lastSeenLocation && !reward) {
    return null;
  }

  return (
    <div className='flex flex-col gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm'>
      {missingSince && (
        <p className='flex items-center gap-2'>
          <Clock className='size-4 shrink-0 text-muted-foreground' />
          Missing since {formatDate(missingSince)}
        </p>
      )}
      {lastSeenLocation && (
        <p className='flex items-center gap-2'>
          <MapPin className='size-4 shrink-0 text-muted-foreground' />
          Last seen at {lastSeenLocation}
        </p>
      )}
      {reward && (
        <p className='flex items-center gap-2 font-medium'>
          <Wallet className='size-4 shrink-0 text-muted-foreground' />
          Reward {reward}
        </p>
      )}
    </div>
  );
}
