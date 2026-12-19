# Ceylon Elegance

Upeksha & Sam · Two Worlds, One Love

Run `npm run dev` from the project root to preview the invitation at `/`. Next.js serves `public/index.html` and `public/assets/`. The paths below are relative to `public/`. For standalone hosting, upload these two items together.

## Edit the invitation

- Update dates, names, contacts, location, section visibility, RSVP settings, and both languages in `assets/config.js`.
- Edit the page structure in `index.html` and the design tokens in `assets/styles.css`.
- Keep `assets/wedding.ics` synchronized if you change the event dates. The interactive calendar link builds the download from the configuration. The file is its fallback.
- Keep the supplied music local. The project contains the provided recording of “A Thousand Years” with its original bytes. Confirm that you have permission for the intended public use before launching. Set `media.music` to `null` in the configuration to disable playback.
- Only HTTPS deployments should be used for live guest RSVP submissions. Web3Forms and the Google Sheets backup use the existing project destinations.

## Included artwork

The couple portrait and wedding illustration were converted from the supplied originals. The portrait is available in two sizes. The botanical artwork and paper texture were made specifically for the invitation. The SVG monogram, corner detail, envelope, seal, and icon set are located in `assets/art`. Font licenses are in `assets/fonts`, and the paper rustle is an original synthesized effect.

## Design references

[Bliss & Bone](https://blissandbone.com/resources/examples-of-wedding-websites) uses negative space and botanical framing to keep typography readable. [Kattone’s stationery collection](https://kattone.com/collections/summer) pairs sage envelopes with handmade ivory paper and small wax details. [Paperless Post](https://www.paperlesspost.com/wedding) treats the card, liner, and envelope as distinct surfaces. [Wedding Web Services](https://weddingwebservices.com/en/digital-invitation/designs) uses the sealed envelope to introduce the experience before presenting the logistics. Ceylon Elegance uses an original monogram and layered stationery, followed by a split portrait composition and open typographic sections.

## Generated assets

Built-in image generation was used for the two raster decoration sources below. The resulting artwork is saved as `assets/art/watercolor-jasmine.webp` and `assets/art/handmade-paper.webp`.

> Illustration-story, original fine-art watercolor botanical corner for bespoke Sri Lankan cross-cultural wedding stationery. Transparent isolated cutout. A graceful ascending asymmetric sprig of jasmine with small white five-petal blooms and cream buds, muted sage and olive tropical leaves, one small lotus bud in dusty cream, hand-painted luminous delicate watercolor. Fine small natural textures and a few brush edges, quiet heirloom botanical illustration; no black outlines. Diagonal composition from bottom left toward top right with generous transparent space around all edges, sparse airy branching, medium density; naturally pale highlights. Sage #899583, muted greens, warm white #FFFCF7. No frame, text, background, shadow, leaves touching edges, people or stationery objects.

> Photorealistic-natural editorial still life for a Sri Lankan luxury wedding invitation website, wide landscape 3:2. On fine warm pearl ivory handmade paper, arrange one pale blush white Sri Lankan lotus flower, a single quiet stem of tiny jasmine buds and two muted olive-sage leaves, with a folded corner of ivory linen; botanicals grouped toward the right and bottom with spacious negative space at left. Soft late-afternoon natural light from the top left, long delicate shadows, cream and champagne tones, subtle fine film grain, refined stationery art direction, realistic lotus petals and texture. Palette #FAF7F0 #E8DDCF #C6A36A #74806B #49392F, very restrained and luminous. No people, typography, objects other than botanical elements, linen and paper, no logos, no watermark.
