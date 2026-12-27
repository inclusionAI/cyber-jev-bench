# Request a model evaluation

Choose whichever channel you prefer and submit each model revision only once. You can request Text, Vision or both in the same submission. There is no default track.

- **[GitHub Issues](https://github.com/inclusionAI/cyber-jev-bench/issues)** — Post your request in a new issue.
- **[GitHub Pull Requests](https://github.com/inclusionAI/cyber-jev-bench/pulls)** — Create `submissions/<model-name>.md` in your fork, add your request, and open a pull request.
- **[Hugging Face Discussions](https://huggingface.co/spaces/inclusionAI/cyber-jev-bench/discussions)** — Start a new discussion with your request.

We follow up in the same thread.

We welcome Hugging Face models with weights available for direct download or on request. If access is restricted, please ensure our team can access the model before evaluation.

## Request title

Please include the model name, version (if applicable), and requested track(s) in the title.

## Example request for the Text track

Replace the placeholders and omit the Notes section if it doesn’t apply.

````markdown
Evaluation request for [your-org/your-model](https://huggingface.co/your-org/your-model) on the Text track.

```json
{
  "track": "text",
  "model": "your-org/your-model"
}
```

**Inference**

[Link to the inference guide or describe how to run the model.]

**Notes (optional)**

[Add any details that may affect reproducibility.]
````

## Request fields

The JSON object requires `track` and `model`. Include `revision` only if you want to specify an exact commit.

| Field | What to provide |
| --- | --- |
| `track` | `"text"` for Text, `"vision"` for Vision, or `["text", "vision"]` for both |
| `model` | Hugging Face repository ID in `owner/model` form |
| `revision` *(optional)* | Full 40-character commit SHA of the model to evaluate. If omitted, we use the latest commit on the model repository’s default branch when evaluation begins. |

**Inference** — Provide runnable inference code or an HTTP server our team can start locally. Include setup and run instructions, or point us to the relevant guide in your model card or repository.

**Notes (optional)** — Specify any non-default settings (e.g., `max_length` or numerical precision) and their values. Mention any hardware or software requirements that could affect reproducibility.

## Feedback

For leaderboard or scoring issues, include the track, public model ID, expected behavior and observed behavior. For local tool issues, include your Python version and command with sensitive paths removed. Share aggregate numbers only. Keep evaluation items, answers and individual predictions out of public posts.

<details>
<summary>中文申请说明</summary>

三种渠道任选其一，每个模型版本只需申请一次。请明确选择文本、视觉或两个赛道，没有默认选项。

- **[GitHub Issues](https://github.com/inclusionAI/cyber-jev-bench/issues)**　在新建的 Issue 正文中填写申请。
- **[GitHub Pull Requests](https://github.com/inclusionAI/cyber-jev-bench/pulls)**　在自己的 fork 中创建 `submissions/<model-name>.md`，填写评测申请后发起 PR。
- **[Hugging Face Discussions](https://huggingface.co/spaces/inclusionAI/cyber-jev-bench/discussions)**　在讨论区新建帖子提交申请。

请在申请首句将模型名称链接到 Hugging Face 模型页。请替换模板中的占位内容，如无备注可删除该段。我们会在原帖跟进。

我们欢迎权重可直接下载或需申请访问的 Hugging Face 模型。如访问受限，请确保评测团队在评测开始前已获得模型访问权限。

**申请标题**　请在标题中注明模型名称、版本（如有）和申请赛道。

JSON 中的 `track` 和 `model` 为必填项。`track` 填 `"text"`、`"vision"` 或 `["text", "vision"]`，`model` 填 `owner/model`。

**`revision`（可选）**　如需指定版本，请填写模型仓库完整的 40 位提交 SHA。省略此字段时，我们会使用评测开始时模型仓库默认分支的最新提交。

**推理**　请提供可运行的推理代码，或评测团队可在本地自行启动的 HTTP 服务，并说明如何配置环境和运行模型。若模型卡或仓库已有可直接使用的指南，附上链接或注明所在章节即可。

**备注（可选）**　可列出非默认设置（如 `max_length` 或计算精度）及其取值，以及可能影响复现的硬件或软件要求。

**问题反馈**　请提供赛道、公开模型 ID 及预期和实际表现。本地工具问题请附 Python 版本和隐去敏感路径的命令。只分享汇总数据。

</details>
