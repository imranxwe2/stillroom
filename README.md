# Stillroom

Stillroom is a browser-based review room for comparing two cuts of a music video. The included 32-second silent animatic starts on a note about the title fading too quickly. Open **Compare** at 00:18.4, move the split, then mark the note fixed in V2.

[Try the live demo](https://stillroom-brown.vercel.app/)

## Run locally

Open `index.html` directly in a browser, or run `npm start` from this folder and open `http://127.0.0.1:4173`. There are no packages to install. `npm run check` checks the JavaScript syntax.

Use **Space** to play or pause and **Left** or **Right** to seek by a second when focus is outside a control. The timeline markers jump to notes. New notes and their resolution status are saved in this browser. Moment links carry the current time and cut. To send these links to other people, host the project on a static web host first.

## Design references

- [Dieter Rams on good design](https://www.vitsoe.com/us/about/good-design) informed the small set of playback, comparison, and review controls.
- [The Vignelli Canon](https://www.lars-mueller-publishers.com/vignelli-canon) informed the aligned columns, typography hierarchy, and spacing.

## Sample artwork

`assets/after-the-light.jpg` was created with the built-in ImageGen tool, then encoded as JPEG for the web.

> Create a single 16:9 widescreen cinematic film frame for a sophisticated editorial video review application called Stillroom. An isolated silhouette of a traveler carrying a small satchel in the lower middle of the scene, walking across mirror-like wet tidal flats in a remote desert landscape. Behind them monumental hazy mountains, a giant pale amber eclipsed sun above the horizon, a calm long horizontal cloud of dust, and an extraordinary textured rust and amber sky fading into near-black burgundy. High-end analog 35mm cinematography, subtle film grain, wide static shot, atmospheric landscape, moody rich copper and sepia color grade, strong center composition, restrained and believable natural light. The foreground reflections and wisps of sparse grass bring realism. Absolutely no text, no logos, no UI, no borders, no film bars. Full-bleed landscape artwork.
