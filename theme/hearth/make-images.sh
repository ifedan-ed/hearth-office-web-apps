#!/usr/bin/env bash
# SPDX-FileCopyrightText: 2026 Hearth contributors
# SPDX-License-Identifier: AGPL-3.0-only
#
# make-images.sh: writes the Hearth Office pictures of this theme
# (assets/img/about, assets/img/header, assets/img/embed and
# assets/favicon.ico) from the one lockup below: Hearth's mark (the flame
# in a rounded square, as Hearth's favicon) beside the words
# "Hearth Office".
#
# The editors look for their logos under upstream's stock file names
# (about/logo_s.svg, header/header-logo_s.svg, the phone editors'
# header-logo-*.png ...), and the build copies this theme's assets/img over
# them (build/scripts/deploy-theme-images.js). Each stock name that showed
# ONLYOFFICE's or Euro-Office's logo gets the lockup, so none of theirs is
# left in the editor. The files are committed; the build does not run this.
# Run it again after changing the lockup (needs rsvg-convert and
# ImageMagick's magick, for the two PNGs and the favicon).
#
# Two variants:
#   light  for light backgrounds: blue square, white flame, dark words
#   dark   for dark or coloured backgrounds: white square, blue flame,
#          white words
set -euo pipefail
cd "$(dirname "$0")/assets"

blue='#0082c9'
ink='#242424'
flame='M17.66 11.2C17.43 10.9 17.15 10.64 16.89 10.38C16.22 9.78 15.46 9.35 14.82 8.72C13.33 7.26 13 4.85 13.95 3C13 3.23 12.17 3.75 11.46 4.32C8.87 6.4 7.85 10.07 9.07 13.22C9.11 13.32 9.15 13.42 9.15 13.55C9.15 13.77 9 13.97 8.8 14.05C8.57 14.15 8.33 14.09 8.14 13.93C8.08 13.88 8.04 13.83 8 13.76C6.87 12.33 6.69 10.28 7.45 8.64C5.78 10 4.87 12.3 5 14.47C5.06 14.97 5.12 15.47 5.29 15.97C5.43 16.57 5.7 17.17 6 17.7C7.08 19.43 8.95 20.67 10.96 20.92C13.1 21.19 15.39 20.8 17.03 19.32C18.86 17.66 19.5 15 18.56 12.72L18.43 12.46C18.22 12 17.66 11.2 17.66 11.2M14.5 17.5C14.22 17.74 13.76 18 13.4 18.1C12.28 18.5 11.16 17.94 10.5 17.28C11.69 17 12.4 16.12 12.61 15.23C12.78 14.43 12.46 13.77 12.33 13C12.21 12.26 12.23 11.63 12.5 10.94C12.69 11.32 12.89 11.7 13.13 12C13.9 13 15.11 13.44 15.37 14.8C15.41 14.94 15.43 15.08 15.43 15.23C15.46 16.05 15.1 16.95 14.5 17.5H14.5Z'

# mark SQUARE FLAME: the mark alone, 32 by 32.
mark() {
  printf '<rect width="32" height="32" rx="7" fill="%s"/><path transform="translate(16 16.4) scale(1.22) translate(-12 -12)" d="%s" fill="%s"/>' "$1" "$flame" "$2"
}

# lockup VARIANT: the mark and the words, scaled to whatever box shows it
# (the editors size their logos by CSS; the viewBox keeps the shape).
lockup() {
  local square=$blue flameFill='#fff' words=$ink
  if [ "$1" = dark ]; then square='#fff' flameFill=$blue words='#fff'; fi
  printf '<svg xmlns="http://www.w3.org/2000/svg" width="100%%" height="100%%" viewBox="0 0 172 32" role="img" aria-label="Hearth Office">'
  mark "$square" "$flameFill"
  printf '<text x="42" y="22.5" font-family="'"'"'Segoe UI'"'"', '"'"'Helvetica Neue'"'"', Arial, sans-serif" font-size="19" font-weight="600" fill="%s">Hearth Office</text></svg>\n' "$words"
}

lockup light > /dev/shm/hearth-office-light.svg.$$
lockup dark > /dev/shm/hearth-office-dark.svg.$$
trap 'rm -f /dev/shm/hearth-office-*.svg.$$' EXIT

# Stock name: variant. Light-background places first.
for f in about/logo.svg about/logo_s.svg about/logo-new.svg header/dark-logo_s.svg header/header-logo-ios.svg header/logo-ios.svg; do
  cp /dev/shm/hearth-office-light.svg.$$ "img/$f"
done
for f in about/logo-white_s.svg about/logo-new-white.svg header/header-logo_s.svg header/header-logo-android.svg header/logo-android.svg embed/logo.svg; do
  cp /dev/shm/hearth-office-dark.svg.$$ "img/$f"
done
# The phone editors' stock PNGs, at their stock size.
rsvg-convert -w 100 -h 14 -a /dev/shm/hearth-office-light.svg.$$ -o img/header/header-logo-ios.png
rsvg-convert -w 100 -h 14 -a /dev/shm/hearth-office-dark.svg.$$ -o img/header/header-logo-android.png

# The editors' favicon (each editor's main/resources/img/favicon.ico):
# the mark alone at 16, 32 and 48 pixels.
printf '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">%s</svg>\n' "$(mark "$blue" '#fff')" > /dev/shm/hearth-office-mark.svg.$$
for s in 16 32 48; do rsvg-convert -w $s -h $s /dev/shm/hearth-office-mark.svg.$$ -o /dev/shm/hearth-office-mark-$s.png.$$; done
magick /dev/shm/hearth-office-mark-{16,32,48}.png.$$ favicon.ico
rm -f /dev/shm/hearth-office-mark-*.png.$$
