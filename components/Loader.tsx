import { site } from "@/lib/site";

// Page loading, in the style of the opening curtain: the name, and a line sweeping under it.
// Fades in after a short delay so instant page changes don't flash it.
export default function Loader({ label }: { label: string }) {
  return (
    <div role="status" className="loader grid min-h-[70svh] place-items-center pt-24 text-fg">
      <div className="flex flex-col items-center">
        <span aria-hidden="true" lang="en" className="text-5xl font-medium tracking-[-0.06em]">
          {site.name}
        </span>
        <span aria-hidden="true" className="relative mt-4 block h-px w-28 overflow-hidden bg-current/20">
          <span className="loader-line absolute inset-0 bg-current" />
        </span>
        <span className="sr-only">{label}</span>
      </div>
    </div>
  );
}
