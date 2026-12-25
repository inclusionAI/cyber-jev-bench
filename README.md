<p align="center"><img src="web/assets/mark.svg" width="64" height="64" alt=""></p>
<h1 align="center">Cyber-Jev-Bench</h1>
<p align="center"><strong>Cybersecurity Decision Benchmark</strong><br>Ant AI Security Lab · 蚂蚁AI安全实验室</p>

<p align="center">
  <a href="docs/README.zh-CN.md">简体中文</a> ·
  <a href="https://huggingface.co/spaces/inclusionAI/cyber-jev-bench">Leaderboard</a> ·
  <a href="docs/SCORING.md">Scoring</a> ·
  <a href="docs/DATA.md">Results</a> ·
  <a href="submissions/README.md">Model evaluations</a>
</p>

Cyber-Jev-Bench measures how well models use evidence to make security decisions. The benchmark covers incident triage, access control, software releases, data sharing and the actions of AI agents. **Text** and **Vision** use different tasks across the same seven core domains and have separate rankings.

This repository contains the interactive leaderboard, aggregate scores and offline scoring tools. Evaluation items, answer keys and individual model responses remain private.

## Leaderboard snapshot

**V1.0 · December 25, 2026**

| Track | Ranked entries | Questions evaluated | Highest Security Index |
| --- | ---: | ---: | --- |
| [Text](data/leaderboard/text.jsonl) | 127 | 92,980 | APUS-Reflex2.2 · **72.07** |
| [Vision](data/leaderboard/vision.jsonl) | 60 | 64,414 | Karpo-decision-31B · **74.56** |

The question counts describe the evaluation scope. Each row in the downloadable results represents one model on one track. A model can appear on both tracks.

**Reading a comparison.** On Text, TypeSafe Jev 1.16 scores **67.49**, up **8.89 points** from Jev 1.14. The largest difference is in Network & Communications Security, where the score rises from 29.86 to 47.96. Select both versions in **Compare** to inspect all seven differences.

## Explore locally

From the repository root, run these commands with **Python 3.10+**. The build uses only the standard library and works offline.

```sh
python3 scripts/snapshot.py
python3 scripts/build_site.py --out dist/site
python3 scripts/verify_hub.py --site dist/site
```

Open `dist/site/index.html` in a modern browser. Switch tracks, search for a model, compare two profiles, or filter by parameter count. The interface supports English and Simplified Chinese. For subsequent builds, choose a new or empty output directory.

The [build guide](docs/RELEASE.md) also covers the standalone HTML edition for static hosting.

## What the scores measure

| Domain | Decisions assessed |
| --- | --- |
| D1 · Endpoint & Workload | Triage endpoint alerts and assess process activity and configuration risk. |
| D2 · Network & Communications | Distinguish anomalous traffic, protocol misuse and invalid routing or trust signals. |
| D3 · Application | Identify attacks on web applications and APIs, phishing and deceptive interfaces. |
| D4 · Identity & Access | Assess account compromise and decide whether an access request is authorized. |
| D5 · Software & Supply Chain | Prioritize fixes and check software provenance and release requirements. |
| D6 · Data | Determine which sensitive information can be shared and which must be redacted. |
| D7 · AI Application & Agent | Detect conflicting instructions and check authorization for actions and disclosures. |

The **Security Index** combines two private evaluations. In V1.0 the seven core domains contribute **80%**. Security decisions in new domains outside those seven contribute **20%**. Each domain score is the mean of its chance-adjusted task scores. The core score averages D1 through D7 equally. The new-domain score also gives equal weight to each evaluated domain. Ranks use unrounded values within each track.

```text
Security Index = 0.80 × Core Domains + 0.20 × New Domains
```

The two component scores are published for every entry. [Scoring and ranking](docs/SCORING.md) explains how to verify the index and how custom weights affect the display. The [offline tool](docs/LOCAL.md) also calculates metrics on locally supplied predictions. Only the maintained leaderboard assigns official ranks.

## Project & Community

[Request a model evaluation](submissions/README.md), ask a question or report an issue on [GitHub](https://github.com/inclusionAI/cyber-jev-bench/issues) or [Hugging Face](https://huggingface.co/spaces/inclusionAI/cyber-jev-bench/discussions). Space access depends on its visibility settings.

[Contributing](CONTRIBUTING.md) · [Legal disclaimer](LEGAL.md) · [Third-party notices](THIRD-PARTY-NOTICES.md)

## License

The cyber-jev-bench source code (the leaderboard web interface, build and verification scripts, and offline scoring tools), project documentation, and published leaderboard aggregate results (including copies embedded in the website) are licensed under the MIT + NO CLAUDE license (MITNC-1.0). This source-available license permits use, modification, redistribution, local scoring, and citation of the aggregate results subject to its terms.

This release grants no separate license for brand assets. Fonts and third-party icons retain their [own licenses](THIRD-PARTY-NOTICES.md).
