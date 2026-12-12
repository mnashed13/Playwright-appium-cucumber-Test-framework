# Scalable Mobile Test Execution & Device Farm Architecture

## Why Firebase Test Lab Is Not Used Directly for Appium

During evaluation of **Firebase Test Lab (FTL)** for this repository, two hard constraints were identified:

1. **No Appium Support:** Firebase Test Lab only executes native **Android Instrumentation** tests (Espresso / UI Automator `.apk`) and **iOS XCTest / XCUITest** bundles (`.xctestrun` `.zip`), plus Robo crawlers. It does not host an Appium server or accept WebDriver/Appium TypeScript suites.
2. **Official Deprecation & Sunset:** Google has deprecated Firebase Test Lab with full shutdown scheduled for **September 30, 2027**, directing teams to migrate to Google Cloud's **Developer Device Platform (DDP)** (`gcloud beta device-run`), which likewise targets native platform test runners rather than Appium.

To prevent silent misconfiguration, setting `EXECUTION_TARGET=firebase-test-lab` (or `ftl`) in this framework throws an explicit error explaining this limitation and pointing to supported Appium targets.

---

## Platform & Device Farm Comparison

| Option | Appium 2 Support | Zero-Secret PR CI | Real Devices | Cost / Scaling Model | Best Fit |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **GitHub Actions (Emulators & Simulators)** | Yes (UiAutomator2 + XCUITest) | Yes | No (Virtual) | Matrix parallelization across `ubuntu-latest` (KVM) & `macos-15` | Fast, free-tier/low-cost PR validation |
| **BrowserStack App Automate** | Yes | Requires secrets | Yes (iOS & Android) | Parallel real-device sessions by concurrency tier | Primary scalable real-device cloud farm |
| **Sauce Labs** | Yes | Requires secrets | Yes (Real & Virtual) | Parallel cloud concurrency + Sauce Connect | Enterprise real-device & virtual matrix |
| **AWS Device Farm** | Yes (server-side Appium) | AWS IAM / CLI | Yes | Pay-per-device-minute or unlimited slots | AWS-native mobile pipelines |
| **Firebase Test Lab / Google Cloud DDP** | **No** (Espresso & XCTest only) | Requires GCP SA | Yes | FTL deprecated (shutdown Sept 30, 2027) -> GCP DDP | Native Espresso/XCUITest suites only |

---

## Two-Tier Scalable Architecture in This Repo

This repository decouples test scenarios (`features/*.feature` + `pages/*.ts`) from where drivers execute (`config/provider.factory.ts`):

1. **Tier 1 — Pull Request Matrix (`EXECUTION_TARGET=ci`):**
   - `.github/workflows/mobile-tests.yml` runs a fast `validate` gate (`tsc --noEmit`, unit tests, `cucumber-js --dry-run`) followed by parallel **Android Emulator** (`ubuntu-latest` + KVM + `reactivecircus/android-emulator-runner` + Fossify Notes APK) and **iOS Simulator** (`macos-15` + `xcrun simctl` + `sample-apps/ios-notes/NotesApp.app`, since Xcode iOS Simulators do not include `com.apple.mobilenotes`) jobs.
   - Zero third-party credentials are required for PR checks.
2. **Tier 2 — Real-Device Cloud Farms (`EXECUTION_TARGET=browserstack | saucelabs | aws-device-farm`):**
   - Switch target with one environment variable (`EXECUTION_TARGET`) without changing a single feature file or Page Object.
   - Supports manual `workflow_dispatch` runs in GitHub Actions once secrets are added.

---

## Horizontal Scaling Guide

- **OS & Device Matrix:** Expand `matrix.api-level` (e.g. `[33, 34, 35]`) and `matrix.device-name` (e.g. `['iPhone 16', 'iPhone 16 Pro']`) in `.github/workflows/mobile-tests.yml`.
- **Cucumber Worker Sharding:** Pass `--parallel <N>` to `cucumber-js`. Because `CustomWorld` stores `driver` and `notesPage` per scenario instance (no shared mutable global driver), scenarios scale safely across parallel workers when targeting cloud device farms.
- **Tag-Based Test Splitting:** Run `@smoke` on every PR and the full `@notes` regression suite on nightly schedules or release branches.

---

## Enabling Real-Device Cloud Runs

Add the appropriate secrets in GitHub **Settings → Secrets and variables → Actions**:

- **BrowserStack:** `BROWSERSTACK_USERNAME`, `BROWSERSTACK_ACCESS_KEY`, `BROWSERSTACK_ANDROID_APP_ID`, and optionally `BROWSERSTACK_IOS_APP_ID` (defaults to `com.apple.mobilenotes` if omitted).
- **Sauce Labs:** `SAUCE_USERNAME`, `SAUCE_ACCESS_KEY`, `SAUCE_ANDROID_APP`, and optionally `SAUCE_IOS_APP`.

Then trigger **Actions → Mobile Notes Tests → Run workflow** and select `browserstack` or `saucelabs`.
