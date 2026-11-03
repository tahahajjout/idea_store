"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { fieldErrors, supportSchema } from "@/lib/validation";
import Field from "./Field";
import { buttonClass } from "./Button";

// Demo: validates, then confirms. Nothing is sent.
// Later: POST to a server route that re-validates with the same schema, checks Turnstile and emails.
export default function SupportForm() {
  const t = useTranslations("support");
  const te = useTranslations("errors");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const confirmation = useRef<HTMLDivElement>(null);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const parsed = supportSchema.safeParse(Object.fromEntries(new FormData(form)));
    if (!parsed.success) {
      const errs = fieldErrors(parsed.error);
      setErrors(errs);
      form.querySelector<HTMLElement>(`[name="${Object.keys(errs)[0]}"]`)?.focus();
      return;
    }
    setErrors({});
    setSent(true);
    requestAnimationFrame(() => confirmation.current?.focus());
  };

  const err = (k: string) => (errors[k] ? te(errors[k]) : undefined);

  if (sent) {
    return (
      <div ref={confirmation} tabIndex={-1} role="status" className="glass rounded-3xl p-6 md:p-10">
        <p className="text-xl leading-snug font-medium tracking-tight">{t("sent")}</p>
        <button type="button" onClick={() => setSent(false)} className={`${buttonClass} mt-6`}>
          {t("sendAnother")}
        </button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} className="glass space-y-6 rounded-3xl p-6 md:p-10">
      <Field name="name" label={t("name")} error={err("name")} maxLength={60} autoComplete="name" />
      <Field name="email" type="email" label={t("email")} error={err("email")} maxLength={254} autoComplete="email" />
      <Field name="message" label={t("message")} error={err("message")} maxLength={2000} multiline />
      <button type="submit" className={buttonClass}>
        {t("send")}
      </button>
    </form>
  );
}
