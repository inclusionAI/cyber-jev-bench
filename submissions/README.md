# Request a model evaluation

Submit a request through [GitHub Issues](https://github.com/inclusionAI/cyber-jev-bench/issues) or [Hugging Face Discussions](https://huggingface.co/spaces/inclusionAI/cyber-jev-bench/discussions). Choose one platform per request.

**Open one thread per model revision.** You can request Text, Vision or both in the same thread. The `track` field is required and has no default value.

We welcome Hugging Face models with weights available for direct download or on request. If access is restricted, please ensure our team has access to the specified revision before evaluation.

## Model requests

Link to the Hugging Face model card in the body of your request, preferably at the revision you want evaluated. If it already includes inference instructions, that one link is enough.

Include one JSON object with exactly three fields alongside the link.

| Field | What to provide |
| --- | --- |
| `track` | `"text"` for Text, `"vision"` for Vision, or `["text", "vision"]` for both |
| `model` | Hugging Face repository ID in `owner/model` form |
| `revision` | Full 40-character commit SHA identifying the exact version to evaluate |

Copy the full commit SHA from the model repository’s commit history. The model page can change as new updates land. The SHA pins the files used for evaluation.

**Example request for the Text track**

Replace the placeholder model link, repository ID and commit SHA with your own.

Model card — `https://huggingface.co/your-org/your-model`

```json
{
  "track": "text",
  "model": "your-org/your-model",
  "revision": "0123456789abcdef0123456789abcdef01234567"
}
```

## Running the model

If the model card covers the requested tracks, you can skip this step. Otherwise, link to the inference code at the relevant commit or add the missing details below the JSON. Mention any differences between Text and Vision.

- **Setup** — dependencies, any required base model or adapter, and how to load the weights.
- **Inference** — a minimal command or code snippet showing the input format and how outputs map to answer choices.
- **Special requirements** — any non-default settings, hardware requirements, context limits or image preprocessing that affect inference.

## Feedback

For leaderboard or scoring issues, include the track, public model ID, expected behavior and observed behavior. For local tool issues, include your Python version and command with sensitive paths removed. Share aggregate numbers only. Keep evaluation items, answers and individual predictions out of public posts.

<details>
<summary>中文申请说明</summary>

通过 GitHub Issues 或 Hugging Face Discussions 任选一个渠道。**每个模型版本单独发帖，同一版本可在一条申请中选择一个或两个赛道。**

我们欢迎权重可直接下载或需申请访问的 Hugging Face 模型。如访问受限，请确保评测团队在评测开始前已获得指定版本的访问权限。

- **模型信息**　在正文贴出 Hugging Face 模型卡链接，建议指向待评测的版本。JSON 只填 `track`、`model`（`owner/model`）和 `revision`（模型仓库完整的 40 位提交 SHA，用于锁定评测版本）。
- **赛道选择**　`track` 必填，没有默认值。仅文本填 `"text"`，仅视觉填 `"vision"`，两项都申请填 `["text", "vision"]`。
- **推理说明**　模型卡已有可用示例时无需再贴链接，否则请在 JSON 外附上推理代码链接或补充依赖、加载与调用方式、输出与选项的对应关系、硬件要求或图像预处理。如两个赛道的运行方式不同，请分别说明。
- **问题反馈**　请提供赛道、公开模型 ID 及预期和实际表现。本地工具问题请附 Python 版本和隐去敏感路径的命令。只分享汇总数据。

</details>
