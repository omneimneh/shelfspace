import { Logo } from '@shelfspace/ui/logo';
import { PageFooter } from '@shelfspace/ui/page-footer';
import { Link } from 'react-router';
import { paths } from '../../paths.ts';
import { useCookieChoices } from '../cookies/cookie-provider.tsx';

export type SiteFooterProps = { genres: string[]; decades: string[] };

export function SiteFooter({ genres, decades }: SiteFooterProps) {
  const { openDialog } = useCookieChoices();
  return (
    <PageFooter
      intro={
        <>
          <Logo />
          <p className="mt-4 text-muted">
            A movie library for people who still cannot pick what to watch.
          </p>
        </>
      }
      groups={[
        {
          title: 'Genres',
          links: genres.map((genre) => (
            <Link key={genre} to={paths.moviesBy({ genre })}>
              {genre}
            </Link>
          )),
        },
        {
          title: 'Decades',
          links: decades.map((decade) => (
            <Link key={decade} to={paths.moviesBy({ decade })}>
              {decade}
            </Link>
          )),
        },
        {
          title: 'Shelfspace',
          links: [
            <Link key="movies" to={paths.movies}>
              All movies
            </Link>,
            <Link key="reel" to={paths.reel}>
              Spin the reel
            </Link>,
            <Link key="credits" to={paths.credits}>
              Image credits
            </Link>,
            <Link key="privacy" to={paths.privacy}>
              Privacy
            </Link>,
            <Link key="terms" to={paths.terms}>
              Terms
            </Link>,
            <button key="cookies" type="button" onClick={openDialog}>
              Cookie choices
            </button>,
          ],
        },
      ]}
      legal={
        <p>
          Movie facts come from{' '}
          <a
            href="https://www.wikidata.org/"
            className="underline underline-offset-3 hover:text-accent"
          >
            Wikidata
          </a>
          . Posters and film frames come from Wikimedia Commons.
        </p>
      }
    />
  );
}
