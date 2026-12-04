export interface WebUxStore<T extends Record<string, unknown>> {
  get<K extends keyof T>(key: K): T[K];
  subscribe<K extends keyof T>(
    key: K,
    callback: (value: T[K], previous: T[K] | undefined) => void,
  ): () => void;
}

export function useStore<T extends Record<string, unknown>, K extends keyof T>(
  store: WebUxStore<T>,
  key: K,
): T[K];

export function useOnlineStatus(): boolean;

export type DialogOptions = (
  | { label: string; labelledBy?: string }
  | { label?: undefined; labelledBy: string }
) & { describedBy?: string };

export interface DialogBindings {
  open: boolean;
  show(): void;
  close(): void;
  triggerProps: {
    type: 'button';
    onClick(): void;
    'aria-haspopup': 'dialog';
    'aria-controls': string;
    'aria-expanded': boolean;
  };
  dialogProps: {
    ref: { readonly current: HTMLElement | null };
    id: string;
    role: 'dialog';
    'aria-modal': true;
    'aria-label': string | undefined;
    'aria-labelledby': string | undefined;
    'aria-describedby': string | undefined;
    tabIndex: -1;
    onKeyDown(event: Pick<KeyboardEvent, 'key' | 'preventDefault'>): void;
  };
}

export function useDialog(options?: DialogOptions): DialogBindings;

export type FormErrors<T> = Partial<Record<keyof T, string>>;

export interface FormOptions<T extends Record<string, unknown>> {
  initialValues: T;
  validate?: (values: Readonly<T>) => FormErrors<T> | void | Promise<FormErrors<T> | void>;
  onSubmit?: (values: T) => void | Promise<void>;
}

export interface FormBindings<T extends Record<string, unknown>> {
  values: T;
  errors: FormErrors<T>;
  touched: Partial<Record<keyof T, boolean>>;
  dirty: boolean;
  isSubmitting: boolean;
  validationError: unknown;
  submitError: unknown;
  setFieldValue<K extends keyof T>(field: K, value: T[K]): void;
  setFieldTouched<K extends keyof T>(field: K, touched?: boolean): void;
  handleChange<K extends keyof T>(
    field: K,
  ): (event: { target?: { type?: string; value?: T[K]; checked?: boolean } }) => void;
  handleBlur<K extends keyof T>(field: K): () => Promise<void>;
  validate(): Promise<boolean>;
  handleSubmit(event?: { preventDefault(): void }): Promise<boolean>;
}

export function useForm<T extends Record<string, unknown>>(
  options: FormOptions<T>,
): FormBindings<T>;
