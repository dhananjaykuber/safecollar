'use client';

import { useEffect, useState, type Ref } from 'react';
import { Input } from '@/components/ui/input';
import { PHOTO_TYPES } from '@/lib/validations/pet';

type ImageInputProps = {
  field: {
    id: string;
    name: string;
    value: File | undefined;
    onChange: (file: File | undefined) => void;
    onBlur: () => void;
    ref: Ref<HTMLInputElement>;
    'aria-invalid': boolean;
  };
  /** URL of the current image, shown until a new file is picked. */
  currentImage?: string;
};

/** A file input for one image, with a preview of the chosen or current image. */
export function ImageInput({ field, currentImage }: ImageInputProps) {
  const { value, onChange, ...props } = field;
  const [preview, setPreview] = useState<string>();

  // Object URLs hold the file in memory, so revoke the old one when it changes.
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleChange = (file: File | undefined) => {
    setPreview(file && URL.createObjectURL(file));
    onChange(file);
  };

  const shown = value && preview ? preview : currentImage;

  return (
    <div className='flex flex-col gap-3'>
      {shown && (
        // eslint-disable-next-line @next/next/no-img-element -- small preview, not worth optimising
        <img
          src={shown}
          alt={value ? 'Selected photo' : 'Current photo'}
          className='aspect-square w-32 rounded-lg border object-cover'
        />
      )}
      <Input
        {...props}
        type='file'
        accept={PHOTO_TYPES.join(',')}
        onChange={(event) => handleChange(event.target.files?.[0])}
      />
    </div>
  );
}
