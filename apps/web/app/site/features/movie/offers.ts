import type { Movie } from '../catalog/movie.ts';

export type Offer = { service: string; access: string };
export type CountryOffers = { code: string; country: string; offers: Offer[] };

const SUBSCRIPTION = 'With a subscription';
const RENTAL = 'Rent or buy';

/** Invented for the preview, until the API has real availability. */
export function sampleOffers({
  services: [first = '', second = ''],
}: Movie): CountryOffers[] {
  return [
    {
      code: 'US',
      country: 'United States',
      offers: [
        { service: first, access: SUBSCRIPTION },
        { service: second, access: RENTAL },
      ],
    },
    {
      code: 'FR',
      country: 'France',
      offers: [{ service: second, access: SUBSCRIPTION }],
    },
    {
      code: 'LB',
      country: 'Lebanon',
      offers: [{ service: first, access: RENTAL }],
    },
  ];
}
