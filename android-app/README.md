# PersianGPT Android

Native Android client built with Expo / React Native. It is a separate app under `android-app/`; it does not change the existing React/Vite website.

## Current functionality

- Persian-first right-to-left chat UI.
- Connects to the existing production Worker endpoint at `/api/chat`.
- Uses the same server-side model and system prompt as the website.
- Saves up to 30 recent conversations locally on the Android device using AsyncStorage.
- Handles loading, empty replies, provider errors, and offline/network failures.
- No API key or model credential is embedded in the Android application.

## Configuration

The default API base URL is the existing PersianGPT Worker URL:

`https://persiangpt.ca-ce15.workers.dev`

Override it at build time with `EXPO_PUBLIC_API_BASE_URL` if the production domain changes.

## Local development

Requires Node.js 22 and Android Studio / Android SDK for a local emulator or device.

```bash
cd android-app
npm install
npx expo start
```

For a local Android build:

```bash
npx expo prebuild --platform android
npx expo run:android
```

## CI APK build

The repository workflow `.github/workflows/android-apk.yml` generates the native Android project, builds a release APK, and uploads it as a GitHub Actions artifact. The APK can then be downloaded from the workflow run. The workflow does not publish to any app store automatically.

## User-facing legal pages

- Privacy notice: https://persiangpt.ca-ce15.workers.dev/privacy.html
- Terms of use: https://persiangpt.ca-ce15.workers.dev/terms.html
- These are initial disclosures for the current anonymous MVP and require legal review before commercial launch.

## Monetization planning

The account, entitlement, and dual-market billing architecture is documented in [`docs/MONETIZATION_ROADMAP.md`](../docs/MONETIZATION_ROADMAP.md). No account, payment, or subscription functionality is currently implemented.

## Store release

- Android application ID: `com.afiruzan.persiangpt`
- Initial version: `1.0.0` (versionCode 1)
- Store targets: Google Play and Iranian Android stores.
- Store listing, developer accounts, signing ownership, privacy disclosures, and store review remain separate release requirements.
- No payment or subscription UI is included in this initial client because the backend currently has no account, wallet, or payment implementation.

## Known scope limits

- Chat history is local to this Android installation; it is not synchronized with the website.
- Authentication and paid entitlements are not implemented yet.
- The current backend is anonymous and rate-limited approximately by IP.
- A successful Android build does not by itself prove a successful live model request or store approval.
