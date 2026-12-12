# a letter for you

A little gift site: a message arrives, the envelope opens, there is a birthday page,
your song, a letter, and a wall of photos. It is built for a phone and looks best there.

Everything personal lives in **`config.js`**. You never need to touch the other files.

## Change the gift

Open `config.js` and edit:

| Field | What it is |
| --- | --- |
| `name` | the name shown big, in script |
| `eyebrow` | the small line above the name, e.g. `to the most beautiful person` |
| `birthday` | the small line under the name, e.g. `happy birthday, love` |
| `notification.*` | the fake message that arrives first: sender name, headline, the line on the envelope |
| `song.src` | your mp3, dropped next to `index.html` (default `20-song.mp3`) |
| `song.title`, `song.label` | the words above the cassette and on its label |
| `video.src` | optional: an mp4 of your own. Leave `""` to hide that part |
| `letter.greeting`, `letter.body`, `letter.signature` | the letter |
| `photos` | the photos. The first two come out of the envelope, all of them fill the wall |
| `collageTitle` | the heading over the photo wall (`\n` starts a new line) |
| `palette` | `"wine"`, `"midnight"`, `"rose"` or `"sage"` |

The letter text that ships with this template is a **sample, written for the template**.
Replace it with your own words. Do not paste someone else's private letter into a site you sell.

## Photos

Put your photos next to `index.html` (jpg or png, roughly portrait, 800px wide is plenty)
and list them in `config.js`:

```js
photos: ["us-1.jpg", "us-2.jpg", "us-3.jpg", "us-4.jpg"]
```

Two photos or eight both work.

## Colours

One line changes the whole mood:

```js
palette: "wine",   // deep wine, cream, muted gold
palette: "midnight", // ink blue, cream, soft gold
palette: "rose",   // dusty rose, warm cream, rose gold
palette: "sage",   // deep green, cream, old gold
```

You can also override any single colour under `theme`, for example `theme: { gold: "#d9c08a" }`.

## Hosting

The site is plain files, no build step. Push it to a repository and turn on
**Settings → Pages → Deploy from a branch → main / (root)**. That is all.

## Previewing one screen

Add `?view=hero`, `?view=song`, `?view=letter` or `?view=collage` to the address
to jump straight to that part while you are editing.
