# TizenTube, nowoczesny wygląd

Zmodyfikowana wersja [TizenTube](https://github.com/reisxd/TizenTube) 1.15.3 autorstwa Reis Can i współtwórców.
To nieoficjalna kopia, niezwiązana z autorami oryginału.

Zmiany (styczeń 2027):

- nowy motyw list filmów: `mods/ui/modernTheme.js`
- ustawienia motywu: `mods/ui/settings.js`, `mods/config.js`, tłumaczenia `en` i `pl`
- sprawdzanie aktualizacji Cobalta jest domyślnie wyłączone: `mods/config.js`

`u.js` to gotowy, zbudowany skrypt. Aby zbudować go ponownie, uruchom w folderze `mods`:

```
npm ci
npm run build
```

i skopiuj `dist/userScript.js` jako `u.js`.

Licencja: GPL-3.0, tak jak oryginał (plik `LICENSE`).
