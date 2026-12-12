# Carding — Interactive Watercolor Wedding Invitation

A zero-build, scroll-driven coastal watercolor wedding invitation web app. Scrolling unseals a textured blush envelope on the waves, reveals painted storybook scenes with falling frangipani blossoms, plays an optional synthesized acoustic guitar and bansuri flute soundtrack, exports `.ics` calendar events, and includes a customizable share-link builder (`?invite=...&guest=1`).

## Features

- **Scroll-Driven Storybook (`engine/scrollcraft.js`)**: Continuous scroll-scrubbed envelope opening (`#scene-envelope`), ink-wipe typography reveals, parallax painted layers, pinned couple & venue scenes, and background color drift across acts.
- **Ceremony Schedule & Calendar Export**: Three customizable celebrations inside a perforated postage-stamp card with per-event and combined `.ics` downloads.
- **Venue Card**: Hanging scalloped teal & gold-dotted card with Google Maps link, copy-address action, attire, and arrival details.
- **Interactive RSVP & Wishes Wall**: Saves guest responses locally in `localStorage`, updates the Blessings & Wishes wall, and generates pre-filled **Send via WhatsApp** and **Send via Email** links.
- **Personalize & Share Link Drawer**: Edit couple names, opener, wedding date/time, story quote, events, venue, WhatsApp number, and RSVP email—encoded directly into a shareable `?invite=...&guest=1` URL with no backend required.
- **Synthesized Ambient Soundtrack (`audio.js`)**: Web Audio API acoustic arpeggio and bansuri flute melody with reverb and a mute/play toggle.

## Project Structure

- `index.html` — Semantic 7-act storybook markup and customize drawer
- `styles.css` — Watercolor paper textures, envelope 3D fold, stamps, scalloped borders, and responsive layout
- `app.js` — URL `?invite=` encoder/decoder, gentle wheel damping, countdown, `.ics` export, RSVP handling, and drawer state
- `audio.js` — Web Audio API acoustic guitar and bansuri synthesizer
- `illustrations.js` — Dotted `WELCOME` namaste seal and falling frangipani SVG blossoms
- `engine/scrollcraft.js`, `engine/scrollcraft.css` — Scroll-Craft timeline and cue runtime
- `assets/` — Painted 9:16 gouache scene illustrations and cotton paper texture

## Local Preview

Because `app.js` uses ES modules, serve the folder over HTTP:

```bash
python -m http.server 4173
```

Then open `http://localhost:4173/`.

## Deployment

This project is pure static HTML, CSS, and JavaScript with no build step:

- **Cloudflare Pages / GitHub Pages / Netlify**: Point the deploy root at `/` with no build command and output directory `/`.
- **Customize Defaults**: Either edit details via **Personalize Invite** in the UI to generate a `?invite=...&guest=1` link, or update `DEFAULT_CONFIG` in `app.js`.
