import { Link } from 'react-router';
import { LegalPage, LegalSection } from '../features/legal/legal-page.tsx';
import { legalFacts } from '../features/legal/legal-facts.ts';
import { pageMeta } from '../page-meta.ts';
import { paths } from '../paths.ts';
import type { Route } from './+types/privacy';

export const meta = ({ matches }: Route.MetaArgs) =>
  pageMeta(matches, {
    title: 'Privacy',
    description: 'What Shelfspace knows about you, why, and for how long.',
    path: paths.privacy,
    isPrivate: !legalFacts,
  });

export default function Privacy() {
  return (
    <LegalPage title="Privacy">
      {({ owner, email, address, youngestAge }) => (
        <>
          <p>
            You can browse Shelfspace without an account. We show no ads, we do
            not track you, and we never sell your data.
          </p>
          <LegalSection title="Who is responsible">
            <p>
              {owner} runs this site and decides how it uses your data. Write to{' '}
              {email}, or to {address}.
            </p>
          </LegalSection>
          <LegalSection title="What we keep, and why">
            <ul>
              <li>
                <strong>Your account.</strong> Your name, email address, role,
                and the date you joined. We keep your password only as a hash,
                which nobody can turn back into the password. We need this to
                give you an account.
              </li>
              <li>
                <strong>Your lists.</strong> The movies on your Watchlist, on
                Watched, and on lists that you make. Other members cannot see
                them. We need this to show you your lists.
              </li>
              <li>
                <strong>Your session.</strong> A record that you are signed in.
                It holds no address and no device details.
              </li>
              <li>
                <strong>Your IP address.</strong> We count account requests from
                each address, so nobody can guess passwords. This protects the
                accounts of everyone, which is our legitimate interest.
              </li>
              <li>
                <strong>A count of emails.</strong> We keep a scrambled form of
                your email address, so nobody can flood your inbox. This is also
                our legitimate interest.
              </li>
            </ul>
            <p>
              You do not have to give us any of this. Without it, we cannot give
              you an account. No computer makes decisions about you on its own.
            </p>
          </LegalSection>
          <LegalSection title="How long we keep it">
            <ul>
              <li>
                Your account and lists stay until you ask us to delete them.
              </li>
              <li>A session ends after 30 days, or when you sign out.</li>
              <li>IP addresses are deleted after about one day.</li>
              <li>
                Email counts cover one hour and one day. We delete old ones when
                the next email goes out.
              </li>
            </ul>
          </LegalSection>
          <LegalSection title="Cookies">
            <ul>
              <li>
                One cookie keeps you signed in, for up to 30 days. It only
                exists if you sign in.
              </li>
              <li>
                One cookie remembers if you allowed trailers, for six months. It
                only exists if you choose.
              </li>
            </ul>
            <p>
              Trailers come from YouTube, which belongs to Google. YouTube gets
              your IP address and can set cookies when a trailer loads. So we
              ask first, and nothing loads until you agree. You can change your
              mind under “Cookie choices” at the bottom of every page.
            </p>
          </LegalSection>
          <LegalSection title="Who helps us">
            <p>These companies process data for us:</p>
            <ul>
              <li>Railway runs the site, in the Netherlands.</li>
              <li>Supabase keeps the database, in Ireland.</li>
              <li>
                Resend sends our emails. It stores them in the United States,
                under the standard contract terms of the EU.
              </li>
              <li>
                Backblaze stores movie posters, in the Netherlands. It gets no
                data about you.
              </li>
            </ul>
            <p>
              Some of them are American companies, so their staff could reach
              data from there. Like most hosts, they can keep short technical
              logs with IP addresses. We share data with authorities only when
              the law requires it.
            </p>
          </LegalSection>
          <LegalSection title="Your rights">
            <p>
              You can ask us for a copy of your data, and ask us to correct or
              delete it. You can also object to how we use it, or ask us to
              limit that. Write to {email}. We answer within one month, and it
              is free.
            </p>
            <p>
              You can also complain to the data protection authority where you
              live.
            </p>
          </LegalSection>
          <LegalSection title="Children">
            <p>
              Accounts are for people aged {youngestAge} or older. If a younger
              child has an account, tell us, and we will delete it.
            </p>
          </LegalSection>
          <LegalSection title="Changes">
            <p>
              If we change how we use your data, we update this page and its
              date. See also our <Link to={paths.terms}>terms</Link>.
            </p>
          </LegalSection>
        </>
      )}
    </LegalPage>
  );
}
