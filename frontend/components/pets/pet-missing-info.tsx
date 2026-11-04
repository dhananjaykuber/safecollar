import { Clock, MapPin, Wallet } from 'lucide-react';
import { formatDate } from '@/lib/helpers';
import type { Pet } from '@/lib/types';

type PetMissingInfoProps = {
  details: Pet['petDetails'];
  /** A found stray uses the same fields for when and where it was found. */
  found?: boolean;
};

/** Highlighted box with when and where a pet went missing, or was found. */
export function PetMissingInfo({
  details,
  found = false,
}: PetMissingInfoProps) {
  const { missingSince, lastSeenLocation } = details;
  // A reward only applies to missing pets.
  const reward = found ? null : details.reward;

  if (!missingSince && !lastSeenLocation && !reward) {
    return null;
  }

  return (
    <div
      className={
        found
          ? 'flex flex-col gap-2 rounded-xl border bg-accent/50 p-4 text-sm'
          : 'flex flex-col gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm'
      }
    >
      {missingSince && (
        <p className='flex items-center gap-2'>
          <Clock className='size-4 shrink-0 text-muted-foreground' />
          {found ? 'Found on' : 'Missing since'} {formatDate(missingSince)}
        </p>
      )}
      {lastSeenLocation && (
        <p className='flex items-center gap-2'>
          <MapPin className='size-4 shrink-0 text-muted-foreground' />
          {found ? 'Found at' : 'Last seen at'} {lastSeenLocation}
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
