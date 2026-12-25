# Build the leaderboard

Use Python 3.10 or newer from the repository root. The same validated [snapshot](DATA.md) powers both builds. All commands below run locally. They create no commits, uploads or deployments.

## Multi-page site

```sh
python3 scripts/build_site.py --out dist/site
python3 scripts/verify_hub.py --site dist/site
```

Open `dist/site/index.html`. Each profile has a physical path under `models/text/` or `models/vision/`. Keep the project `LICENSE` and `assets/` alongside the entry point, including the font and icon license files. Use this format when the host can serve all of the files. The HTML under `web/` consists of source templates and requires a build.

## Standalone app

```sh
python3 scripts/stage_hub.py --out dist/space
python3 scripts/verify_hub.py dist/space
```

This directory contains a static Space card (`README.md`) and one self-contained `index.html`. Open the HTML file directly to preview it. The document embeds the scores, both page templates, style sheets, scripts, graphics, fonts, the complete [MIT + NO CLAUDE license (MITNC-1.0)](../LICENSE) and all third-party notices. Internal links use URL fragments, so opening a profile does not request a second document. Links to external community sites require network access.

Standalone profile links look like `index.html#models/text/karpo-31b.html?lang=en&modality=text`. A direct `models/text/karpo-31b.html` path requires the multi-page build. Use the entry point and its fragment for standalone bookmarks.

The two README files serve different purposes. The repository overview belongs at the source root. Only the generated Space card contains the static host configuration.

## Sharing a comparison

Select both models or swap their order, then copy the current page URL. The `modelA` and `modelB` fields preserve the order on the chosen track. Existing profile links with only `challenger` still work. The multi-page site stores these fields in the query string. The standalone app stores them after `#compare?` so that opening a comparison only loads the entry point.

## Verification

```sh
python3 -m unittest discover -s tests
```

Use a new or empty output directory for each build. The verifier rebuilds the expected files in memory and checks paths and bytes, including all generated profiles. An extra file, modified file, missing file or symbolic link fails verification.

Before sharing a release, inspect the source tree and its history separately. Use only reviewed aggregates. Review model labels, documentation, embedded resources, outgoing links and third-party notices. Keep personal files, local inputs, caches, logs and generated output outside version control. The build and the tests check structure and consistency. Content disclosure requires a separate review.

For a UI check, switch tracks, open a model from each leaderboard, change language, reload, return to the rankings and compare two models. Confirm that the profile scores and the footer match the selected track and language.

## Updating an aggregate snapshot

Keep both result files and their metadata together. Round answer rates to two decimal places before adding the files to version control. Keep all scores at their original precision. After reviewing their contents, update the date, counts, comparisons and SHA-256 digests in `tests/test_snapshot.py`. These hashes cover the published result files only. Check `tracks.text.referenceId` in `data/leaderboard/metadata.json` and the default comparison models in `web/assets/core.js`, then refresh both overview documents. Run the tests and compare both builds before release.
