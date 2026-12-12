import { Link } from 'react-router';
import { LegalPage, LegalSection } from '../features/legal/legal-page.tsx';
import { legalFacts } from '../features/legal/legal-facts.ts';
import { pageMeta } from '../page-meta.ts';
import { paths } from '../paths.ts';
import type { Route } from './+types/terms';

export const meta = ({ matches }: Route.MetaArgs) =>
  pageMeta(matches, {
    title: 'Terms',
    description: 'The rules for using Shelfspace, in plain words.',
    path: paths.terms,
    isPrivate: !legalFacts,
  });

export default function Terms() {
  return (
    <LegalPage title="Terms">
      {({ owner, email, country, youngestAge }) => (
        <>
          <p>
            These are the rules for using Shelfspace, which {owner} runs. By
            making an account, you agree to them.
          </p>
          <LegalSection title="What Shelfspace is">
            <p>
              Shelfspace is a free library of movies. You can find a movie, see
              its facts, and keep lists. We do not show or sell movies.
            </p>
            <p>
              The streaming services on movie pages are sample data. They do not
              say where you can really watch a movie.
            </p>
          </LegalSection>
          <LegalSection title="Your account">
            <ul>
              <li>You must be {youngestAge} or older.</li>
              <li>
                Use your own email address, and keep your password secret.
              </li>
              <li>
                You can stop at any time. Write to {email}, and we delete your
                account.
              </li>
            </ul>
          </LegalSection>
          <LegalSection title="What is not allowed">
            <ul>
              <li>Trying to reach the accounts or data of other people.</li>
              <li>Attacking or overloading the site.</li>
              <li>Anything that breaks the law.</li>
            </ul>
            <p>
              We can suspend an account that breaks these rules. Write to us if
              you think that we are wrong.
            </p>
          </LegalSection>
          <LegalSection title="Images and facts">
            <p>
              Movie facts come from Wikidata. Posters and film frames are in the
              public domain, or have an open license. The{' '}
              <Link to={paths.credits}>image credits</Link> name the source of
              each one. Movie titles and trademarks belong to their owners, who
              do not endorse this site.
            </p>
          </LegalSection>
          <LegalSection title="If your work is here by mistake">
            <p>
              Write to {email}. Tell us which work is yours, the address of the
              page, and how to reach you. Say that you believe in good faith
              that nobody allowed this use, that your notice is accurate, and
              that you may act for the owner. Sign it with your name. We look at
              every notice, and take the work down when the claim is right.
            </p>
          </LegalSection>
          <LegalSection title="No guarantees">
            <p>
              We try to keep the site correct and online, but we cannot promise
              it. As far as the law allows, we are not liable for losses from
              using this free site. Nothing here limits rights that the law
              gives you, or our liability where the law does not allow a limit.
            </p>
          </LegalSection>
          <LegalSection title="Changes, and the law">
            <p>
              If we change these terms, we update this page and its date. The
              law of {country} applies. If you are a consumer, you also keep the
              protection of the law where you live.
            </p>
            <p>
              Our <Link to={paths.privacy}>privacy page</Link> explains what we
              do with your data.
            </p>
          </LegalSection>
        </>
      )}
    </LegalPage>
  );
}
