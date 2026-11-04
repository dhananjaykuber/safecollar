'use client';

import { useEffect, useState, type Ref } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
  /** URL of the current image, shown until it's removed. */
  currentImage?: string;
  /** Called when the current image is removed. */
  onRemoveCurrent?: () => void;
};

/**
 * A file input for one image. While there's an image (a picked file, or the
 * current one), only the image shows, with a button to remove it; the file
 * input appears once there's none.
 */
export function ImageInput({
  field,
  currentImage,
  onRemoveCurrent,
}: ImageInputProps) {
  const { value, onChange, ...props } = field;
  const [preview, setPreview] = useState<string>();
  const [currentRemoved, setCurrentRemoved] = useState(false);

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

  const removeCurrent = () => {
    setCurrentRemoved(true);
    onRemoveCurrent?.();
  };

  if (value && preview) {
    return (
      <ImagePreview
        src={preview}
        alt='Selected photo'
        onRemove={() => handleChange(undefined)}
      />
    );
  }

  if (currentImage && !currentRemoved) {
    return (
      <ImagePreview
        src={currentImage}
        alt='Current photo'
        onRemove={removeCurrent}
      />
    );
  }

  return (
    <Input
      {...props}
      type='file'
      accept={PHOTO_TYPES.join(',')}
      onChange={(event) => handleChange(event.target.files?.[0])}
    />
  );
}

type ImagePreviewProps = {
  src: string;
  alt: string;
  onRemove: () => void;
};

/** The image with a small remove button on its corner. */
function ImagePreview({ src, alt, onRemove }: ImagePreviewProps) {
  return (
    <div className='relative w-32! self-start'>
      {/* w-32! beats Field's *:w-full, which would stretch this to the form's width. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- small preview, not worth optimising */}
      <img
        src={src}
        alt={alt}
        className='aspect-square w-32 rounded-lg border object-cover'
      />
      <Button
        type='button'
        size='icon-xs'
        aria-label='Remove photo'
        // Small white circle with a red ×, so it stands out on any photo.
        className='absolute top-1 right-1 size-5 rounded-full bg-white text-destructive shadow hover:bg-white/90 [&_svg]:size-3'
        onClick={onRemove}
      >
        <X />
      </Button>
    </div>
  );
}
