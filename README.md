<div align="center">
  <img src="./store-assets/small-promo-440x280.png" width="440" alt="TypePilot Chrome Web Store promo"/>
  <h1>TypePilot - AI Writing Assistant</h1>
  <img src="https://img.shields.io/badge/version-1.4.2-6c63ff?style=flat-square" alt="Version 1.4.2"/>
  <img src="https://img.shields.io/badge/manifest-v3-blue?style=flat-square" alt="Manifest V3"/>
  <img src="https://img.shields.io/badge/powered%20by-Gemini-orange?style=flat-square" alt="Powered by Gemini"/>
  <a href="https://chromewebstore.google.com/detail/typepilot/ggbcehbgoodblpdpjgglbhfnkmjmhdcm"><img src="https://img.shields.io/badge/Chrome_Web_Store-Available-4285f4?style=flat-square" alt="Available on the Chrome Web Store"/></a>
  <br/><br/>
  <a href="https://kyriakosgian.github.io/TypePilot/">Website</a> ·
  <a href="https://chromewebstore.google.com/detail/typepilot/ggbcehbgoodblpdpjgglbhfnkmjmhdcm">Install from Chrome Web Store</a> ·
  <a href="https://github.com/KyriakosGian/TypePilot/releases">Releases</a>
</div>

TypePilot is a Chrome extension for correcting and improving work-related writing with Google Gemini and your own API key. Select text in a supported editable field, then fix spelling and grammar in one click or rewrite, translate, shorten, and adjust the tone.

TypePilot uses your own Google Gemini API key and communicates directly from the browser to Google. There is no TypePilot backend or intermediate proxy.

