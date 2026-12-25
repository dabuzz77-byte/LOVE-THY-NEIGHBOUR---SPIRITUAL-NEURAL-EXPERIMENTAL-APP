# Neural Lessons for Android

The Android app has three destinations.

- **Curriculum** opens the live Neural lessons. This view needs internet access and includes updates published to the website. Tap Curriculum again from the curriculum landing page to reload it.
- **Signal engine** calculates UTF-8 binary and ternary encodings and byte entropy on the phone. The bundled public section directory supplies routing targets for this calculation.
- **Desktop engines** opens the actual Neural desktop workspace over USB. The computer executes the engines and keeps their existing data and model configuration. Windows-only features still require the desktop environment.

## Connect to the desktop engines

Start Neural App on the computer on its normal port, 8797. Connect the Android device by USB, enable USB debugging, and approve the computer on the phone. With Android platform-tools installed on the computer, run:

```sh
adb reverse tcp:8797 tcp:8797
```

Then tap **Desktop engines** in the Android app. Keep Neural App running and the phone connected. This uses the desktop service's existing loopback listener and does not require a public server, firewall rule, or LAN exposure.

## Download and build

[Download the Android 0.3.0 preview](https://github.com/dabuzz77-byte/LOVE-THY-NEIGHBOUR---SPIRITUAL-NEURAL-EXPERIMENTAL-APP/releases/tag/android-v0.3.0)

Android 8.0 or newer is required. This is a debug-signed GitHub preview. If Android reports a package signature conflict with an older preview, removing the older app will also remove its locally saved app data.

Open this directory in Android Studio with JDK 17, Android SDK 35, and Gradle 8.11.1. To build from a terminal, run `gradle :app:lintDebug :app:assembleDebug` from this directory.
