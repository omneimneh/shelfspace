import { afterEach, expect, test, vi } from 'vitest';
import { makeMovie } from '../../testing/make-movie.ts';
import { stubApi } from '../../testing/stub-api.ts';
import { getMovieData } from './movie-data.server.ts';
import { groupOffers } from './offers.ts';
import { describeReason } from './related.ts';
import { movieStructuredData } from './structured-data.ts';

const answer = {
  ...makeMovie(),
  overview: 'A detective follows a woman.',
  minutes: 128,
  writers: [],
  composers: [],
  countries: [],
  imdbId: 'tt0052357',
  trailerId: null,
  cast: [{ name: 'James Stewart', role: 'Scottie Ferguson' }],
  offers: [],
  feature: null,
  related: [{ reason: 'ACTOR', name: 'James Stewart', movies: [makeMovie()] }],
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

test('finds no data for an unknown movie', async () => {
  stubApi({ Movie: () => ({ movie: null }) });
  expect(await getMovieData('nope')).toBeNull();
});

test('explains why other movies fit', async () => {
  stubApi({ Movie: () => ({ movie: answer }) });
  const data = await getMovieData('vertigo');
  expect(data?.related[0]?.name).toBe('With James Stewart');
  expect(describeReason({ reason: 'GENRE', name: 'Film noir' })).toBe(
    'More film noir movies',
  );
});

test('groups offers by country', () => {
  const offers = groupOffers([
    { countryCode: 'US', service: 'MUBI', access: 'RENT_OR_BUY' },
    { countryCode: 'US', service: 'Netflix', access: 'SUBSCRIPTION' },
    { countryCode: 'FR', service: 'MUBI', access: 'SUBSCRIPTION' },
  ]);
  expect(offers.map(({ country }) => country)).toEqual([
    'France',
    'United States',
  ]);
  expect(offers[1]?.offers).toEqual([
    { service: 'MUBI', access: 'Rent or buy' },
    { service: 'Netflix', access: 'With a subscription' },
  ]);
});

test('describes a movie to search engines', async () => {
  stubApi({ Movie: () => ({ movie: answer }) });
  const data = await getMovieData('vertigo');
  if (!data) throw new Error('The movie is missing');
  expect(movieStructuredData(data, 'https://example.com')).toMatchObject({
    '@type': 'Movie',
    name: 'Vertigo',
    duration: 'PT128M',
    director: [{ '@type': 'Person', name: 'Alfred Hitchcock' }],
    image: 'https://example.com/posters/vertigo.webp',
  });
  expect(movieStructuredData(data)).not.toHaveProperty('image');
});
