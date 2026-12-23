export function Footer({ name }: { name: string }) {
  return (
    <footer className="border-t border-zinc-200/80 py-10 dark:border-zinc-800/80">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-zinc-500 sm:flex-row sm:px-6 dark:text-zinc-400">
        <p>
          &copy; {new Date().getFullYear()} {name}. All rights reserved.
        </p>

        <div className="flex items-center gap-6">
          <a href="#home" className="hover:text-zinc-950 dark:hover:text-gold-300">
            Top
          </a>
          <a
            href="#certifications"
            className="hover:text-zinc-950 dark:hover:text-gold-300"
          >
            Certifications
          </a>
          <a href="#contact" className="hover:text-zinc-950 dark:hover:text-gold-300">
            Contact
          </a>
        </div>
      </div>
    </footer>
  );
}
