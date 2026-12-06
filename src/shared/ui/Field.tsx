import { useId } from "react";
import type { ComponentProps, ReactNode } from "react";

type LabelProps = { label: string; error?: string; id?: string };
type ControlProps = { id: string; "aria-invalid"?: true; "aria-describedby"?: string };

function FieldLayout({ label, error, id, children }: LabelProps & { children: (props: ControlProps) => ReactNode }) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const errorId = `${fieldId}-error`;

  return <div className="grid gap-1.5">
    <label htmlFor={fieldId} className="text-sm font-semibold">{label}</label>
    {children({ id: fieldId, "aria-invalid": error ? true : undefined, "aria-describedby": error ? errorId : undefined })}
    {error && <span className="text-sm text-destructive" id={errorId}>{error}</span>}
  </div>;
}

export function Field({ label, error, id, ...props }: LabelProps & ComponentProps<"input">) {
  return <FieldLayout label={label} error={error} id={id}>
    {(control) => <input {...props} {...control} />}
  </FieldLayout>;
}

export function SelectField({ label, error, id, ...props }: LabelProps & ComponentProps<"select">) {
  return <FieldLayout label={label} error={error} id={id}>
    {(control) => <select {...props} {...control} />}
  </FieldLayout>;
}

