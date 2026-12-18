# Persian Tweet Card

Turn a tweet into a Persian Instagram post with Droid Arabic Naskh, cyan code rain and amber highlights.
Codex handles source checking, translation, caption writing and hashtag suggestions while Chromium renders the card.

## Install

With Node 20+, npm and curl available, run these commands in a terminal.

```sh
git clone https://github.com/prp-e/persian-tweet-card.git ~/.codex/skills/persian-tweet-card
cd ~/.codex/skills/persian-tweet-card
npm install --no-save --package-lock=false playwright
npx playwright install chromium
```

Open a new Codex chat and replace the placeholder with a public tweet link.

> Use $persian-tweet-card on <tweet-url> and give me the PNG, a Persian caption and four hashtags.

For an existing image, attach it and ask for just the caption or hashtags.

## Rendering a translation

Save this example as input.json in a working directory.

```json
{"name":"Example","handle":"example","paragraphs":["کدوم کار رو به مدل روی لپ‌تاپتون می‌سپرید؟"],"cyan":"مدل"}
```

```sh
node ~/.codex/skills/persian-tweet-card/scripts/render.cjs input.json post.png
```

The first render caches [Droid Arabic Naskh from Android](https://android.googlesource.com/platform/frameworks/base/+/android-4.4_r1/data/fonts/DroidNaskh-Regular.ttf) after a SHA-256 check.
Use a system font with Japanese glyphs for the background rain.
The renderer accepts local input and never publishes to Instagram.
