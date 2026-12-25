# Request a model evaluation

Use [GitHub Issues](https://github.com/inclusionAI/cyber-jev-bench/issues) or [Hugging Face](https://huggingface.co/spaces/inclusionAI/cyber-jev-bench/discussions) to request an evaluation or share feedback. Choose one channel per request and use only public information.

## Model requests

Prepare a UTF-8 JSON object in `work/request.json` with exactly three string fields. Request one track per object. Use only a publicly accessible model revision.

| Field | Accepted value |
| --- | --- |
| `track` | `text` or `vision` |
| `model` | Public repository ID in `owner/model` form |
| `revision` | Full 40-digit hexadecimal Git commit ID for that model |

Each part of the model ID can contain 1–96 ASCII letters, digits, underscores, dots or hyphens. It must begin and end with a letter, digit or underscore. The checker rejects consecutive dots, consecutive hyphens and IDs ending in `.git`.

From the repository root, validate your file locally.

```sh
python3 -m cyber_jev_bench check-submission work/request.json
```

A successful check returns `"valid": true` and `"submitted": false`. The command checks syntax only. It makes no network requests and cannot verify availability or access. To send the request, paste the validated JSON into a GitHub issue or a Hugging Face discussion. Maintainers review requests separately. A request does not guarantee an evaluation or ranking.

## Feedback

For a leaderboard or scoring issue, include the track, the public model ID when relevant, and the expected and observed behavior. For a local tool issue, include the Python version and the command with private paths removed. Aggregate numbers are sufficient. Keep questions, answers, credentials, private links and raw records out of public posts.
