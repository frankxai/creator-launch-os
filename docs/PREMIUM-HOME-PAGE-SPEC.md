# Creator Launch OS — premium home page specification

## Outcome

Deliver one complete, verifiable customer path on GenCreator Territory B (`#fbf9f5` uncoated paper, `#221f1b` charcoal ink, `#c8322a` spot crimson):

`Discovery (/) → 10-minute free proof (/proof) → 4-field priceBand waitlist (/kit) → HMAC rehearsal receipt (< 60 min)`

## Product truth

- The hero specimen pairs a commissioned Territory B editorial still life (`public/images/launch-desk-still-life.webp`) with the real HMAC rehearsal sequence (`LaunchConsole`).
- Every file listed on `/` and `/kit` reflects an actual artifact on disk (`commercial/kit/`, `public/delivery-proof/`, `public/exports/figma/`).
- The repository runs with zero secrets (`pnpm verify` passes with zero environment variables).
- `/api/waitlist` and `/api/commerce/*` fail closed (`503`) unless storage and commerce credentials are explicitly configured.
- The activation event remains `delivery_opened`; page views and checkout clicks are supporting signals only.

## Design direction (GenCreator Territory B)

- Light uncoated paper (`#fbf9f5`), laid paper (`#f4f0e7`), warm charcoal ink (`#221f1b`), hairline rule (`#d5cfc2`), and spot crimson (`#c8322a` / AA `#9f231d`).
- Paper and ink carry at least 90% of each composition; crimson registers edition, source, or state once per object.
- Instrument Serif for display and edition headlines; Instrument Sans for reading, controls, and evidence; IBM Plex Mono restricted to SKUs, hashes, timestamps, and CLI commands.
- Sentence case everywhere; zero uppercase display labels, zero dark-mode hero defaults, zero indigo/neon blobs, zero floating glass pills.
