type TextFieldProps = {
  id: string;
  label: string;
  value: string;
  type?: "text" | "email" | "tel";
  disabled?: boolean;
  onChange: (value: string) => void;
};

export default function TextField({
  id,
  label,
  value,
  type = "text",
  disabled = false,
  onChange,
}: TextFieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-semibold text-slate-900"
      >
        {label}
      </label>

      <input
        id={id}
        type={type}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-900 disabled:cursor-not-allowed disabled:bg-slate-100"
      />
    </div>
  );
}
