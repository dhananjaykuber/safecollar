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
};

/** A file input for one image, with a preview of the chosen file. */
export function ImageInput({ field }: ImageInputProps) {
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

  return (
    <div className='flex flex-col gap-3'>
      {value && preview && (
        // eslint-disable-next-line @next/next/no-img-element -- local blob preview, not optimisable
        <img
          src={preview}
          alt='Selected photo'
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
