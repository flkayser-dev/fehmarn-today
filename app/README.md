# Fehmarn Today App (iOS und Android)

Expo/React Native. Zeigt dieselben Daten wie fehmarntoday.de: `site/build.py` schreibt `site/app-data.json`,
GitHub Pages veröffentlicht sie unter https://fehmarntoday.de/app-data.json. Die App lädt diese Datei beim Start
und beim Herunterziehen, offline nutzt sie den letzten Stand bzw. die mitgelieferte Kopie in `assets/data/`.

```bash
cd app && npm install
npm run daten          # mitgelieferte Kopie aktualisieren (nach python3 site/build.py)
npx expo run:ios       # Simulator (vorher: export LANG=en_US.UTF-8 für CocoaPods)
npx expo run:android   # Android-Emulator
```

Store-Builds und Testversionen (TestFlight, Google Play interner Test) laufen über EAS: `npx eas-cli build`.
