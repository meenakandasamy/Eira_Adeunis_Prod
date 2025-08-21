import { useFormContext } from '@/hooks/app.form-context';

export function buttonField({
  label,
  className,
  buttonType,
  onClick,
    disabled,
}: {
  label: string;
  className: string;
  buttonType?: 'submit' | 'button' | 'reset';
  onClick?: () => void;
   disabled?: boolean;
}) {
  const form = useFormContext();
  return (
    <form.Subscribe selector={(state) => state.isSubmitting}>
      {(isSubmitting) => (
        <button
          type={buttonType ?? 'submit'}
          disabled={isSubmitting||disabled}
          className={className}
          onClick={onClick}
        >
          {label}
        </button>
      )}
    </form.Subscribe>
  );
}
