// Big page heading + optional intro, used by contact, support, search and 404.
export default function PageTitle({ title, intro }: { title: string; intro?: string }) {
  return (
    <div className="animate-rise">
      <h1 className="text-[clamp(2.75rem,8vw,7rem)] leading-[0.95] font-medium tracking-[-0.045em] text-fg">{title}</h1>
      {intro && <p className="mt-5 max-w-[46ch] text-lg leading-relaxed text-fg">{intro}</p>}
    </div>
  );
}
