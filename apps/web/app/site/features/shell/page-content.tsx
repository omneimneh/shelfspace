import { LoadingLine } from '@shelfspace/ui/loading-line';
import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigation } from 'react-router';
import { PageSkeleton } from './page-skeleton.tsx';

/** A quick page should not flash its skeleton first. */
const PATIENCE = 250;

/** The open page, or the shape of the next one when it takes a while. */
export function PageContent() {
  const { state, location } = useNavigation();
  const { pathname } = useLocation();
  // New filters and forms keep the page, so only another page gets a skeleton.
  const next =
    state === 'loading' && location.pathname !== pathname
      ? location.pathname
      : null;
  const slowPage = useSlowPage(next);
  return (
    <>
      <LoadingLine isLoading={state !== 'idle'} />
      {slowPage ? <PageSkeleton path={slowPage} /> : null}
      {/* It stays alive, because the visitor can cancel and come back. */}
      <div className={slowPage ? 'hidden' : 'contents'}>
        <Outlet />
      </div>
    </>
  );
}

function useSlowPage(next: string | null) {
  const [slow, setSlow] = useState<string | null>(null);
  useEffect(() => {
    if (!next) return;
    const timer = setTimeout(() => {
      setSlow(next);
      scrollTo({ top: 0, behavior: 'instant' });
    }, PATIENCE);
    return () => clearTimeout(timer);
  }, [next]);
  return slow === next ? slow : null;
}
