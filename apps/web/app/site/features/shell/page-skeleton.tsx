import { ShelfGridSkeleton } from '@shelfspace/ui/shelf-grid';
import { Skeleton } from '@shelfspace/ui/skeleton';
import { paths } from '../../paths.ts';

/** The shape of a page that is still loading. */
export function PageSkeleton({ path }: { path: string }) {
  if (path === paths.movies) return <BrowseSkeleton />;
  if (path.startsWith(paths.movie(''))) return <MovieSkeleton />;
  if (path === paths.lists) return <ListsSkeleton />;
  return <TitleSkeleton />;
}

const BrowseSkeleton = () => (
  <>
    <div className="gutter pt-8">
      <Skeleton className="h-32 w-full max-w-3xl md:h-48" />
      <Skeleton className="mt-8 h-11 w-full max-w-lg" />
      <Skeleton className="mt-6 h-6 w-32" />
    </div>
    <ShelfGridSkeleton count={24} />
  </>
);

const MovieSkeleton = () => (
  <>
    <div className="flex min-h-[78svh] flex-col justify-end gutter pb-8">
      <Skeleton className="h-7 w-full max-w-lg" />
      <Skeleton className="mt-4 h-[clamp(52px,9.4vw,148px)] w-full max-w-3xl" />
      <Skeleton className="mt-5 h-6 w-64" />
      <div className="mt-6 flex gap-2.5">
        <Skeleton className="h-13 w-40" />
        <Skeleton className="h-13 w-36" />
      </div>
    </div>
    <div className="grid gap-x-[4vw] gap-y-11 gutter pt-10 md:grid-cols-3">
      <Skeleton className="h-52" />
      <Skeleton className="h-52" />
      <Skeleton className="h-52" />
    </div>
  </>
);

const ListsSkeleton = () => (
  <div className="grid gap-x-14 gap-y-8 gutter pt-6 lg:grid-cols-[15rem_1fr] lg:pt-14">
    <Skeleton className="h-12 lg:h-36" />
    <div>
      <Skeleton className="h-20 w-full max-w-md" />
      <div className="mt-16 grid gap-4 md:grid-cols-2 md:gap-5 2xl:grid-cols-3">
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
      </div>
    </div>
  </div>
);

const TitleSkeleton = () => (
  <div className="gutter pt-14">
    <Skeleton className="h-24 w-full max-w-2xl" />
    <Skeleton className="mt-8 h-6 w-full max-w-lg" />
    <Skeleton className="mt-12 h-72" />
  </div>
);
