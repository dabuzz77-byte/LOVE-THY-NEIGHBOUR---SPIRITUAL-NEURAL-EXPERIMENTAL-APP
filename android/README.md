# Neural Lessons for Android

The Android app opens the live Neural Guided Curriculum. It needs an internet connection. The locally hosted desktop AI engines and Windows tools are outside this mobile preview.

- Android 8.0 or newer
- Start at the Guided Curriculum and select lessons, illustrations, and interactive diagrams
- Open external HTTPS links in the Android browser

[Download the Android preview APK](https://github.com/dabuzz77-byte/LOVE-THY-NEIGHBOUR---SPIRITUAL-NEURAL-EXPERIMENTAL-APP/releases/tag/android-v0.1.0)

## Build from source

Open this directory in Android Studio with JDK 17, Android SDK 35, and Gradle 8.11.1. To build from a terminal with those tools installed, run `gradle :app:lintDebug :app:assembleDebug` from this directory. The APK will be at `app/build/outputs/apk/debug/app-debug.apk`.

The GitHub preview is a debug-signed APK for testing. It is distributed through GitHub Releases.
