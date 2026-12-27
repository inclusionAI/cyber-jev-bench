<p align="center">
  <a href="https://huggingface.co/spaces/inclusionAI/cyber-jev-bench"><picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="docs/assets/cyber-jev-bench-dark.svg">
    <source media="(max-width: 600px)" srcset="docs/assets/cyber-jev-bench-light.svg">
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/cover-dark.svg">
    <img src="docs/assets/cover-light.svg" width="100%" alt="Cyber-Jev-Bench">
  </picture></a>
</p>

<h1 align="center">Cybersecurity Decision Benchmark</h1>

<p align="center">Benchmarking cybersecurity decisions across text and vision</p>

<p align="center">
  <img src="web/assets/ant.png" height="28" align="middle" alt="">&nbsp;<img src="docs/assets/ant-ai-security-lab-en.svg" height="30" align="middle" alt="Ant AI Security Lab">
</p>

<p align="center">
  <strong><a href="https://huggingface.co/spaces/inclusionAI/cyber-jev-bench">Leaderboard</a></strong>&nbsp;&nbsp;&nbsp;&nbsp;<strong><a href="submissions/README.md">Submit&nbsp;a&nbsp;Model</a></strong>
  &nbsp;&nbsp;
  <a href="#quick-start">Quick&nbsp;Start</a>&nbsp;&nbsp;&nbsp;&nbsp;<a href="docs/README.zh-CN.md">简&NoBreak;体&NoBreak;中&NoBreak;文</a>
</p>

<p align="center">This repository includes the interactive leaderboards, aggregate results and offline scoring tools.<br>Evaluation items, answer keys and individual predictions remain private.</p>

<h2 align="center">Leaderboard Snapshot</h2>

<p align="center"><strong>V1.0</strong> · December 25, 2026 · <a href="docs/DATA.md">Data guide</a></p>

<div align="center">

| Track | Ranked models | Questions evaluated |
| :---: | :---: | :---: |
| **Text** | 127 | 92,980 |
| **Vision** | 60 | 64,414 |

</div>

<p align="center"><strong>Text</strong> and <strong>Vision</strong> are ranked separately. A model can appear on both tracks.<br>Filter by model size or select <strong>Compare</strong> to see score differences across all seven domains.</p>

## Inside Cyber-Jev-Bench

### Decision-Centric Evaluation

Understanding security concepts is only part of the challenge. An administrator and an intruder can run the same command. Across text and vision tasks, Cyber-Jev-Bench evaluates how well models interpret evidence, reason about context, and apply policies to make sound security decisions under uncertainty.

### Real-World Coverage

Cyber-Jev-Bench brings together over 200 security decision tasks drawn from public datasets, open-source security projects, and real-world security operations. It spans seven core cybersecurity domains and extends to broader safety and security challenges such as content moderation and risk assessment.

### Design and Validation

Each task in Cyber-Jev-Bench is designed around a specific security decision, with relevant context and clear scoring criteria. Evaluation items undergo manual review after deduplication. Leaderboard scores are independently recomputed for verification.

## Seven Core Domains

| Domain | Decisions assessed |
| :--- | :--- |
| **D1** · Endpoint & Workload Security | Identify malicious files and suspicious processes, triage alerts and check host and container configurations. |
| **D2** · Network & Communications Security | Detect intrusions, protocol abuse, data exfiltration and wireless interference, and verify route origins and certificates. |
| **D3** · Application Security | Detect web and API attacks, access violations, workflow abuse, phishing and deceptive pop-ups. |
| **D4** · Identity & Access Security | Identify account takeover risks and decide whether to grant access or require further verification. |
| **D5** · Software & Supply Chain Security | Prioritize vulnerability fixes and check software provenance, licensing and release requirements. |
| **D6** · Data Security | Identify sensitive data and decide what to share or redact based on purpose and permissions. |
| **D7** · AI Application & Agent Security | Detect prompt injection and decide whether an agent may call tools, disclose data or continue safely. |

## Security Index

The V1.0 Security Index combines the results of two private evaluations.

<p align="center"><strong>Security&nbsp;Index</strong>&nbsp;=&nbsp;80%&nbsp;×&nbsp;Core&nbsp;Domains +&nbsp;20%&nbsp;×&nbsp;New&nbsp;Domains</p>

- The **core score** is the average of the seven domain scores above.
- The **new-domain score** is the average across the additional security domains outside those seven.

Each domain carries equal weight within its group. Its score is the mean of its chance-adjusted task scores. Rankings use unrounded scores, displayed to two decimal places. Custom weights affect only the current view.

[Scoring and ranking](docs/SCORING.md) · [Offline scoring tools](docs/LOCAL.md)

<details>
<summary>Published results and score verification</summary>

The [Text](data/leaderboard/text.jsonl) and [Vision](data/leaderboard/vision.jsonl) JSONL files include both component scores. Use the unrounded values to reproduce the index. Answer rates are reported to two decimal places and do not affect scores or ranks. Neither website build includes raw accuracy values. Legacy accuracy links open the corresponding Security Index profile.

The offline tools score local predictions. Local results do not affect official rankings.

</details>

## Quick Start

Run these commands from the repository root with **Python 3.10+**. The build uses only the standard library and works offline.

```sh
python3 scripts/snapshot.py
python3 scripts/build_site.py --out dist/site
python3 scripts/verify_hub.py --site dist/site
```

Open `dist/site/index.html` in a browser. Switch between English and Simplified Chinese, search for models and inspect their profiles. For subsequent builds, choose a new or empty output directory.

The [build guide](docs/RELEASE.md) also covers building and verifying a standalone HTML file for static hosting.

## Submit a Model

Choose **Text**, **Vision** or both for your evaluation.<br>
Submit your request through GitHub Issues, GitHub Pull Requests or Hugging&nbsp;Face&nbsp;Discussions.

**[View the submission guide and template →](submissions/README.md)**

## License

The cyber-jev-bench source code (the leaderboard web interface, build and verification scripts, and offline scoring tools), project documentation, and published leaderboard aggregate results (including copies embedded in the website) are licensed under the [MIT + NO CLAUDE license (MITNC-1.0)](LICENSE). This source-available license permits use, modification, redistribution, local scoring, and citation of the aggregate results subject to its terms.

This release grants no separate license for brand assets. Fonts and third-party icons retain their [own licenses](THIRD-PARTY-NOTICES.md).

<h2 align="center">Project &amp; Community</h2>

<p align="center">
  <a href="https://github.com/inclusionAI/cyber-jev-bench"><picture>
    <source media="(prefers-color-scheme: dark)" srcset="web/assets/github-white.svg">
    <img src="web/assets/github-black.svg" width="20" height="20" align="middle" alt="">
  </picture>&nbsp;<strong>GitHub</strong></a>
  &nbsp;&nbsp;&nbsp;&nbsp;
  <a href="https://huggingface.co/spaces/inclusionAI/cyber-jev-bench/discussions" title="Hugging Face Discussions"><img src="web/assets/huggingface.svg" width="21" height="21" align="middle" alt="">&nbsp;<strong>Hugging&nbsp;Face</strong></a>
</p>

<p align="center">
  <sub><a href="CONTRIBUTING.md">Contributing</a> · <a href="LEGAL.md">Legal&nbsp;disclaimer</a> · <a href="THIRD-PARTY-NOTICES.md">Third-party&nbsp;notices</a></sub>
</p>
