# Spin the reel

A 3D wheel of 24 posters at `/reel`, for people who cannot decide. They throw it, and watch the movie it stops on.

## Code map
- `packages/ui/src/cinema/reel/`: the wheel, its motion, and its strip of colored bars
- `apps/web/app/site/features/reel/`: the movies, their order, and the facts below the wheel
- `apps/api/src/features/movies/shuffled-movies.ts`: deals movies from a seed

## How it works
1. The seed is today's date in UTC, so everyone gets the same reel on the same day.
2. "Other movies" opens `/reel?mix=<number>`. The same number always gives the same movies, so people can share it.
3. A throw keeps the speed of the hand. "Surprise me" gives every other movie the same chance.
4. The title picks a letter width that fills the line. See `fit-title.ts`.

## Rules
- The wheel is hidden from screen readers. The strip, "Previous", and "Next" do the same by keyboard.
- The title changes as soon as the wheel can only stop at one movie, before the last bit of motion. So screen readers hear only the result.
- With reduced motion, the wheel jumps to the movie, and there is no dust.
- Phones get no blur.

## Test
`pnpm --filter @shelfspace/web test reel`
`pnpm --filter @shelfspace/ui test reel`
