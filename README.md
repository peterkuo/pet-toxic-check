# Pet Safe Foods

> **Planned Live URL:** `https://peterkuo.github.io/pet-toxic-check/` (pending initial GitHub Pages publication)
> **Directory:** `https://peterkuo.github.io/webApps/`
> **Version:** `v001 · Beta`

Fast, offline-first reference to check whether **240+ common foods, snacks, drinks, seasonings, and household plants** are safe, caution-level, or toxic for **dogs and cats**—with independent ratings for each species.

## Key Features

- **Instant offline search** across English, Traditional Chinese, Simplified Chinese aliases, colloquial names, and symptoms (e.g., `grapes`, `onion`, `xylitol`, `avocado`, `百合`, `嘔吐`).
- **Separate Dog & Cat traffic-light ratings** (Safe / Caution / Toxic / Emergency) paired with distinct SVG icons and colorblind-safe high-contrast palettes.
- **Emergency action card ("Ate it already?")** outlining 4 immediate first-aid steps without DIY vomiting myths or unverified dosage guesses.
- **Bilingual food detail sheet** with preparation tips, symptoms, one-tap plain-text summary copy, and shareable query link.
- **Local bookmarks & JSON backup** stored strictly on-device with one-click export, import, and clear controls inside Help.
- **Single-file offline HTML (`offline.html`)** bundling the entire 240-entry database with zero runtime CDN requests (`Ctrl+S` / `⌘S`).

## Platforms & Add to Home Screen

Works in modern desktop and mobile browsers (phones, tablets, desktops; responsive down to 390px and RTL-safe).

- **iPhone / iPad (Safari):** Tap **Share** → **Add to Home Screen** → **Add**.
- **Android (Chrome):** Open **⋮** → **Install** or **Add to Home screen**.

## Offline Scope & Updates

- **Browser visits** check for updates automatically when online.
- **Installed Home Screen apps** stay pinned until you tap **Check for updates and install** inside Help (`?`).
- **Downloaded offline HTML** never auto-updates; re-download to get a newer release.

## Languages (Beta)

- `v001 · Beta` ships full **English** and **Traditional Chinese (`zh-TW`)** UI and 240-item toxicology guidance, plus all 18 localized directory names in `tools/directory-names.json`.
- Remaining 16 locales retain translated app shell controls with English fallback for food entries during Beta, pending full localization prior to removing the `Beta` tag.

## Privacy & Analytics

- Zero accounts, zero ads, zero tracking cookies, zero uploads. Bookmarks and language preference stay in local browser storage.
- On the public GitHub Pages URL (`https://peterkuo.github.io/pet-toxic-check/`), anonymous online page views are counted once via the [GoatCounter](https://www.goatcounter.com/help/pixel) endpoint (`https://taione.goatcounter.com/count`, path `/pet-toxic-check/`). Search queries, bookmarks, URL parameters, local previews, and downloaded `offline.html` files are never sent.

## Disclaimer & Limitations

Compiled from general veterinary toxicology consensus (ASPCA Animal Poison Control, Merck Veterinary Manual, FDA, AVMA). Quick reference only—individual pets vary by weight, age, medical history, and dose consumed. Never substitute this tool for professional veterinary advice.

## Development

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author & License

I write under the pen name **TaiOne**, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

Licensed under the [MIT License](LICENSE). © 2026 TaiOne.
