// Labelled text field with an inline error, shared by the review and support forms.
type Props = {
  name: string;
  label: string;
  error?: string;
  hint?: string;
  multiline?: boolean;
  type?: string;
  maxLength: number;
  autoComplete?: string;
};

export default function Field({ name, label, error, hint, multiline, type = "text", maxLength, autoComplete }: Props) {
  const id = `field-${name}`;
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  const common = {
    id,
    name,
    maxLength,
    autoComplete,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    className:
      "mt-2 w-full rounded-xl bg-cream/70 px-4 py-3 text-base text-ink ring-1 ring-ink/15 transition placeholder:text-brown-700 hover:ring-ink/40 focus-visible:ring-ink focus-visible:outline-none aria-invalid:ring-2 aria-invalid:ring-brown-900",
  };

  return (
    <div>
      <label htmlFor={id} className="block text-sm">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-brown-700">
          {hint}
        </p>
      )}
      {multiline ? <textarea rows={5} {...common} /> : <input type={type} {...common} />}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm font-medium text-brown-900">
          {error}
        </p>
      )}
    </div>
  );
}
