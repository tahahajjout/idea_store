"use client";

import { useEffect, useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { loadLocalReviews } from "@/lib/reviews";
import type { Review } from "@/lib/types";
import Stars from "./Stars";
import ReviewForm from "./ReviewForm";
import SplitHeading from "./SplitHeading";
import Reveal from "./Reveal";

export default function Reviews({ handle, seed }: { handle: string; seed: Review[] }) {
  const t = useTranslations("reviews");
  const format = useFormatter();
  const [local, setLocal] = useState<Review[]>([]);

  // localStorage only exists in the browser, so this runs after hydration.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setLocal(loadLocalReviews(handle)), [handle]);

  const all = [...local, ...seed];
  const average = all.length ? all.reduce((sum, r) => sum + r.rating, 0) / all.length : 0;
  const avgText = format.number(average, { maximumFractionDigits: 1 });

  return (
    <section aria-labelledby="reviews-title" className="px-3 pt-24 text-fg md:px-6 md:pt-36">
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-5">
          <SplitHeading id="reviews-title" className="text-3xl font-medium tracking-tight md:text-5xl">
            {t("title")}
          </SplitHeading>
          <div className="mt-5 flex items-center gap-3">
            {all.length > 0 && <Stars value={average} label={t("average", { avg: avgText })} />}
            <p className="text-base">
              {all.length > 0 && <span className="font-medium">{avgText} · </span>}
              {t("count", { count: all.length })}
            </p>
          </div>
          <ReviewForm handle={handle} onPosted={(r) => setLocal((prev) => [r, ...prev])} />
        </div>

        <div className="md:col-span-6 md:col-start-7">
          {all.length === 0 ? (
            <p className="glass rounded-3xl p-6 text-base">{t("empty")}</p>
          ) : (
            <Reveal className="space-y-3">
              {all.map((r) => (
                <li key={r.id} className="glass rounded-3xl p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <Stars value={r.rating} label={t("star", { n: r.rating })} />
                    {r.pending && <span className="rounded-full bg-brown-900/10 px-3 py-1 text-xs">{t("pending")}</span>}
                  </div>
                  {/* Plain text only: React escapes it. dir="auto" keeps a French review readable on the Arabic page. */}
                  <p dir="auto" className="mt-3 text-base leading-relaxed whitespace-pre-line [overflow-wrap:anywhere]">{r.comment}</p>
                  <p className="mt-3 text-sm text-brown-700">
                    <bdi>{r.name}</bdi> · {format.dateTime(new Date(r.createdAt), { dateStyle: "medium" })}
                  </p>
                </li>
              ))}
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
