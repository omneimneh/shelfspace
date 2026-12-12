import { FilmBackdrop } from '@shelfspace/ui/film-backdrop';
import { TicketPanel } from '@shelfspace/ui/ticket-panel';
import { Outlet } from 'react-router';
import { MemberBenefits } from '../features/account/member-benefits.tsx';

/** Stays in place between the steps, so the film never starts again. */
export default function AccountLayout() {
  return (
    <div className="-mt-16">
      <FilmBackdrop>
        <div className="grid min-h-svh items-center gap-x-[7vw] gap-y-12 gutter pt-22 pb-16 lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)]">
          <TicketPanel>
            <Outlet />
          </TicketPanel>
          <MemberBenefits />
        </div>
      </FilmBackdrop>
    </div>
  );
}
