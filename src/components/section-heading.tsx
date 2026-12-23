interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'left',
}: SectionHeadingProps) {
  return (
    <div className={align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      <p className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.14em] text-gold-600 uppercase dark:text-gold-400">
        <span className="inline-block h-px w-5 bg-gold-500 dark:bg-gold-400" />
        {eyebrow}
      </p>
      <h2 className="mt-2.5 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
          {subtitle}
        </p>
      )}
    </div>
  );
}
