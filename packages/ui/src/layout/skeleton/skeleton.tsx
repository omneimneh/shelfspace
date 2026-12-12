export type SkeletonProps = {
  /** Sets its size, such as `h-12 w-2/3`. */
  className?: string;
};

/** Holds the place of one thing that is still loading. */
export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-sm bg-control motion-reduce:animate-none ${className}`}
    />
  );
}
