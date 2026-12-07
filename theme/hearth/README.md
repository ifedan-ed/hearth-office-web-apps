# Hearth Office theme

The theme the Hearth Office image is built with (`THEME=hearth`,
`.docker/web-apps.bake.Dockerfile`). It is the `euro-office` theme with
Hearth Office's name and logo:

- `meta/config.json`: the product name in titles and the About box; no
  outside links (support, help, suggestions).
- `meta/about.json`: the About box's notices. No `sourceUrl`: build commits
  are shown as text (`build/about-html.mjs`).
- `assets/less`: imports euro-office's theme, then shows the About logo for
  light and dark themes.
- `assets/img`, `assets/favicon.ico`: written by `make-images.sh` under the
  stock file names, so no ONLYOFFICE or Euro-Office logo is left in the
  editors. `header/icon-*.svg` are euro-office's, unchanged.

## Credits

- The Hearth Office logo and favicon: CC BY-SA 4.0, Hearth contributors.
  The flame is Material Design Icons' "fire" (Pictogrammers, Apache
  License 2.0).
- `header/icon-*.svg` and the less files taken from `euro-office`:
  Euro-Office contributors (illustrations and icon sets under CC BY-SA 4.0,
  see LICENSE-CC.txt in document-server-package).
