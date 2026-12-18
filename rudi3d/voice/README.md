# Blue Rudi's 90s computer voice

`rudi-voice.js` runs lines through eSpeak NG and then roughs up the sound. Change the numbers in `VOICE` to change how he sounds.

`espeak-ng.js`, `espeak-data.js`: [eSpeak NG](https://github.com/espeak-ng/espeak-ng), GPL-3.0 (see `COPYING`), from the npm package `@echogarden/espeak-ng-emscripten` 0.3.5, built from https://github.com/echogarden-project/espeak-ng (branch `fork`). Changed on December 18, 2026: every language except English was removed from the data, and the data was packed as a script. Because they use eSpeak NG, the files in this folder are shared under GPL-3.0 too.
