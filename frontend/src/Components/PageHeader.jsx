export default function PageHeader({ eyebrow, title, description, children }) {
  return (
    <section className="border-b border-[#DCE5DB] bg-gradient-to-br from-[#123D34] via-[#144D3F] to-[#12674E] py-12 text-white sm:py-16">
      <div className="fwms-container flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="max-w-2xl space-y-3">
          {eyebrow && (
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#DEF68D]">
              {eyebrow}
            </p>
          )}
          <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
            {title}
          </h1>
          {description && (
            <p className="text-base leading-relaxed text-[#E1EFE8] sm:text-lg">
              {description}
            </p>
          )}
        </div>
        {children && <div className="shrink-0">{children}</div>}
      </div>
    </section>
  );
}
