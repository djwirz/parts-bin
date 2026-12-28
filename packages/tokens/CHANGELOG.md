# @djwirzz/tokens

## 0.6.0

### Minor Changes

- c77b24f: felt-night gains a tournament mode: `data-mode="tournament"` on the root switches five `--pb-color-mode-*` tokens (an accent, its text, and a header band with its text and edge) from the mint and the surface to a periwinkle accent and a navy band. Contrast is tested on the page and the surface. ADR 0017.

## 0.5.0

### Minor Changes

- 5c3996f: Add the `felt-night` theme (dark only), with `felt-night.compat.css`, the greens `--pb-color-green-900` to `-300`, the ball colours `--pb-color-ball-solid|stripe|plain|patch|ink|edge` and an optional action pair, `--pb-color-action` and `-action-text`.

## 0.4.0

### Minor Changes

- ff8efe4: Add the `respiratory` theme (light and dark), with `respiratory.compat.css` and the extra colours `--pb-color-controller` and `--pb-color-rescue`.

## 0.3.0

### Minor Changes

- 9a789a1: Add the `crapless` theme (dark only, with Crapless's own felt, gold and wood colours and an eight-colour seat palette), card colours in every theme (`--pb-color-card-*`), and card sizes, radius and ratio (`--pb-card-*`). Names are added only; nothing is renamed.

## 0.2.0

### Minor Changes

- 4325989: Add the `warn` colour and shared spacing, radius and font-size scales (ADR 0012).

## 0.1.1

### Patch Changes

- 26768fe: Include the LICENSE file in the published package. The 0.1.0 tarball declared MIT but didn't contain the file.

## 0.1.0

### Minor Changes

- 1ba500a: First release: the semantic colour layer and the Holdfast theme as CSS variables, with a compat file for Holdfast's own variable names.
