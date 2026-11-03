"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { fieldErrors, reviewSchema } from "@/lib/validation";
import { saveLocalReview } from "@/lib/reviews";
import type { Review } from "@/lib/types";
import Field from "./Field";
import { StarIcon } from "./Stars";
import { buttonClass } from "./Button";

export default function ReviewForm({ handle, onPosted }: { handle: string; onPosted: (r: Review) => void }) {
  const t = useTranslations("reviews");
  const te = useTranslations("errors");
  const [rating, setRating] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [posted, setPosted] = useState(false);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const parsed = reviewSchema.safeParse(Object.fromEntries(new FormData(form)));
    if (!parsed.success) {
      const errs = fieldErrors(parsed.error);
      setErrors(errs);
      setPosted(false);
      form.querySelector<HTMLElement>(`[name="${Object.keys(errs)[0]}"]`)?.focus();
      return;
    }
    onPosted(saveLocalReview(handle, parsed.data));
    setErrors({});
    setRating(0);
    setPosted(true);
    form.reset();
  };

  const err = (k: string) => (errors[k] ? te(errors[k]) : undefined);

  return (
    <form noValidate onSubmit={onSubmit} className="glass mt-10 space-y-6 rounded-3xl p-6 md:p-8">
      <h3 className="text-xl font-medium tracking-tight">{t("formTitle")}</h3>

      <fieldset aria-describedby={errors.rating ? "rating-error" : undefined}>
        <legend className="text-sm">{t("rating")}</legend>
        <div className="mt-2 flex gap-1 text-brown-900">
          {[1, 2, 3, 4, 5].map((n) => (
            <label
              key={n}
              className="grid size-11 cursor-pointer place-items-center rounded-full transition hover:scale-110 active:scale-95 has-focus-visible:outline-2 has-focus-visible:outline-ink"
            >
              <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="sr-only" />
              <span className="sr-only">{t("star", { n })}</span>
              <StarIcon fill={n <= rating ? 1 : 0} size={28} />
            </label>
          ))}
        </div>
        {errors.rating && (
          <p id="rating-error" className="mt-2 text-sm font-medium text-brown-900">
            {err("rating")}
          </p>
        )}
      </fieldset>

      <Field name="name" label={t("name")} error={err("name")} maxLength={60} autoComplete="given-name" />
      <Field name="comment" label={t("comment")} hint={t("commentHint")} error={err("comment")} maxLength={1000} multiline />

      <button type="submit" className={buttonClass}>
        {t("submit")}
      </button>
      <p role="status" className="text-sm">
        {posted ? t("posted") : ""}
      </p>
    </form>
  );
}
