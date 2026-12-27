# Request a model evaluation

Open **one thread per model** on either [GitHub Issues](https://github.com/inclusionAI/cyber-jev-bench/issues) or [Hugging Face Discussions](https://huggingface.co/spaces/inclusionAI/cyber-jev-bench/discussions). We run the evaluation on our private test suite. You do not need to run the benchmark, upload results or open a pull request.

Share only public information. For models with restricted access, see [Private or gated models](#private-or-gated-models) before posting.

## Model requests

Post one JSON object per track, followed by a short [inference note](#running-the-model) outside the JSON. For both tracks, post two objects in the same thread. Each object takes exactly three string fields.

| Field | Accepted value |
| --- | --- |
| `track` | `text` or `vision` |
| `model` | Hugging Face repository ID in `owner/model` form |
| `revision` | Full 40-character hexadecimal commit SHA from the model repository |

Replace the example values with your own.

```json
{
  "track": "text",
  "model": "example/decision-model",
  "revision": "0123456789abcdef0123456789abcdef01234567"
}
```

## Running the model

A link to a working inference example in the model card or repository for the requested revision is enough. If a separate repository contains the inference code, link to the relevant commit. Fill in any missing details as needed.

- **Setup** — required dependencies, any separate base model or adapter, and how to load the weights.
- **Inference** — a minimal command or code snippet showing the input format and how to map the output to the answer choices.
- **Special requirements** — mention any non-default settings, hardware requirements, context limits or image preprocessing that affect inference.

We review each request individually. Submission does not guarantee evaluation or a leaderboard entry.

## Private or gated models

We can also evaluate private or gated models with your authorization.

- **Gated models** — follow the steps above and explain how our evaluators can request access to the weights.
- **Private models** — contact us privately to arrange access and agree on what results may be published. If you need a private contact, ask for one in either public channel without identifying the model.

Keep private repository details and links out of public posts. Never share access tokens.

## Optional local validation

To check the format before posting, save one JSON object as `work/request.json` in UTF-8. Run the following command from the Cyber-Jev-Bench repository root with Python 3.10 or later.

```sh
python3 -m cyber_jev_bench check-submission work/request.json
```

A successful check returns `"valid": true` and `"submitted": false`. The checker runs offline. It cannot verify model availability or access, submit a request or run an evaluation.

Each part of the model ID can contain 1–96 ASCII letters, digits, underscores, dots or hyphens. It must begin and end with a letter, digit or underscore. The checker rejects consecutive dots, consecutive hyphens and IDs ending in `.git`.

## Feedback

For a leaderboard or scoring issue, include the track, the public model ID when relevant, and the expected and observed behavior. For a local tool issue, include the Python version and the command with private paths removed. Aggregate numbers are sufficient. Keep questions, answers, credentials, private links and raw records out of public posts.

<details>
<summary>中文申请说明</summary>

通过 GitHub Issues 或 Hugging Face Discussions 任选一个渠道，每个模型单独发帖。我们使用非公开测试集完成评测，申请者无需自行跑分、上传结果或提交 PR。

- **模型信息**　按上方示例填写 `track`（`text` 或 `vision`）、`model`（`owner/model`）和 `revision`（模型仓库完整的 40 位提交 SHA）。如需两个赛道，在同一帖中分别提供两个 JSON 对象。
- **推理说明**　在 JSON 外附上对应版本的模型卡推理示例或脚本链接即可。若推理代码在其他仓库，请链接到对应的提交。如有缺失，请补充必要依赖、权重加载方式、最小调用示例和输出与选项的对应关系。特殊参数、硬件要求、上下文限制和图像预处理按需说明。
- **受限或私有模型**　经授权后也可评测。公开仓库如需审批，请说明如何申请权重访问权限。私有模型请私下协商访问方式及结果公开范围。可先在公开渠道询问联系方式，无需透露模型身份。请勿公开私有仓库信息或链接，也不要分享访问令牌。
- **可选本地校验**　上方命令每次离线检查一个 JSON 对象的格式，不会验证访问权限、提交申请或运行评测。申请需经审核，提交后不保证评测或上榜。

</details>
