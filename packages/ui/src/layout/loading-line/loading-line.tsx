export type LoadingLineProps = { isLoading: boolean };

/** A thin light along the top of the page while the next one loads. */
export function LoadingLine({ isLoading }: LoadingLineProps) {
  return (
    <div role="status">
      {isLoading ? (
        <>
          <span className="sr-only">Loading</span>
          {/* It waits a moment, so quick pages do not flash. */}
          <div className="pointer-events-none fixed inset-x-0 top-0 z-60 h-1 origin-left animate-loading-line bg-accent shadow-[0_0_14px_var(--color-accent)]" />
        </>
      ) : null}
    </div>
  );
}
