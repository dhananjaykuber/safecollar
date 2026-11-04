'use client';

import type { HTMLInputTypeAttribute, ReactNode } from 'react';
import {
  Controller,
  type Control,
  type ControllerRenderProps,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/form/password-input';

type FieldProps<
  T extends FieldValues,
  N extends FieldPath<T>,
> = ControllerRenderProps<T, N> & {
  id: string;
  'aria-invalid': boolean;
  'aria-required'?: boolean;
};

type FormFieldProps<T extends FieldValues, N extends FieldPath<T>> = {
  control: Control<T>;
  name: N;
  label: string;
  /** Input type used when no `children` are given. */
  type?: HTMLInputTypeAttribute;
  /** Error returned by the Server Action for this field. */
  serverError?: string;
  /** Marks the label with a red asterisk. Validation still comes from the schema. */
  required?: boolean;
  /** Renders a custom control (Select, Textarea…); defaults to an Input. */
  children?: (field: FieldProps<T, N>) => ReactNode;
};

/**
 * A labelled form field connected to React Hook Form.
 * Shows the client-side error, or the server error if there is none.
 */
export function FormField<T extends FieldValues, N extends FieldPath<T>>({
  control,
  name,
  label,
  type = 'text',
  serverError,
  required = false,
  children,
}: FormFieldProps<T, N>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const invalid = fieldState.invalid || !!serverError;
        const error =
          fieldState.error ??
          (serverError ? { message: serverError } : undefined);
        const props = {
          ...field,
          id: name,
          'aria-invalid': invalid,
          'aria-required': required || undefined,
        };

        return (
          <Field data-invalid={invalid}>
            <FieldLabel htmlFor={name}>
              {label}
              {/* Screen readers get aria-required instead of the star. */}
              {required && (
                <span aria-hidden className='text-destructive'>
                  *
                </span>
              )}
            </FieldLabel>
            {children ? (
              children(props)
            ) : type === 'password' ? (
              <PasswordInput {...props} />
            ) : (
              <Input type={type} {...props} />
            )}
            <FieldError errors={[error]} />
          </Field>
        );
      }}
    />
  );
}
