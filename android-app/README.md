# Android app (Nova Rogues)

Turns this web app into an installable Android APK using Capacitor.
Every push to the branch the game is published from
(`claude/project-thread-7fyqu7`) runs `.github/workflows/android-apk.yml`, which builds the
APK (and the Windows .exe, see `windows-app/`) on GitHub's servers and posts
them under **Releases → Latest**.

- `capacitor.config.json` — app ID, name, background colour
- `inject.html` + `native/MainActivity.java` — downloads don't work inside an
  app, so files the app saves go to Downloads/Nova Rogues (calendar files open in the calendar)
- Runs fullscreen and keeps the screen awake (it's a game)
- The back button works like Esc: it opens the menu and closes windows, and
  leaves the app from the title screen
- `res/` — launcher icons

`src/`, `screenshots/`, `art/prep/` and the PNG copies in `sprites/` stay out of
both apps. The game never loads them.

Signing: repo secrets `ANDROID_KEYSTORE_B64` and `ANDROID_KEYSTORE_PASSWORD`
(same key as the other apps). Without them each build uses a throwaway key.

Nothing in here affects the GitHub Pages site.
