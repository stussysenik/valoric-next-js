const logos = [
  { name: "Next.js", weight: "semibold" },
  { name: "React Flow", weight: "medium" },
  { name: "Stripe", weight: "semibold" },
  { name: "Supabase", weight: "medium" },
  { name: "Vercel", weight: "semibold" },
  { name: "Lemon Squeezy", weight: "medium" },
];

export function LogoCloud() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="text-center text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground/60">
          Powered by the best
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-12 gap-y-6 sm:gap-x-16">
          {logos.map((logo) => (
            <span
              key={logo.name}
              className="text-lg text-muted-foreground/40 transition-colors hover:text-muted-foreground/70 sm:text-xl"
              style={{ fontWeight: logo.weight === "semibold" ? 600 : 500 }}
            >
              {logo.name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
