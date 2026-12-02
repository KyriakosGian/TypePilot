# Changelog

All notable changes to TypePilot are documented here.

## [1.4.2] - 2026-11-29

Published on the [Chrome Web Store](https://chromewebstore.google.com/detail/typepilot/ggbcehbgoodblpdpjgglbhfnkmjmhdcm).

### Fixed

- Keep the Fix button near the active end of selected text, including in wide fields and when the selection spans multiple lines.
- Measure native text selections using the field's layout and scroll position. Keep the control inside the viewport.
- Cover keyboard selection, pointer selection, multiline editors, and viewport edges in Chromium tests.
- Keep temporary browser test profiles outside the repository and do not leave diagnostic screenshots after runs.

## [Documentation] - 2026-10-22

- TypePilot 1.4.1 was published publicly on the [Chrome Web Store](https://chromewebstore.google.com/detail/typepilot/ggbcehbgoodblpdpjgglbhfnkmjmhdcm).
- Made the Store the primary installation route in README, project-page buttons, structured metadata, and GitHub release information. ZIP installation remains available for developers.
- Added migration instructions for existing unpacked installations and clarified how future Store updates differ from GitHub pushes/releases.
- Updated publication records and checks without changing the extension version, permissions, runtime code, or published ZIP.

## [1.4.1] - 2026-10-18

### Documentation and Checks

- Prepared the English Chrome Web Store listing, permission justifications, data-use disclosures, and private reviewer instructions for 1.4.1.
- Added an explicit submission checklist covering live tests, reviewer access, account-only fields, and current Google API eligibility and pricing terms.
- Added dependency-free checks for Store metadata, image dimensions, embedded credential patterns, exact runtime ZIP contents, and SHA-256 consistency. GitHub Actions runs these checks without uploading anything.
- Replaced unconditional free-Gemini marketing with accurate BYOK messaging and separate Google API pricing and eligibility disclosures across README, website, Settings, and GitHub About.
- Clarified independent Settings model-discovery requests, user-provided sensitive text, connection metadata, and actual in-memory cache retention in the privacy policy.
- Updated Settings disclosures and screenshots, and generated a separate 1.4.1 package. Writing actions and replacement logic are unchanged. The published 1.4.0 package remains intact.

## [1.4.0] - 2026-10-18

### Added

- Post for X action that corrects and rewrites text for the standard 280-character limit.
- Locally bundled official twitter-text parser for NFC, emoji, bare-domain links, and weighted character validation.
- Temporary Recovery backups containing the original editor text before each replacement.
- Recovery selector to copy any of the five original texts or clear all temporary backups.
- Copy result button for editors that cannot accept an automatic replacement.
- Configurable Fix shortcut: Ctrl+Shift+Y on Windows/Linux and Command+Shift+Y on macOS.
- Keyboard and pointer selection detection, including selections created without a mouse drag.
- Content-script support for editable fields inside matching iframe and about:blank frames.
- Automated Node regression tests, real unpacked-extension Chromium tests, and GitHub Actions regression checks.

### Changed

- Contenteditable detection now supports `plaintext-only`, inherited editable state, and more custom editors.
- Immutable request snapshots prevent old AI results from overwriting newer editor content.
- Saved contenteditable selections can be reconstructed after a rerender when the original editor text is unchanged.
- Replacement checks the entire resulting editor, including unselected text and paragraph boundaries.
- Browser-native restoration attempts recover rejected insertions without undoing unrelated user edits. Failed results remain available for copying.
- Post for X validates the complete post, preserves original links and mentions, and retries one invalid generation instead of clipping protected text.
- Concurrent Recovery writes are serialized. Oversized originals are rejected with a manual-copy fallback instead of silent truncation.
- Timeout and cancellation cover the entire response body, and request IDs are isolated by tab and frame.
- Updated README, website, privacy disclosures, neutral screenshots, and release package.

### Privacy

- Recovery retains at most five local session backups and clears them when the browser session ends.
- Recovery text is never sent to Gemini unless the user separately selects and submits it as a writing request.
- Recovery reads and deletion are restricted to the extension's Settings page.
- Surrounding text for X length validation stays inside the extension and is not sent to Gemini.

## [1.3.0] - 2026-07-22

### Added

- Translation target setting with 25 supported languages and English as the default.
- Dynamic Translate menu and result labels based on the selected target language.
- A restricted UI-settings message so content scripts can display the language without reading protected local storage.

### Changed

- Translation instructions now use the configured target language.
- Result cache keys now include the translation language.
- Settings, documentation, privacy disclosures, website, screenshots, and release package updated for configurable translation.

## [1.2.0] - 2026-07-20

### Added

- Split Fix control with a dropdown for Rewrite, Translate to English, Shorten, Formal tone, and Friendly tone.
- Single-result actions for faster responses and lower output-token usage.
- Gemini structured-output schema with a typed `result` field.
- Gemini 3.1 Flash-Lite and Gemini 3.5 Flash model choices when available to the user's API key.
- Personal dictionary for protected terms.
- Five-minute in-memory cache for identical requests.
- Request cancellation and one automatic retry for transient failures.
- Response-time and cache information in the request details panel.

### Changed

- API keys are sent through the `x-goog-api-key` header instead of the request URL.
- Model discovery now shows compatible text-generation models only and prioritizes current Flash models.
- Correction actions use lower temperature for more consistent results.
- Native-field replacement now uses the platform value setter for better React compatibility.
- Contenteditable replacement now prefers browser-native insertion to preserve editor behavior.
- The API key storage area is restricted to trusted extension contexts.
- Removed unused `activeTab`, `scripting`, and `tabs` permissions.
- Removed the external font request from the Settings page.

### Fixed

- Corrected model filtering for image, audio, live, embedding, and other incompatible models.
- Removed the incorrect third-result label from the previous multi-result interface.
- Retry now repeats the exact failed action and selected text.

## [1.1.0] - 2026-05-12

### Added

- Query information panel showing model and token usage.

### Fixed

- Shadow DOM selection support.
- Increased `maxOutputTokens` from 1024 to 4096.
- Clearer error when a response reaches the output-token limit.

## [1.0.0] - Initial release

- Floating Fix button for native and contenteditable fields.
- Corrected text, rewrite, and English translation results.
- Direct browser-to-Gemini BYOK communication.
- Live model picker and customizable system prompt.
- Stable error codes and manual retry support.
