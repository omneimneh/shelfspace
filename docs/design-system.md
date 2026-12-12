# Design system

A dark movie theater with a library inside. Public and admin pages share the same colors, type, and components.
The user approved this direction on 2026-12-12, based on design drafts.
The code lives in `packages/ui`. Run `pnpm storybook` to see every component at http://localhost:6006.

## Colors

| Name | Value | Use |
| --- | --- | --- |
| `background` | `#0a0908` | Page background |
| `panel` | `#1b1713` | Grouped content |
| `control` | `#26211c` | Inputs and quiet buttons |
| `line` | `#3a332c` | Dividers |
| `edge` | `#6b6055` | Control borders |
| `foreground` | `#f6efe2` | Text and selected options |
| `muted` | `#b9ad9c` | Secondary text |
| `accent` | `#ffb23e` | Main action, shelf edge, ratings, and links |
| `danger` | `#ff9d7a` | What went wrong, always with words |

Each movie also has one glow color. It appears only as light, never as a page background.

## Type

- **Anybody:** condensed and uppercase for page and movie titles. Wide for the movie title on the reel.
- **Hanken Grotesk:** everything else, at 15 px or larger.
- Both fonts use the SIL Open Font License 1.1, which allows commercial use.

## Icons

We use Lucide icons. Import them only from `@shelfspace/ui/icons`, so the set stays small and easy to swap.

## Signature parts

- **Shelf:** posters stand on a glowing edge, with title, year, and score underneath. Never crop a poster.
- **Scene:** a film frame with a light beam and drifting dust. It fills the screen or most of it, and grows when its content needs more room.
- **Range dial:** a strip of numbers with a lit window that people can throw and stretch. Bars show where there is something to find.
- **Ticket:** a choice with a detail and a stub. The stub shows a plus, or a check when picked.
- **Spotlight:** one cover on a shelf edge, in its own light. Use it when there is no film frame.
- **Shelf grid:** shelves from wall to wall, for long lists.
- **Film strip:** frames between two rows of sprocket holes.
- **Reel:** a 3D wheel of posters that people can throw. It stops on one movie.
- **Film backdrop:** long strips of film that drift behind the sign-in pages. Code draws every frame, so no photo needs a license.
- **Ticket panel:** a form on a ticket with a torn edge, for pages with one task.
- **Lights down:** the page goes dark while a trailer plays. Never cover the YouTube player.

## Building blocks

Components use Ark UI for behavior, focus, and accessibility, and Tailwind for looks. The app has one dark theme, and Storybook uses it too.
Every component has a story, and stories with interactions run as tests in a real browser.

Lists of options use our select, never the browser's. It can also sit inside a sentence.

### API rules

- Name props and variants for what they do, not for movies or pages. Use `variant="media"`, not `variant="trailer"`.
- Use `variant` for looks, `value` or `checked` for state, and `onChange` for changes.
- Use neutral sample text in stories, such as "Save changes".
- Only the `cinema` group may use movie words. Its props still stay neutral, so books could use a shelf too.
- Leave page spacing and dividers to the app.
- Build form controls on `Field`, so their label, hint, and error work the same way.

Use `Table` for rows of facts with actions. It only shows rows, so sort and filter them on the server.

Admin pages use the same parts, but stay calm and dense. They have no dust, beam, or auto-moving effects.

## Gestures

- Every sideways row scrolls by touch and by mouse drag. Use `useDragScroll` for new ones.
- A thrown row keeps the speed of the hand, slows down, and stops at the start of an item. Motion calculates this.
- A press, the wheel, or a key stops a moving row at once.
- Use the `hovered` variant instead of `hover` inside these rows. Browsers pause `hover` while a row moves.
- A drag never counts as a click, so it cannot open a link by accident.
- Swiping a scene shows the next or previous frame. Vertical scrolling and zooming still work over it.
- Keep buttons or the keyboard as another way to do the same thing.

## Motion

- Animate only `transform` and `opacity`, in one animation loop per page. Short motions that follow a hand may run their own loop.
- The window of the range dial may also change its width, because it is one small element.
- Stop the loop when its section is off screen or the tab is hidden.
- Use fewer particles and no blur on phones.
- Show a still version for `prefers-reduced-motion`.
