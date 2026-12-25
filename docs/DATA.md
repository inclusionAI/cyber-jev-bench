# Leaderboard files

The [MIT + NO CLAUDE license (MITNC-1.0)](../LICENSE) covers the published leaderboard aggregate results and their embedded copies in both website builds. See the [license scope](../README.md#license).

[Metadata](../data/leaderboard/metadata.json) identifies the edition and date, gives the entry and evaluation counts for each track and defines the bilingual D1–D7 names. Its `questions` values are counts. The evaluation content remains private.

The optional `tracks.text.referenceId` selects the reference model by its text leaderboard ID. If the ID is missing, null, or no longer listed, the leaderboard omits reference comparisons. The choice of reference does not change official scores or ranks.

[Text](../data/leaderboard/text.jsonl) and [Vision](../data/leaderboard/vision.jsonl) are UTF-8 JSON Lines files. Each line is the complete public record for one model on that track. Use the track and `id` together as the key. A shared model can have different scores and ranks across tracks.

| Field | Type | Meaning |
| --- | --- | --- |
| `id` | string | Track-specific profile slug used in page links |
| `name` | string | Display name in this snapshot |
| `publisher` | string | Display attribution, empty when omitted |
| `size_b` | number or null | Reported size in billions of parameters, null when unknown |
| `rank` | positive integer | Security Index rank across the track |
| `security_index` | number | Official V1.0 aggregate score |
| `core_domains` | number | Arithmetic mean of the seven unrounded domain scores |
| `new_domains` | number | Published score for security decisions outside those domains |
| `domains` | object | Seven adjusted scores keyed by D1 through D7 |
| `answer_rate` | number | Percentage of core items receiving a valid response |

Scores and rates use a 0–100 scale. Scores retain their original precision for ranking. Public answer rates are rounded to two decimal places before distribution. They do not affect scores or ranks. See [Scoring and ranking](SCORING.md).

## What reaches the browser

Both builds use the same public fields. The leaderboard publishes the Security Index, its two components, the seven adjusted domain scores and the rounded answer rate. Raw accuracy by question or domain and the average of domain accuracies stay out of the published data. The offline scoring tool still calculates metrics on locally supplied predictions.

A saved profile link with a retired metric opens the same model on the Security Index view.

## Check a snapshot

Run `python3 scripts/snapshot.py` from the repository root. This verifies the file set, field names, numeric ranges, answer rate precision, unique identifiers, ordering, ranks, the mean of D1–D7 and the 80/20 index calculation.

For a programmatic view, this command prints the three highest-ranked entries on each track.

```sh
python3 - <<'PY'
from scripts.snapshot import load

metadata, tracks = load()
for track, entries in tracks.items():
    for entry in entries[:3]:
        print(track, entry["rank"], entry["name"], format(entry["security_index"], ".2f"))
PY
```

No model weights or individual evaluation records are needed to build the leaderboard. The counts describe the evaluated material and do not grant access to it.