Version 1.4.2 is publicly available on the [Chrome Web Store](https://chromewebstore.google.com/detail/typepilot/ggbcehbgoodblpdpjgglbhfnkmjmhdcm).

The extension is free. Google API access is separate and is not guaranteed to be free. Google's current terms require users to be 18 or older, professional or business use, and supported regions. API clients made available in the EEA, Switzerland, or the UK require Paid Services, meaning an API project with an active billing account under those terms. Check the [Gemini API terms](https://ai.google.dev/gemini-api/terms), [available regions](https://ai.google.dev/gemini-api/docs/available-regions), and [pricing](https://ai.google.dev/gemini-api/docs/pricing) for your project before use.

## What's New in 1.4.2

- Fix now appears near the active end of selected text in wide fields and multiline editors.
- The update does not change permissions, settings, or the Gemini integration.

## What's New in 1.4.1

- Clear separation between the free extension and Google's API costs and eligibility requirements.
- More precise privacy disclosures for model discovery, local editor handling, and in-memory cache retention.
- Complete Chrome Web Store listing, submission instructions, and repeatable package checks.
- Updated Settings disclosures and screenshots. Writing actions and replacement behavior remain unchanged from 1.4.0.

## What's New in 1.4.0

- Create polished standard X posts that fit the 280-character limit, preserve links and mentions, and use up to two relevant hashtags.
- The bundled official twitter-text parser validates the complete post, including unselected text, Unicode, emoji, and bare-domain links. Invalid generations receive one corrective attempt, never a blind URL-cutting fallback.
- The original editor text is saved temporarily before replacement, with the latest five backups available in Settings under Recovery.
- Selection detection now works with pointer and keyboard selection in more contenteditable editors and matching iframe fields.
- Immutable snapshots block replacement if the original editor changed while Gemini was working. The entire resulting editor is checked after insertion.
- Use Copy result for manual pasting, or Ctrl+Shift+Y (Command+Shift+Y on Mac) to invoke Fix from the keyboard.

## Writing Actions

| Action | Result |
|---|---|
| Fix | Corrects spelling, grammar, punctuation, and syntax while preserving meaning and language. |
| Rewrite | Improves clarity, flow, and natural phrasing. |
| Translate to selected language | Produces a natural translation in the configured target language while preserving facts and formatting. |
| Shorten | Makes the text more concise without removing essential information. |
| Post for X | Creates a polished post within the standard 280-character limit, preserving links and mentions. |
| Formal tone | Rewrites the text in a clear, professional tone. |
| Friendly tone | Rewrites the text in a warm, natural tone. |

## Features

- One-click correction with six additional actions in the dropdown.
- Post for X with weighted character validation, URL-aware length handling, and up to two relevant hashtags.
- Configurable translation target with 25 supported languages and English as the default.
- Structured JSON responses enforced through the Gemini API schema.
- Compatible Gemini model picker, including Gemini 3.1 Flash-Lite and Gemini 3.5 Flash when available.
- Custom writing instructions shared by all actions.
- Personal Dictionary with one protected term per line.
- Result caching, cancellation, and automatic transient-error retry.
- Model, token usage, response time, and cache details in the information panel.
- Support for standard inputs, textareas, more contenteditable editors, Shadow DOM fields, keyboard selection, and matching iframe fields.
- Temporary Recovery backups for the five most recent replacements in the current browser session.
- Clipboard changes happen only when you explicitly choose Copy result or Copy Original.
- Local settings storage and direct browser-to-Google requests.

## Installation

### Chrome Web Store (recommended)

1. Open [TypePilot on the Chrome Web Store](https://chromewebstore.google.com/detail/typepilot/ggbcehbgoodblpdpjgglbhfnkmjmhdcm) in desktop Chrome.
2. Select **Add to Chrome**, then confirm **Add extension** after reviewing the permissions.
3. Pin TypePilot from Chrome's Extensions menu.
4. Open TypePilot Settings and configure your own Gemini API key as described below.
5. Refresh the website tabs where you want to use TypePilot.

The Store installation does not require ZIP extraction or Developer mode.

### Switching from an unpacked installation

Copy any Recovery text you want to keep before disabling the unpacked copy.
Keep your API key and preferred settings available privately, then disable the
unpacked TypePilot in `chrome://extensions/`. Install the Store version and
configure its Settings again. Do not assume settings transfer between the two
installations, and avoid running both copies on the same pages.

### Manual installation (developers)

1. Download the [TypePilot 1.4.2 developer ZIP](release/TypePilot-v1.4.2.zip).
2. Extract the downloaded ZIP file.
3. Open `chrome://extensions/` in Chrome.
4. Enable Developer mode.
5. Select Load unpacked.
6. Choose the extracted TypePilot folder.
7. Pin TypePilot to the Chrome toolbar.

## Configuration

1. Open TypePilot Settings from the toolbar icon.
2. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/app/apikey).
3. Enter the key in TypePilot.
4. Choose an available Gemini text model.
5. Choose the target language used by the Translate action.
6. Optionally customize the writing instructions and Personal Dictionary.
7. Save the settings.
8. Reload any website tabs that were open before the extension was installed or updated.

Gemini 2.5 Flash-Lite remains the compatibility fallback. Gemini 3.1 Flash-Lite is optimized for speed, while Gemini 3.5 Flash is intended for higher-quality output when those models are available to the API key.

## Usage

1. Select text inside a supported editable field.
2. Click Fix for immediate correction.
3. Open the arrow on the right to choose Rewrite, Translate to your configured language, Shorten, Post for X, Formal tone, or Friendly tone.
4. Click the returned result to replace the selected text.
5. Open the information icon to view the model, token usage, response time, and cache status.

You can invoke Fix with Ctrl+Shift+Y on Windows/Linux or Command+Shift+Y on Mac. Customize a conflicting shortcut at `chrome://extensions/shortcuts`.

If the editor changed or rejects an insertion, keep the new draft and use **Copy result** to paste manually. In Settings, open **Recovery**, select any of the five backups, and choose **Copy Original**. Editors over 100,000 characters use manual copying because a complete Recovery backup cannot be guaranteed within the supported limit.

Chrome system pages, the Chrome Web Store, closed Shadow DOM editors, and editors that do not expose browser text selections are not supported. Matching iframe fields are supported when Chrome permits script injection. Compatibility with a site's live editor can change independently of this extension.

## Development and Tests

The extension remains plain JavaScript and CSS with no runtime build or dependency installation.

- Run `node --test tests/regression.test.cjs` for storage, validation, timeout, cancellation, and shortcut regression tests.
- Run `node scripts/check-store.cjs` for read-only Store listing, image, package-content, and checksum checks.
- Run `node tests/browser.cjs` with Playwright and its Chromium available for real unpacked-extension editor tests. `TYPEPILOT_PLAYWRIGHT` can point to an existing Playwright package and `PLAYWRIGHT_BROWSERS_PATH` to its browser cache.
- Set `TYPEPILOT_CAPTURE=1` when running the browser suite to regenerate the five neutral store screenshots after the checks pass.
- GitHub Actions runs both the regression suite and Chromium editor checks on pushes and pull requests.
- Run `powershell -File scripts/package.ps1` on Windows (or `pwsh -File scripts/package.ps1`) to regenerate the extension-only ZIP and checksums.

Browser tests use a temporary profile and mocked Gemini responses. They do not use personal browser data or make live Gemini requests. They test representative editors, not signed-in X, Gmail, or WordPress accounts.

## Privacy

The API key, selected model, translation language, writing instructions, and Personal Dictionary are stored in `chrome.storage.local`. Recovery keeps up to five original editor backups in `chrome.storage.session` until the browser session ends. Access is restricted to trusted extension contexts when supported by Chromium.

Selected text and relevant writing settings are sent directly to Google for a user-requested writing action. Settings also sends the API key to Google for model discovery, without editor text or writing instructions. No TypePilot backend or intermediate proxy receives them. Cached results can be reused for five minutes, but expired entries can remain in service-worker memory until lookup, eviction, settings changes, or worker termination. Google's handling of API content depends on its terms and plan. Do not submit sensitive content to unpaid Gemini services.

Read the full [TypePilot Privacy Policy](PRIVACY.md).

## Chrome Web Store and Future Updates

TypePilot 1.4.2 is [published publicly on the Chrome Web Store](https://chromewebstore.google.com/detail/typepilot/ggbcehbgoodblpdpjgglbhfnkmjmhdcm).
The English [listing text](store-assets/STORE-LISTING.md) and
[submission guide](store-assets/SUBMISSION.md) cover descriptions, images,
permission justifications, data disclosures, and private reviewer instructions.
They remain reference material for future submissions, not a substitute for
checking the live Store status or Google's current requirements.

Future runtime changes require a higher version, a new tested package, and an
update submitted to the same Store item. A GitHub push or GitHub release alone
does not update the Store version. Support and bug reports belong in
[GitHub Issues](https://github.com/KyriakosGian/TypePilot/issues), without API
keys or private draft text.

## Credits

- Created by [KyriakosGian](https://github.com/KyriakosGian)
- Website: [kyriakosgian.github.io/TypePilot](https://kyriakosgian.github.io/TypePilot/)
- Supported by [ProCreta.gr](https://procreta.gr)

See [CHANGELOG.md](CHANGELOG.md) for the version history.
