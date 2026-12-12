/** Lets keyboard users jump over the menu. It shows only while focused. */
export function SkipLink({ target }: { target: string }) {
  return (
    <a
      href={`#${target}`}
      className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-accent focus:px-4 focus:py-3 focus:font-bold focus:text-background"
    >
      Skip to content
    </a>
  );
}
