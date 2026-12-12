# Design system

A dark movie theater with a library inside. Public and admin pages share the same colors, type, and components.
The user approved this direction on 2026-12-12, based on design drafts. No code exists yet.

## Colors

| Name | Value | Use |
| --- | --- | --- |
| Room | `#0a0908` | Page background |
| Panel | `#1b1713` | Grouped content |
| Control | `#26211c` | Inputs and quiet buttons |
| Line | `#3a332c` | Dividers |
| Screen light | `#f6efe2` | Text and selected options |
| Dim | `#b9ad9c` | Secondary text |
| Projector | `#ffb23e` | Main action, shelf edge, ratings, and links |

Each movie also has one glow color. It appears only as light, never as a page background.

## Type

- **Anybody:** condensed and uppercase for page and movie titles. Wide for the movie title on the reel.
- **Hanken Grotesk:** everything else, at 15 px or larger.
- Both fonts need a license check through the add-dependency skill before we ship them.

## Signature parts

- **Shelf:** posters stand on a glowing edge, with title, year, and score underneath. Never crop a poster.
- **Scene:** a wide film frame with a light beam and drifting dust.
- **Film strip:** frames between two rows of sprocket holes.
- **Reel:** a 3D wheel of posters that people can throw. It stops on one movie.
- **Lights down:** the page goes dark while a trailer plays. Never cover the YouTube player.

Admin pages use the same parts, but stay calm and dense. They have no dust, beam, or auto-moving effects.

## Motion

- Animate only `transform` and `opacity`, in one animation loop per page.
- Stop the loop when its section is off screen or the tab is hidden.
- Use fewer particles and no blur on phones.
- Show a still version for `prefers-reduced-motion`.
