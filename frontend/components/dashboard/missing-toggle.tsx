'use client';

import { useState, useTransition } from 'react';
import { markSafe } from '@/app/dashboard/pets/actions';
import { ReportMissingForm } from '@/components/dashboard/report-missing-form';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import type { Pet } from '@/lib/types';

/**
 * Switch to report a pet missing, or mark it safe at home again.
 * On: asks for the missing details first. Off: asks for confirmation first.
 * The switch shows the saved status, so cancelling leaves it unchanged.
 */
export function MissingToggle({ pet }: { pet: Pet }) {
  const isMissing = pet.petStatus === 'missing';
  const [reportOpen, setReportOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  const handleSafe = () => {
    startTransition(async () => {
      const result = await markSafe(pet.databaseId);

      setError(result.message);
      if (!result.message) {
        setConfirmOpen(false);
      }
    });
  };

  return (
    <>
      <Label className='cursor-pointer gap-2 text-sm'>
        <Switch
          checked={isMissing}
          disabled={pending}
          onCheckedChange={(checked) =>
            checked ? setReportOpen(true) : setConfirmOpen(true)
          }
        />
        Missing
      </Label>

      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Report {pet.title} as missing</DialogTitle>
            <DialogDescription>
              {pet.title} will be listed on Lost &amp; Found, with your contact
              details.
            </DialogDescription>
          </DialogHeader>
          {/* Mounted only while open, so it starts fresh each time. */}
          {reportOpen && (
            <ReportMissingForm
              petId={pet.databaseId}
              onDone={() => setReportOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Is {pet.title} home safe?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the missing report: when and where {pet.title} was
              last seen, and the reward.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {error && <p className='text-sm text-destructive'>{error}</p>}
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleSafe} disabled={pending}>
              {pending ? 'Saving…' : 'Yes, mark as safe'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
