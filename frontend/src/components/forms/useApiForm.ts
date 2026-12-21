import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { ApiError, type FieldErrors } from '../../api/client';
import { useErrorFocus } from './useErrorFocus';

export function useApiForm<T extends Record<string, string>>(initial: T) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);
  const submitting = useRef(false);
  const focusError = useErrorFocus(pending);

  function field(name: keyof T & string, helperText?: string) {
    return {
      id: name,
      name,
      value: values[name],
      disabled: pending,
      onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const value = event.target.value;
        setValues((previous) => ({ ...previous, [name]: value }));
        setErrors((previous) => ({ ...previous, [name]: '' }));
        setMessage('');
      },
      error: Boolean(errors[name]),
      helperText: errors[name] || helperText,
    };
  }

  async function submit(
    event: FormEvent<HTMLFormElement>,
    validate: (values: T) => FieldErrors,
    save: (values: T) => Promise<void>,
  ) {
    event.preventDefault();
    if (submitting.current) return;
    const form = event.currentTarget;

    const invalid = validate(values);
    setErrors(invalid);
    setMessage('');
    if (Object.keys(invalid).length > 0) {
      setMessage('Please check the highlighted fields.');
      focusError(form);
      return;
    }

    submitting.current = true;
    setPending(true);
    try {
      await save(values);
    } catch (error) {
      focusError(form);
      if (error instanceof ApiError) {
        setErrors(error.fields);
        setMessage(error.message);
      } else {
        setMessage('The service is temporarily unavailable. Please try again.');
      }
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  return { values, setValues, field, submit, message, pending };
}
