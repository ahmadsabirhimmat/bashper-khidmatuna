# Bashper Khidmatuna — mobile app

The Android app for citizens: a trilingual (English, Pashto, Dari) emergency
and essential services directory for Kandahar.

Part of the [Bashper Khidmatuna](../README.md) project. Read the root README for
the full setup, architecture, and API reference.

## What it does

- 8 service categories and 17 Kandahar districts.
- Search by name, organisation, district, or phone number.
- Call a service with the real phone dialer (`tel:`), send an SMS, copy, or
  share the contact.
- 119 (police) and 102 (ambulance) are bundled in the app, so they work offline
  and without an account.
- Email and Google sign-in. The full directory needs a signed-in account.
- Favourites stored on the device.
- Account edit and account deletion.
- Light and dark theme.
- Cached directory, so the last data is still readable when the network fails.

## Stack

Expo SDK 57, React Native 0.86, React 19, Expo Router, TypeScript, NativeWind 4
with Tailwind CSS 3.4, AsyncStorage.

## Run it

```bash
cp .env.example .env     # set EXPO_PUBLIC_API_URL to your computer's LAN address
npm install
npm start                # then press "a" for Android, or scan the QR code
```

A phone cannot reach `localhost`. Use the LAN address of the computer that runs
the API, for example `http://192.168.1.10:4000`.

| Command | What it does |
| --- | --- |
| `npm start` | Expo development server |
| `npm run android` | Expo with the Android emulator |
| `npm run ios` | Expo with the iOS simulator |
| `npm run web` | Expo in the browser |
| `npm run lint` | `expo lint` |
| `npm run build:apk` | EAS build, preview profile (APK) |
| `npm run build:aab` | EAS build, production profile (App Bundle) |
| `npm run build:ios` | EAS build, production profile (iOS) |

## Environment

| Variable | Purpose |
| --- | --- |
| `EXPO_PUBLIC_API_URL` | API origin. LAN address in development, HTTPS in release |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | Google web client ID for native sign-in |
| `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID` | Optional Android client ID |

Never put a client secret in `EXPO_PUBLIC_*`. Those values are readable in the
app bundle.

Google sign-in needs a development build or a store build. Expo Go cannot show
the in-app Google account list.

## Code layout

| Path | Holds |
| --- | --- |
| `app/` | File-based routes (Expo Router) |
| `src/screens/` | Screen components |
| `src/context/AppContext.tsx` | Auth, directory cache, favourites, language, theme |
| `src/services/` | API, auth, call, and native Google helpers |
| `src/utils/constants.ts` | API URL, categories, districts, hotlines, translations |
| `src/components/` | Shared UI |

## Release

`app.json` holds the version and `versionCode`. Increase both for every store
release. `eas.json` sets the API URL per build profile and submits to Google
Play's internal track.
