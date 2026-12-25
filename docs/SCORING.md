# Scoring and ranking

V1.0 reports one Security Index per model and track. An index point is a point on a 0–100 scale. **Answer rate** measures the share of core evaluation items with a valid response. It is reported to two decimal places and has no effect on the Security Index or rank.

## From a raw score to an adjusted score

A task has a primary score `s` and a chance baseline `r` for the same metric. Both use percentage units, with `0 ≤ r < 100`.

```text
adjusted = max(0, 100 × (s − r) / (100 − r))
```

Performance at or below chance earns zero. A perfect result earns 100. For a raw score of 80 and a baseline of 50, the adjusted score is 60.

## From two components to the Security Index

Each domain score is the arithmetic mean of the chance-adjusted scores for tasks in that domain. Each task has equal weight within its domain.

The core score gives each of the seven core domains equal weight, regardless of the number of tasks it contains. The new-domain score uses the same rule across the evaluated domains outside D1–D7.

```text
Core Domains = (D1 + D2 + D3 + D4 + D5 + D6 + D7) / 7
Security Index = 0.80 × Core Domains + 0.20 × New Domains
```

For a reproducible check, take both components from the same [Text result](../data/leaderboard/text.jsonl). The following calculation uses TypeSafe Jev 1.16.

```sh
python3 -m cyber_jev_bench index --core 69.31877298651897 --new 60.18477867073913
```

The index rounds to **67.49**. Run `python3 scripts/snapshot.py` to verify the seven-domain mean, the index and the ranks on both tracks. Use full-precision scores from the result files. Rounding each domain score before averaging can change the last displayed digit. The new-domain component is available as an aggregate only.

## Checking a Text score

For Jeffan-27B-1211, the seven domain scores average to **73.69** and the new-domain score is **60.28**. The Security Index is **71.01**, placing the model sixth on Text. The number of tasks within a domain does not change that domain’s share of the core score.

This check starts with the seven individual scores in the published table and rounds only the output.

```sh
python3 - <<'PYTHON'
from math import fsum
from scripts.snapshot import load

_, tracks = load()
entry = next(row for row in tracks["text"] if row["id"] == "jeffan-27b-1211")
core = fsum(entry["domains"].values()) / 7
index = 0.8 * core + 0.2 * entry["new_domains"]
print(f"Core {core:.2f} | Index {index:.2f} | Rank #{entry['rank']}")
PYTHON
```

## Reading the leaderboard

- **Overall rank** is one plus the number of entries on the same track with a higher unrounded score. Exact ties share a rank, so the next rank can skip a number.
- **Domain rank** uses the same rule on one domain. **Size rank** restricts the comparison to the same size group.
- **Size filters** use the reported parameter count. Tiny is below 2B, Small is 2B to below 6B, Medium is 6B to below 20B, and Large starts at 20B. Models of unknown size keep an overall rank.
- **Display precision** is two decimal places. Differences are computed before rounding. Two values that look identical may have different ranks.
- **Search and filters** preserve ranks on the full track. Text and Vision cover different tasks. Compare models within a track.

## Exploring alternative weights

Custom weights start at one seventh per core domain. Adjusting a domain changes its share of the core score and redistributes the remaining weight proportionally. The split between core and new domains can also be changed. These controls affect the exploratory view only. Official scores and profile ranks stay unchanged.

For metrics computed on independently supplied labels and predictions, see [Offline scoring](LOCAL.md).
