"use client";

export function ConfirmSubmit({
  action,
  message,
  label,
  tone = "char",
  hidden,
}: {
  action: (formData: FormData) => Promise<void>;
  message: string;
  label: string;
  tone?: "char" | "ghost";
  hidden?: Record<string, string>;
}) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {hidden
        ? Object.entries(hidden).map(([key, value]) => <input key={key} type="hidden" name={key} value={value} />)
        : null}
      <button className={`btn small ${tone}`} type="submit">
        {label}
      </button>
    </form>
  );
}
