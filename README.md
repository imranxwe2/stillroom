# Stillroom · Video comparison and timestamped review notes

**[Open the interactive demo](https://stillroom-brown.vercel.app/)** · [Run locally](#run-locally)

Stillroom is a browser-based video review demo. Compare two edits of a 32-second silent animatic, leave feedback on a specific frame and track which notes have been resolved.

[![After the Light — a traveler on a tidal flat beneath an eclipsed sun](assets/after-the-light.jpg)](https://stillroom-brown.vercel.app/)

## Try the split view

1. Open **Compare** at **00:18.4** to see the note about the title fading too quickly.
2. Drag the split across the frame to compare the two cuts.
3. Mark the note fixed in V2. Copy a moment link to share the time and cut. Notes stay in your browser.

## Run locally

Open `index.html` directly in a browser, or run `npm start` from this folder and open `http://127.0.0.1:4173`. There are no packages to install. `npm run check` checks the JavaScript syntax.

Use **Space** to play or pause and **Left** or **Right** to seek by a second when focus is outside a control. The timeline markers jump to notes. New notes and their resolution status are saved in this browser. Moment links carry the current time and cut. To send these links to other people, host the project on a static web host first.

## Design references

- [Dieter Rams on good design](https://www.vitsoe.com/us/about/good-design) informed the small set of playback, comparison, and review controls.
- [The Vignelli Canon](https://www.lars-mueller-publishers.com/vignelli-canon) informed the aligned columns, typography hierarchy, and spacing.

<details>
<summary>Sample artwork and generation prompt</summary>


`assets/after-the-light.jpg` was created with the built-in ImageGen tool, then encoded as JPEG for the web.

> Create a single 16:9 widescreen cinematic film frame for a sophisticated editorial video review application called Stillroom. An isolated silhouette of a traveler carrying a small satchel in the lower middle of the scene, walking across mirror-like wet tidal flats in a remote desert landscape. Behind them monumental hazy mountains, a giant pale amber eclipsed sun above the horizon, a calm long horizontal cloud of dust, and an extraordinary textured rust and amber sky fading into near-black burgundy. High-end analog 35mm cinematography, subtle film grain, wide static shot, atmospheric landscape, moody rich copper and sepia color grade, strong center composition, restrained and believable natural light. The foreground reflections and wisps of sparse grass bring realism. Absolutely no text, no logos, no UI, no borders, no film bars. Full-bleed landscape artwork.


</details>
