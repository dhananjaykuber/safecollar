'use client';

import { useRef } from 'react';
import { Download, QrCode } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { SITE_URL } from '@/lib/constants';
import type { OwnPet } from '@/lib/types';

/**
 * Button that opens the pet's QR code, ready to download for a collar tag.
 * The QR links to /t/{token}, the pet's secret scan page (see app/(site)/t).
 */
export function PetQrDialog({ pet }: { pet: OwnPet }) {
  // Pets get a token when saved; one added before tokens existed has none yet.
  if (!pet.qrToken) {
    return null;
  }

  return (
    <Dialog>
      <DialogTrigger render={<Button variant='outline' size='sm' />}>
        <QrCode />
        QR
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{pet.title}&apos;s QR code</DialogTitle>
          <DialogDescription>
            Put it on {pet.title}&apos;s collar tag. Anyone who scans it sees{' '}
            {pet.title}&apos;s page and can call you.
          </DialogDescription>
        </DialogHeader>
        {/* Rendered only while open, in the browser, so window is available. */}
        <PetQrCode token={pet.qrToken} petName={pet.title} />
      </DialogContent>
    </Dialog>
  );
}

function PetQrCode({ token, petName }: { token: string; petName: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // The public site address from the env; falls back to the current address
  // if it isn't set.
  const url = `${SITE_URL ?? window.location.origin}/t/${token}`;

  const download = () => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = `${petName}-qr.png`;
    link.click();
  };

  return (
    <>
      <div className='flex flex-col items-center gap-3'>
        {/* Always black on white: scanners struggle with inverted codes. */}
        <div className='rounded-lg bg-white p-3'>
          <QRCodeCanvas
            ref={canvasRef}
            value={url}
            size={512}
            marginSize={2}
            level='M'
            // `size` is the image resolution (sharp downloads); this style is
            // the size on screen, which the library would otherwise set to 512px.
            style={{ width: 224, height: 224, maxWidth: '100%' }}
          />
        </div>
        <p className='text-xs break-all text-muted-foreground'>{url}</p>
      </div>

      <DialogFooter>
        <Button onClick={download}>
          <Download />
          Download PNG
        </Button>
      </DialogFooter>
    </>
  );
}
