import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { trapFocus } from './accessibility.js';

function subscribeToStore(store, key, onChange) {
  if (!store || typeof store.get !== 'function' || typeof store.subscribe !== 'function') {
    throw new TypeError('A web-ux store is required.');
  }
  return store.subscribe(key, onChange);
}

function getStoreSnapshot(store, key) {
  if (!store || typeof store.get !== 'function' || typeof store.subscribe !== 'function') {
    throw new TypeError('A web-ux store is required.');
  }
  return store.get(key);
}

export function useStore(store, key) {
  const subscribe = useCallback(
    onChange => subscribeToStore(store, key, onChange),
    [store, key],
  );
  const getSnapshot = useCallback(
    () => getStoreSnapshot(store, key),
    [store, key],
  );

  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

function isOnline() {
  return typeof navigator === 'undefined' || navigator.onLine !== false;
}

function subscribeToConnectivity(onChange) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);
  return () => {
    window.removeEventListener('online', onChange);
    window.removeEventListener('offline', onChange);
  };
}

export function useOnlineStatus() {
  return useSyncExternalStore(subscribeToConnectivity, isOnline, isOnline);
}

export function useDialog({ label, labelledBy, describedBy } = {}) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef(null);
  const id = `webux-dialog-${useId().replace(/:/g, '')}`;
  const show = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);
  const onKeyDown = useCallback(event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    }
  }, [close]);

  useEffect(() => {
    if (!open || !dialogRef.current || typeof document === 'undefined') return undefined;
    const focusTrap = trapFocus(dialogRef.current);
    return () => focusTrap.restore();
  }, [open]);

  if ((!label || !label.trim()) && (!labelledBy || !labelledBy.trim())) {
    throw new TypeError('A dialog label or labelledBy id is required.');
  }

  return {
    open,
    show,
    close,
    triggerProps: {
      type: 'button',
      onClick: show,
      'aria-haspopup': 'dialog',
      'aria-controls': id,
      'aria-expanded': open,
    },
    dialogProps: {
      ref: dialogRef,
      id,
      role: 'dialog',
      'aria-modal': true,
      'aria-label': label,
      'aria-labelledby': labelledBy,
      'aria-describedby': describedBy,
      tabIndex: -1,
      onKeyDown,
    },
  };
}

function normalizeFormErrors(errors) {
  if (errors == null) return {};
  if (typeof errors !== 'object' || Array.isArray(errors)) {
    throw new TypeError('Form validation must return an object of field errors.');
  }
  return Object.fromEntries(
    Object.entries(errors)
      .filter(([, message]) => message !== null && message !== undefined && message !== '')
      .map(([field, message]) => [field, String(message)]),
  );
}

function sameFormValues(first, second) {
  const firstKeys = Object.keys(first);
  const secondKeys = Object.keys(second);
  return firstKeys.length === secondKeys.length
    && firstKeys.every(key => Object.prototype.hasOwnProperty.call(second, key)
      && Object.is(first[key], second[key]));
}

export function useForm({ initialValues = {}, validate, onSubmit } = {}) {
  const initialValuesRef = useRef({ ...initialValues });
  const [values, setValues] = useState(() => ({ ...initialValues }));
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState(null);
  const [submitError, setSubmitError] = useState(null);
  const validationRun = useRef(0);
  const submitting = useRef(false);

  const setFieldValue = useCallback((field, value) => {
    validationRun.current += 1;
    setValidationError(null);
    setSubmitError(null);
    setValues(current => Object.is(current[field], value)
      ? current
      : { ...current, [field]: value });
  }, []);

  const setFieldTouched = useCallback((field, value = true) => {
    setTouched(current => current[field] === value
      ? current
      : { ...current, [field]: value });
  }, []);

  const runValidation = useCallback(async valuesToValidate => {
    const run = ++validationRun.current;
    if (typeof validate !== 'function') {
      setErrors({});
      setValidationError(null);
      return { current: true, errors: {} };
    }

    try {
      const nextErrors = normalizeFormErrors(await validate(valuesToValidate));
      if (run !== validationRun.current) return { current: false, errors: nextErrors };
      setErrors(nextErrors);
      setValidationError(null);
      return { current: true, errors: nextErrors };
    } catch (error) {
      if (run === validationRun.current) {
        setErrors({});
        setValidationError(error);
      }
      return { current: false, errors: {} };
    }
  }, [validate]);

  const handleChange = useCallback(field => event => {
    const target = event?.target;
    const value = target?.type === 'checkbox' ? Boolean(target.checked) : target?.value;
    setFieldValue(field, value);
  }, [setFieldValue]);

  const handleBlur = useCallback(field => async () => {
    setFieldTouched(field);
    await runValidation(values);
  }, [runValidation, setFieldTouched, values]);

  const validateForm = useCallback(async () => {
    const result = await runValidation(values);
    return result.current && Object.keys(result.errors).length === 0;
  }, [runValidation, values]);

  const handleSubmit = useCallback(async event => {
    event?.preventDefault();
    if (submitting.current) return false;

    submitting.current = true;
    setIsSubmitting(true);
    setSubmitError(null);
    setTouched(Object.fromEntries(Object.keys(values).map(field => [field, true])));

    try {
      const result = await runValidation(values);
      if (!result.current || Object.keys(result.errors).length > 0) return false;
      if (typeof onSubmit === 'function') {
        try {
          await onSubmit(values);
        } catch (error) {
          setSubmitError(error);
          return false;
        }
      }
      return true;
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }
  }, [onSubmit, runValidation, values]);

  return {
    values,
    errors,
    touched,
    dirty: !sameFormValues(values, initialValuesRef.current),
    isSubmitting,
    validationError,
    submitError,
    setFieldValue,
    setFieldTouched,
    handleChange,
    handleBlur,
    validate: validateForm,
    handleSubmit,
  };
}
