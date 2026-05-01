import { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";
import { CheckCircle2 } from "lucide-react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean;
};

export function PrimaryButton({ children, loading, className = "", ...props }: ButtonProps) {
  return (
    <button
      className={`inline-flex min-h-14 w-full items-center justify-center rounded-lg bg-hp-navy px-6 py-4 text-center font-semibold text-white shadow-sm transition hover:bg-hp-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hp-gold disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto sm:min-w-60 ${className}`}
      {...props}
    >
      {loading ? "..." : children}
    </button>
  );
}

export function SecondaryButton({ children, loading, className = "", ...props }: ButtonProps) {
  return (
    <button
      className={`inline-flex min-h-14 w-full items-center justify-center rounded-lg border-[1.5px] border-hp-navy bg-white px-6 py-4 text-center font-semibold text-hp-navy shadow-sm transition hover:bg-hp-lightBlue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hp-gold disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto sm:min-w-60 ${className}`}
      {...props}
    >
      {loading ? "..." : children}
    </button>
  );
}

export function TextButton({ children, className = "", ...props }: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 py-2 font-semibold text-hp-blue transition hover:text-hp-navy focus-visible:rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hp-gold disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({
  title,
  children,
  className = "",
  action,
}: {
  title?: string;
  children: ReactNode;
  className?: string;
  action?: ReactNode;
}) {
  return (
    <section className={`rounded-xl bg-white p-5 shadow-card sm:p-6 ${className}`}>
      {title || action ? (
        <div className="mb-4 flex items-start justify-between gap-4">
          {title ? <h2 className="text-lg font-semibold leading-7 text-hp-navy">{title}</h2> : <span />}
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function FieldLabel({ label, helper }: { label: string; helper?: string }) {
  return (
    <span className="mb-1 block">
      <span className="block text-sm font-semibold text-hp-navy">{label}</span>
      {helper ? <span className="mt-1 block text-xs leading-[18px] text-hp-grey">{helper}</span> : null}
    </span>
  );
}

export function InputField({
  label,
  helper,
  error,
  sourceLabel,
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  helper?: string;
  error?: string;
  sourceLabel?: string;
}) {
  return (
    <label className="block">
      <FieldLabel label={label} helper={helper} />
      <input
        className={`w-full rounded-lg border bg-white px-3 py-3 text-base text-hp-dark outline-none transition focus:border-hp-navy focus:ring-2 focus:ring-hp-gold ${
          error ? "border-hp-red" : "border-hp-navy/55"
        } ${className}`}
        {...props}
      />
      <FieldHelper error={error} sourceLabel={sourceLabel} />
    </label>
  );
}

export function CurrencyField({
  label,
  helper,
  error,
  sourceLabel,
  value,
  onValueChange,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> & {
  label: string;
  helper?: string;
  error?: string;
  sourceLabel?: string;
  value: number | null;
  onValueChange: (value: number | null) => void;
}) {
  const display = value === null ? "" : new Intl.NumberFormat("en-AU").format(value);

  return (
    <label className="block">
      <FieldLabel label={label} helper={helper} />
      <span
        className={`flex items-center rounded-lg border bg-white px-3 transition focus-within:border-hp-navy focus-within:ring-2 focus-within:ring-hp-gold ${
          error ? "border-hp-red" : "border-hp-navy/55"
        }`}
      >
        <span className="pr-2 font-semibold text-hp-navy">$</span>
        <input
          className="w-full bg-transparent py-3 text-base text-hp-dark outline-none"
          inputMode="numeric"
          value={display}
          onChange={(event) => {
            const raw = event.target.value.replace(/[^\d]/g, "");
            onValueChange(raw ? Number(raw) : null);
          }}
          {...props}
        />
      </span>
      <FieldHelper error={error} sourceLabel={sourceLabel} />
    </label>
  );
}

export function SelectField({
  label,
  helper,
  error,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  helper?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <FieldLabel label={label} helper={helper} />
      <select
        className={`w-full rounded-lg border bg-white px-3 py-3 text-base text-hp-dark outline-none transition focus:border-hp-navy focus:ring-2 focus:ring-hp-gold ${
          error ? "border-hp-red" : "border-hp-navy/55"
        }`}
        {...props}
      >
        {children}
      </select>
      <FieldHelper error={error} />
    </label>
  );
}

function FieldHelper({ error, sourceLabel }: { error?: string; sourceLabel?: string }) {
  if (!error && !sourceLabel) return null;
  return (
    <span className={`mt-1 block text-xs leading-[18px] ${error ? "text-hp-red" : "text-hp-grey"}`}>
      {error ?? sourceLabel}
    </span>
  );
}

export function ToggleField<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Array<{ label: string; value: T }>;
  onChange: (value: T) => void;
}) {
  return (
    <div>
      <FieldLabel label={label} />
      <div className="grid grid-cols-2 overflow-hidden rounded-lg border border-hp-navy/55 bg-white">
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              className={`min-h-12 px-3 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-hp-gold ${
                active ? "bg-hp-navy text-white" : "text-hp-navy hover:bg-hp-lightBlue"
              }`}
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Callout({
  title,
  children,
  variant = "info",
  className = "",
}: {
  title?: string;
  children: ReactNode;
  variant?: "info" | "warning" | "success";
  className?: string;
}) {
  const styles = {
    info: "border-hp-blue bg-hp-lightBlue",
    warning: "border-hp-navy bg-hp-lightGold",
    success: "border-hp-green bg-hp-lightGreen",
  }[variant];

  return (
    <div className={`rounded-xl border-l-4 p-4 text-sm leading-6 text-hp-dark ${styles} ${className}`}>
      {title ? <p className="mb-1 font-semibold text-hp-navy">{title}</p> : null}
      <div>{children}</div>
    </div>
  );
}

export function SectionComplete({ children }: { children: ReactNode }) {
  return (
    <div className="mt-3 flex items-start gap-2 rounded-lg bg-hp-lightGreen px-3 py-2 text-sm text-hp-dark">
      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-hp-green" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}
