# Dawnward

A roguelike deck builder in TypeScript and React. The battle engine is in `src/engine` and the React UI is in `src/user-interface`. See README.md for the scripts. Run `npm run lint`, `npm run typecheck` and `npm run test:run` before you open a PR.

The math lives in `src/math`, apart from the engine and the interface; see "The math" in README.md. Keep it that way.

## Buttons

Every button shares one language. `npm run lint` and `buttonStyles.test.ts` enforce it.

- **Use `<GameButton>`** (`src/user-interface/game-button.component.tsx`) for every button. Don't write a raw `<button>`. Its look comes from the variant and size, and its `className` is only for placing or sizing it.

| Variant | Use it for | Examples |
| --- | --- | --- |
| `primary` | The one gold call to action on a screen | Continue, Start run, Victory's button (Defeat's is standard: gold reads as a win) |
| `standard` (default) | Everything else | Back, Cancel, Delete, Skip, View deck, End Turn |
| `danger` | Confirming something that can't be undone | Yes, delete. Yes, remove a card. |
| `icon` | A round button with one icon and an `aria-label` | Music, info, every dialog's close |
| `toggle` | One choice of a set, with `pressed` | Sort by |

Sizes are `small` (status bars and headers), `medium` (the default) and `large` (a screen's main action).

- **States:**
  - Hover lightens the button and glows, and may lift it a little.
  - Pressing darkens it and nudges it down.
  - A selected toggle shows a check mark and a yellow edge.
  - Disabled shows the plain cursor. Dashed edges mean "not available" or "empty", so don't use dashes for anything else.
- **Keyboard focus is one ring.** `focus-ring.css` draws it on `:focus-visible` for every button, link and input. It is never drawn on hover.
  - Don't write `:focus` or `outline` rules. To suit a screen, set `--focus-ring-color`, `--focus-ring-width` or `--focus-ring-offset` instead. The map uses its ink red and the tavern uses lamplight.
  - Never give `:hover` and `:focus-visible` the same rule.
  - The ring reaches 6px outside a button. Inside a scrolling container (`overflow: auto`), pad the container by at least that much, plus any lift, or the ring gets clipped. A matching negative margin keeps the layout where it was.
- **Skins:** a screen can reskin all its buttons with the `--btn-*` tokens, as `.wood-buttons` does for the tavern screens.
- **Accepted one-offs** keep their own look but still get the shared focus ring:
  - the title screen's Start plaque
  - hero cards
  - empty save slot tiles
  - map nodes
  - campfire choices
  - reward cards
  - deck viewer pick cards
  - a duo's crest in the deck viewer, which flips their cards

  A new one-off needs a good reason. Mark it with `// eslint-disable-next-line no-restricted-syntax -- one-off: <why>`.
- **Cascade layers:** `App.css` declares `@layer reset, buttons`. The shared button look sits in the `buttons` layer, so any component rule outside a layer wins over it without a specificity fight.

## Overlays and focus

- **Every overlay uses `useModal`** (`src/user-interface/useModal.ts`). That includes dialogs and full-screen screens on top of another, like the deck viewer, the credits and Victory/Defeat. It does four things:
  - It makes everything behind the overlay inert.
  - It moves focus in when the overlay opens, and back where it was when it closes.
  - If the overlay can be closed, Escape closes it, and so does keyboard focus landing outside it.
  - A click elsewhere, such as on the music button, doesn't close it.
- **Kept above overlays:** mark an element with `ABOVE_OVERLAY_ATTRIBUTE` to keep it usable above every overlay. The music button and the time travel panel (a dev-only tool, so a finished battle can be rewound) are marked this way.
- **Focus the game moves on its own** uses `focus({focusVisible: false})`, or `quiet: true` on `useModal`. Examples are the first map node on arriving at the map, and the Victory/Defeat button. The browser keeps the ring off until the player uses the keyboard.
- **The info button is only on the title screen.** The full screen and music buttons are on every screen, in that order in the top right corner. Full screen is left out where the browser has none, such as Safari on iPhone.

## Fonts

There are two tokens in `src/index.css`:

- `--font-ui` (system sans) is for everything you read or press, buttons included.
- `--font-display` (Georgia) is for screen titles, the game's name and the Start plaque.

Don't add other fonts.
