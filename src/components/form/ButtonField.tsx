import { useFormContext } from '@/hooks/app.form-context';

export function buttonField({
  label,
  className,
  buttonType,
  onClick,
}: {
  label: string;
  className: string;
  buttonType?: 'submit' | 'button' | 'reset';
  onClick?: () => void;
}) {
  const form = useFormContext();
  return (
    <form.Subscribe selector={(state) => state.isSubmitting}>
      {(isSubmitting) => (
        <button
          type={buttonType ?? 'submit'}
          disabled={isSubmitting}
          className={className}
          onClick={onClick}
        >
          {label}
        </button>
      )}
    </form.Subscribe>
  );
}
