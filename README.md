# Cross-Platform Mobile Notes Test Framework (Appium + Cucumber + TypeScript)

## Overview

This repository provides a scalable, cross-platform mobile UI test automation framework using **Appium 2**, **WebdriverIO v9**, **Cucumber (BDD)**, and **TypeScript**. It runs automated end-to-end scenarios against the **Notes** app on both **iOS** (lightweight UIKit `NotesApp.app` compiled for Xcode iOS Simulators, with `IOS_BUNDLE_ID=com.apple.mobilenotes` override for real iOS devices) and **Android** (Fossify Notes, `org.fossify.notes`, with custom APK override support).

It features a **pluggable execution provider architecture** supporting:
- **Local runs** on macOS iOS Simulators and Android Emulators
- **Zero-secret GitHub Actions CI matrix** (`macos-15` iOS Simulator + `ubuntu-latest` KVM-accelerated Android Emulator)
- **Cloud real-device farms** (**BrowserStack App Automate**, **Sauce Labs**, **AWS Device Farm**) via `EXECUTION_TARGET`

For an architectural comparison and why **Firebase Test Lab** is not used directly for Appium (unsupported + deprecated with shutdown on September 30, 2027), see [docs/DEVICE_FARM_ARCHITECTURE.md](docs/DEVICE_FARM_ARCHITECTURE.md).

---

## Project Structure

```text
├── .github/workflows/
│   ├── mobile-tests.yml         # PR/push/manual matrix for Android Emulator, iOS Simulator & Cloud Farms
│   └── versioning.yml           # Validation gate & main branch semantic tag bump
├── config/
│   ├── apps.ts                  # Default Notes app IDs & APK resolution
│   ├── provider.factory.ts      # Selects local, CI, BrowserStack, Sauce Labs, or AWS Device Farm
│   ├── types.ts                 # Shared provider & platform types
│   └── providers/               # Pluggable W3C Appium 2 capability builders
├── docs/
│   └── DEVICE_FARM_ARCHITECTURE.md
├── features/
│   ├── notes.feature            # Cross-platform Notes scenarios (@notes, @smoke)
│   └── sample.feature           # Legacy sample template (@sample)
├── pages/
│   ├── notes.page.interface.ts  # Shared Cross-Platform Notes POM contract
│   ├── ios-notes.page.ts        # Apple Notes (XCUITest) implementation
│   ├── android-notes.page.ts    # Fossify Notes (UiAutomator2) implementation
│   └── notes.page.factory.ts
├── scripts/
│   ├── download-android-notes-apk.js
│   └── generate-report.js
├── step-definitions/
│   └── notes.steps.ts
├── support/
│   ├── hooks.ts                 # Lifecycle + failure screenshot attachments
│   └── world.ts                 # Isolated per-scenario CustomWorld
└── tests/
    └── provider.factory.test.ts # Unit tests for provider & POM factories
```

---

## Setup Instructions

1. **Install Dependencies**

   ```sh
   npm ci
   ```

2. **Install Appium Drivers**

   ```sh
   npx appium driver install xcuitest@9.10.5
   npx appium driver install uiautomator2@4.2.9
   ```

3. **Prepare Notes Apps for Local Runs**

   For **Android** (downloads Fossify Notes `org.fossify.notes` to `apps/android/fossify-notes.apk`, ignored by git):

   ```sh
   npm run setup:android-app
   ```

   For **iOS Simulator** (Xcode iOS Simulators do not include Apple Notes `com.apple.mobilenotes`, so this compiles the included UIKit Notes app to `apps/ios/NotesApp.app` in ~2s):

   ```sh
   npm run setup:ios-app
   ```

   To test your own `.apk` / `.app` / `.ipa` instead, set `ANDROID_APP_PATH` / `ANDROID_APP_PACKAGE` / `ANDROID_APP_ACTIVITY` or `IOS_APP_PATH` / `IOS_BUNDLE_ID`.

4. **Start Appium 2 Server**

   ```sh
   npx appium
   ```

5. **Boot iOS Simulator (for local iOS runs)**

   ```sh
   npm run ios:simulator
   ```

---

## Running Tests

- **Validation (TypeScript + Unit Tests + Cucumber Dry Run):**
  ```sh
  npm test
  ```
- **iOS Notes Tests:**
  ```sh
  npm run test:ios
  ```
- **Android Notes Tests:**
  ```sh
  npm run test:android
  ```
- **Generate HTML Report (from `reports/cucumber_report.json`):**
  ```sh
  npm run report
  ```

---

## Environment Variables

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PLATFORM` | `ios` | Target OS: `ios` or `android` |
| `EXECUTION_TARGET` | `local` | Provider: `local`, `ci`, `browserstack`, `saucelabs`, `aws-device-farm` |
| `DEVICE_NAME` | `iPhone 16` / `Android Emulator` | Target device or simulator name |
| `PLATFORM_VERSION` | *(auto)* | Optional OS version capability |
| `UDID` | *(unset)* | Optional simulator/device UDID |
| `IOS_BUNDLE_ID` | `com.apple.mobilenotes` | iOS bundle ID (or set `IOS_APP_PATH` for `.app`/`.ipa`) |
| `ANDROID_APP_PATH` | `apps/android/fossify-notes.apk` | Path to Android `.apk` |
| `ANDROID_APP_PACKAGE` | `org.fossify.notes` | Android package ID |
| `ANDROID_APP_ACTIVITY` | `org.fossify.notes.activities.MainActivity` | Android launcher activity |

---

## License

ISC
