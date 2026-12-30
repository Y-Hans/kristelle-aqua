"use client";
import { useRef, useState, ReactNode } from "react";
import { submit, login, Result } from "@/lib/actions";
import { Button } from "./ui/button";
import { useRouter } from "next/navigation";
export function Form({
  action,
  id = "",
  children,
  label = "Save",
  danger = false,
  onDone,
  className = "",
  confirmText,
  admin = false,
}: {
  action: string;
  id?: string;
  children?: ReactNode;
  label?: string;
  danger?: boolean;
  onDone?: (r: Result) => void;
  className?: string;
  confirmText?: string;
  admin?: boolean;
}) {
  const [busy, set] = useState(false),
    [status, show] = useState<Result>({});
  const key = useRef(""),
    locked = useRef(false),
    router = useRouter();
  return (
    <form
      className={"stack " + className}
      onSubmit={async (e) => {
        e.preventDefault();
        if (
          locked.current ||
          ((danger || confirmText) &&
            !window.confirm(confirmText || "Archive this record?"))
        )
          return;
        locked.current = true;
        set(true);
        show({});
        const data = new FormData(e.currentTarget);
        data.set("action", action);
        data.set("id", id);
        data.set("key", (key.current ||= crypto.randomUUID()));
        if (admin) data.set("admin", "yes");
        try {
          const r: Result =
            action === "login" ? await login(data) : await submit(data);
          show(r);
          if (!r.error) {
            key.current = "";
            if (r.url) {
              if (r.url.startsWith("https://wa.me/")) {
                window.open(r.url, "_blank", "noopener,noreferrer");
                router.refresh();
              } else {
                window.location.assign(r.url);
              }
            }
            if (onDone) onDone(r);
            else if (!r.url) router.refresh();
          }
        } catch {
          show({ error: "Connection interrupted. Please try again." });
        } finally {
          locked.current = false;
          set(false);
        }
      }}
    >
      {children}
      <label className="trap" aria-hidden>
        Website
        <input autoComplete="off" tabIndex={-1} name="website" />
      </label>
      {status.error && (
        <p role="alert" className="error">
          {status.error}
        </p>
      )}
      {status.message && !onDone && <p role="status">{status.message}</p>}
      {status.url?.startsWith("https://wa.me/") && (
        <a
          href={status.url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn outline-btn small wa-btn"
          style={{ width: "fit-content" }}
        >
          Open WhatsApp →
        </a>
      )}
      <Button disabled={busy} variant={danger ? "destructive" : "default"}>
        {busy ? "Please wait…" : label}
      </Button>
    </form>
  );
}
export function Input({
  title,
  name,
  ...props
}: Omit<React.ComponentProps<"input">, "title"> & {
  title: string;
  name: string;
}) {
  return (
    <label>
      {title}
      <input required name={name} {...props} />
    </label>
  );
}
export function PhoneInput() {
  return (
    <Input
      name="phone"
      title="Phone"
      type="tel"
      autoComplete="tel"
      placeholder="10-digit number"
    />
  );
}
export function Select({
  title,
  name,
  options,
  value,
}: {
  title: string;
  name: string;
  options: [string, string][];
  value?: string;
}) {
  return (
    <label>
      {title}
      <select name={name} defaultValue={value} required>
        {options.map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>
    </label>
  );
}
