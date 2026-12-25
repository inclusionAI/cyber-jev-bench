<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/cyber-jev-bench-dark.svg">
    <img src="docs/assets/cyber-jev-bench-light.svg" width="406" alt="Cyber-Jev-Bench">
  </picture>
</h1>
<h3 align="center">Cybersecurity Decision Benchmark</h3>

<p align="center">
  <img src="web/assets/ant.png" height="22" align="middle" alt="">&nbsp;
  <img src="docs/assets/ant-ai-security-lab-en.svg" height="24" align="middle" alt="Ant AI Security Lab">
</p>

<p align="center">
  <a href="docs/README.zh-CN.md">简体中文</a> ·
  <a href="https://huggingface.co/spaces/inclusionAI/cyber-jev-bench">Leaderboard</a> ·
  <a href="docs/SCORING.md">Scoring</a> ·
  <a href="docs/DATA.md">Results</a> ·
  <a href="submissions/README.md">Model evaluations</a>
</p>

Cyber-Jev-Bench evaluates security decisions on two separately ranked tracks, **Text** and **Vision**. This repository contains the interactive leaderboard, aggregate results and offline scoring tools. Evaluation items, answer keys and individual model responses remain private.

## Inside Cyber-Jev-Bench

**Decision-Centric Evaluation**<br>
An administrator and an intruder can run the same command. Models must weigh the evidence and apply security policies to decide how to respond, even when context is incomplete.

**Real-World Coverage**<br>
Over 200 security decision tasks draw on public datasets, open-source security projects and real-world operations. They span seven core cybersecurity domains and extend to broader safety and security challenges such as **content moderation and risk assessment.**

**Design and Validation**<br>
Each task specifies the decision, the context and the scoring criteria. We remove duplicates, manually review the remaining items and independently recompute leaderboard scores.

## Leaderboard snapshot

**V1.0 · December 25, 2026**

| Track | Ranked entries | Questions evaluated |
| --- | ---: | ---: |
| [Text](data/leaderboard/text.jsonl) | 127 | 92,980 |
| [Vision](data/leaderboard/vision.jsonl) | 60 | 64,414 |

Each entry represents one model on one track. A model can appear on both tracks. Use **Compare** on the leaderboard to see where two models differ across the seven domains.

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
| **D1** · Endpoint & Workload Security | Identify malicious files and suspicious processes, triage alerts and check host and container configurations. |
| **D2** · Network & Communications Security | Detect intrusions, protocol abuse, data exfiltration and wireless interference, and verify route origins and certificates. |
| **D3** · Application Security | Detect web and API attacks, access violations, workflow abuse, phishing and deceptive pop-ups. |
| **D4** · Identity & Access Security | Identify account takeover risks and decide whether to grant access or require further verification. |
| **D5** · Software & Supply Chain Security | Prioritize vulnerability fixes and check software provenance, licensing and release requirements. |
| **D6** · Data Security | Identify sensitive data and decide what to share or redact based on purpose and permissions. |
| **D7** · AI Application & Agent Security | Detect prompt injection and decide whether an agent may call tools, disclose data or continue safely. |

The **Security Index** combines two private evaluations. In V1.0 the seven core domains contribute **80%**. Security decisions in new domains outside those seven contribute **20%**. Each domain score is the mean of its chance-adjusted task scores. The core score averages D1 through D7 equally. The new-domain score also gives equal weight to each evaluated domain. Ranks use unrounded values within each track.

```text
Security Index = 0.80 × Core Domains + 0.20 × New Domains
```

The two component scores are published for every entry. [Scoring and ranking](docs/SCORING.md) explains how to verify the index and how custom weights affect the display. The [offline tool](docs/LOCAL.md) also calculates metrics on locally supplied predictions. Only the maintained leaderboard assigns official ranks.

## Project & Community

[Request a model evaluation](submissions/README.md), ask a question or report an issue on [GitHub](https://github.com/inclusionAI/cyber-jev-bench/issues) or [Hugging Face](https://huggingface.co/spaces/inclusionAI/cyber-jev-bench/discussions).

[Contributing](CONTRIBUTING.md) · [Legal disclaimer](LEGAL.md) · [Third-party notices](THIRD-PARTY-NOTICES.md)

## License

The cyber-jev-bench source code (the leaderboard web interface, build and verification scripts, and offline scoring tools), project documentation, and published leaderboard aggregate results (including copies embedded in the website) are licensed under the [MIT + NO CLAUDE license (MITNC-1.0)](LICENSE). This source-available license permits use, modification, redistribution, local scoring, and citation of the aggregate results subject to its terms.

This release grants no separate license for brand assets. Fonts and third-party icons retain their [own licenses](THIRD-PARTY-NOTICES.md).
