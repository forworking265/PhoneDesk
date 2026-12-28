# PhoneDesk — Windows desktop starter

PhoneDesk is an early Windows desktop application for local Android/iPhone screen workflows.

## Current status (0.1.0)

Implemented in this starter:
- Electron desktop shell with a dark/light theme switch.
- Russian/English language toggle (navigation labels).
- Android device discovery via `adb devices -l`.
- Android Wi-Fi ADB connect using a validated `host:port`.
- Launches `scrcpy` for interactive Android control when it is installed and available in PATH.
- iPhone AirPlay setup/help screens (receiver integration is not bundled yet).
- Installer configuration for NSIS and portable Windows builds.
- Secure Electron setup: context isolation, sandbox, no Node integration in renderer, narrow preload bridge.

Not yet implemented:
- Embedding the Android video stream inside the PhoneDesk window (current scrcpy launch opens its own window).
- Bundled ADB/scrcpy binaries and their license notices.
- Integrated AirPlay receiver and video surface.
- Annotation canvas attached to a live stream, screenshots, recording, multi-device sessions, auto-updates, code signing.

## Requirements

- Windows 10/11 x64.
- Node.js LTS (current supported LTS).
- For Android: Android Platform Tools (`adb`) and scrcpy installed and available in `PATH`.
- iPhone: a compatible AirPlay receiver is required until PhoneDesk's receiver module is integrated.

## Run in development

```powershell
npm install
npm start
```

## Build Windows installer

```powershell
npm run dist
```

The NSIS installer and portable build are written to `release/`.

## Android setup

1. Install Android Platform Tools and scrcpy from their official project sources.
2. Enable Developer options and USB debugging on the phone.
3. Connect by USB and approve the debugging prompt on the phone.
4. In PhoneDesk, choose **Find Android**, then **Open control**.
5. For wireless ADB, use the phone's Wireless debugging pairing/connection details and enter the shown `IP:port`.

Official resources:
- scrcpy: https://github.com/Genymobile/scrcpy
- ADB: https://developer.android.com/tools/adb

## iPhone scope

The initial iPhone path is AirPlay screen reception, not general iOS remote control. iOS does not expose a universal API for third-party Windows apps to inject arbitrary taps/swipes into all apps. AirPlay receiver integration is a separate native component and is intentionally marked as pending rather than simulated.

## Security notes

- The renderer cannot access Node APIs.
- IPC exposes only fixed operations.
- Shell execution is limited to fixed executable names and argument arrays; no arbitrary command text is accepted.
- Wi-Fi ADB endpoint input is validated before use.
- Only connect to devices you own or are authorized to manage.

## Next engineering milestone

Replace the separate scrcpy window with an embedded stream adapter, then integrate a tested AirPlay receiver backend and a shared video surface for annotation, capture, and recording.


## Build online without installing developer tools on your PC

This project includes a GitHub Actions workflow at `.github/workflows/windows-build.yml`.

1. Create a repository on GitHub in your browser.
2. Extract this project ZIP on your computer.
3. Upload the **contents** of the extracted `PhoneDesk` folder to the repository root. Keep the `.github/workflows/windows-build.yml` folder structure.
4. Commit the uploaded files to the `main` branch.
5. Open the repository's **Actions** tab and select **Build PhoneDesk for Windows**.
6. When the run completes successfully, open it and download the `PhoneDesk-Windows-Installer` artifact.

The workflow builds the current starter app. It does not mean the unfinished AirPlay receiver, embedded video surface, or drawing-on-live-stream features are already implemented.
