# Tests

- `geometry.sh`: `ST=<style> tests/geometry.sh` generates all 250 patterns of a style and reports any that leave gaps or take over 400 ms (a few high-complexity Celtic and kamon patterns run slightly over).
- `harness*.html`: browser checks of the app (coloring, undo, files, zoom, auto-color, gallery, backup, print, mix and match, saved shapes). Run each with headless Chrome: `node tests/cdp.mjs file://$PWD/tests/harness5.html 150`. Every line should start with PASS.
