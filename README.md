# NEXUS-OS

NEXUS-OS is a dependency-free browser-based desktop environment with a reusable
window manager and modular built-in applications.

## Run

Use Node.js 18 or newer:

```sh
npm start
```

Open `http://127.0.0.1:4173`.

## Built-in applications

- **File Manager:** browse folders and create new folders in local browser storage.
- **Notes:** create and persist notes locally.
- **Terminal:** run built-in commands such as `help`, `ls`, `date`, `echo`, and `clear`.
- **Settings:** change the accent color and desktop wallpaper.
- **Calculator:** perform basic arithmetic.
- **Browser:** navigate to web addresses and use embedded quick links.
- **Textpad:** edit and automatically save text documents locally.
- **Draw:** draw, erase, change brush settings, and save canvas artwork.
- **Music:** play a local synthesized demo track with media controls.

## Desktop features

- Searchable application launcher
- Dynamic Island notifications and application status
- Running-app taskbar
- Desktop context menu
- Alt+Tab window switching
- Notification service and application search service

## Window controls

Windows support dragging, resizing, minimizing, maximizing, restoring, closing,
focus changes, z-index ordering, and simultaneous instances. Minimized windows
are restored from the dock at the bottom of the desktop.

## Persistence

Notes, file metadata, browser history, and personalization settings use the
browser's `localStorage` through the shared storage interface.

## Quality check

```sh
npm run check
```
