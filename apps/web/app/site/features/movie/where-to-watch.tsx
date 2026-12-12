import { Select } from '@shelfspace/ui/select';
import { useState } from 'react';
import type { CountryOffers } from './offers.ts';

/** Shown first, until we know where the visitor is. */
const USUAL_COUNTRY = 'US';

export function WhereToWatch({
  availability,
}: {
  availability: CountryOffers[];
}) {
  const [code, setCode] = useState(
    (
      availability.find((entry) => entry.code === USUAL_COUNTRY) ??
      availability[0]
    )?.code,
  );
  const offers = availability.find((entry) => entry.code === code)?.offers;
  if (!offers) return null;
  return (
    <section>
      <h2 className="mb-4 text-[28px] leading-tight font-extrabold tracking-tight">
        Where to watch
      </h2>
      <Select
        label="Your country"
        value={code}
        onChange={setCode}
        options={availability.map((entry) => ({
          value: entry.code,
          text: entry.country,
        }))}
      />
      <ul aria-live="polite" className="mt-4">
        {offers.map(({ service, access }) => (
          <li
            key={`${service} ${access}`}
            className="border-t border-line py-3"
          >
            <span className="block text-lg leading-tight font-semibold">
              {service}
            </span>
            <span className="text-[15px] text-muted">{access}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[15px] text-muted">
        Sample data. Real availability and links will follow.
      </p>
    </section>
  );
}
