type Access = 'SUBSCRIPTION' | 'RENT_OR_BUY';
type ApiOffer = { countryCode: string; service: string; access: Access };

export type Offer = { service: string; access: string };
export type CountryOffers = { code: string; country: string; offers: Offer[] };

const accessTexts: Record<Access, string> = {
  SUBSCRIPTION: 'With a subscription',
  RENT_OR_BUY: 'Rent or buy',
};

const countryNames = new Intl.DisplayNames('en', { type: 'region' });

/** Groups offers by country, in the order of the country names. */
export function groupOffers(offers: ApiOffer[]): CountryOffers[] {
  return Object.entries(Object.groupBy(offers, (offer) => offer.countryCode))
    .map(([code, group = []]) => ({
      code,
      country: countryNames.of(code) ?? code,
      offers: group.map(({ service, access }) => ({
        service,
        access: accessTexts[access],
      })),
    }))
    .sort((a, b) => a.country.localeCompare(b.country, 'en'));
}
