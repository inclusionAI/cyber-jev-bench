<p align="center">
  <a href="https://huggingface.co/spaces/inclusionAI/cyber-jev-bench"><picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/cyber-jev-bench-dark.svg">
    <source media="(max-width: 600px)" srcset="assets/cyber-jev-bench-light.svg">
    <source media="(prefers-color-scheme: dark)" srcset="assets/cover-dark.svg">
    <img src="assets/cover-light.svg" width="100%" alt="Cyber-Jev-Bench">
  </picture></a>
</p>

<h1 align="center">网络安全决策评测基准</h1>

<p align="center">评测模型在文本与视觉任务中的安全决策能力</p>

<p align="center">
  <img src="../web/assets/ant.png" height="28" align="middle" alt="">&nbsp;<img src="assets/ant-ai-security-lab-zh.svg" height="30" align="middle" alt="蚂蚁AI安全实验室">
</p>

<p align="center">
  <strong><a href="https://huggingface.co/spaces/inclusionAI/cyber-jev-bench">交&NoBreak;互&NoBreak;榜&NoBreak;单</a></strong>&nbsp;&nbsp;&nbsp;&nbsp;<strong><a href="../submissions/README.md">申&NoBreak;请&NoBreak;评&NoBreak;测</a></strong>
  &nbsp;&nbsp;
  <a href="#本地运行">本&NoBreak;地&NoBreak;运&NoBreak;行</a>&nbsp;&nbsp;&nbsp;&nbsp;<a href="../README.md">English</a>
</p>

<p align="center">仓库提供交互榜单、汇总成绩和离&NoBreak;线&NoBreak;计&NoBreak;分&NoBreak;工&NoBreak;具。<br>评测题目、标准答案和逐题预测均保密。</p>

<h2 align="center">榜单快照</h2>

<p align="center"><strong>V1.0</strong> · 2026 年 12 月 25 日 · <a href="DATA.md">数据说明</a></p>

<div align="center">

| 榜单 | 参评模型 | 评测题量 |
| :---: | :---: | :---: |
| **文本** | 127 | 92,980 |
| **视觉** | 60 | 64,414 |

</div>

<p align="center"><strong>文本榜</strong>与<strong>视觉榜</strong>独立排名，同一模型可参&NoBreak;与&NoBreak;两&NoBreak;项&NoBreak;评&NoBreak;测。<br>榜单支持按参数量筛选，也可通过<strong>模型对比</strong>查看两个模型在七&NoBreak;个&NoBreak;领&NoBreak;域&NoBreak;的&NoBreak;分&NoBreak;差。</p>

## 走进 Cyber-Jev-Bench

### 以安全决策为核心

掌握安全知识只是第一步。系统管理员和入侵者可能执行同一条命令。Cyber-Jev-Bench 通过文本和视觉任务，评估模型能否解读证据、结合上下文推理，并在信息不完整时依据安全策略作出合理判断。

### 真实场景与评测规模

Cyber-Jev-Bench 汇集了 200 多项安全决策任务，取材于公开数据集、开源安全项目和真实业务中的安全实践。评测覆盖七大核心网络安全领域，并拓展至内容审核和风险评估等更广泛的安全场景。

### 评测设计与核验

Cyber-Jev-Bench 的每项任务均围绕具体的安全决策设计，提供必要的上下文，并设定明确的评分标准。试题去重后由人工复核，榜单成绩通过独立复算核验。

## 七个核心安全领域

| 评测领域 | 核心判断 |
| :--- | :--- |
| **D1** · 终端与工作负载安全 | 识别恶意文件和异常进程，研判终端告警，排查主机和容器配置风险。 |
| **D2** · 网络与通信安全 | 识别入侵、协议滥用、数据外传和无线干扰，核验路由通告来源与证书有效性。 |
| **D3** · 应用安全 | 识别网站与 API 攻击、越权访问、业务流程滥用、钓鱼和诱导弹窗。 |
| **D4** · 身份与访问安全 | 识别账号接管风险，依据权限判断是否放行或要求进一步验证。 |
| **D5** · 软件与供应链安全 | 确定漏洞修复优先级，核验软件来源、许可和发布条件。 |
| **D6** · 数据安全 | 识别敏感数据，依据用途和授权判断哪些信息可共享或需脱敏。 |
| **D7** · AI 应用与智能体安全 | 识别提示注入，核验工具调用与信息披露授权，判断任务能否安全继续。 |

## 安全指数

V1.0 的安全指数由两项私有评测的成绩加权得出。

<p align="center"><strong>安全指数</strong>&nbsp;=&nbsp;80%&nbsp;×&nbsp;核心领域得分 +&nbsp;20%&nbsp;×&nbsp;新&NoBreak;领&NoBreak;域&NoBreak;得&NoBreak;分</p>

- **核心领域**覆盖上表中的七个领域，每个领域权重相同。
- **新领域**评估这七个领域以外的安全决策能力，各新领域也采用相同权重。

每项任务先按随机基线校正，再对同一领域内的任务等权平均。两个榜单各自按未舍入的安全指数排名，页面显示两位小数。自定义权重只影响当前视图。

[计分与排名规则](SCORING.md) · [离线计分工具](LOCAL.md)

<details>
<summary>公开数据范围与成绩复算</summary>

[文本榜](../data/leaderboard/text.jsonl)与[视觉榜](../data/leaderboard/vision.jsonl)的 JSONL 文件提供两项分数，复算时请使用未舍入的数值。有效作答率保留两位小数，不参与计分或排名。多页面版与单文件版均不包含按题准确率、各领域原始准确率及其均值。旧准确率链接会打开同一模型的安全指数详情。

可用离线工具对自行准备的预测结果计分，本地结果不参与官方排名。

</details>

## 本地运行

使用 **Python 3.10+**，在仓库根目录依次运行以下命令。构建过程只使用 Python 标准库，可全程离线运行。

```sh
python3 scripts/snapshot.py
python3 scripts/build_site.py --out dist/site
python3 scripts/verify_hub.py --site dist/site
```

在浏览器中打开 `dist/site/index.html`，即可切换中英文、搜索模型并查看详情。再次构建时，请选择新的目录或空目录。

[构建指南](RELEASE.md)还介绍了如何生成和校验适用于静态托管的单文件网页。

## 申请模型评测

可申请**文本**、**视觉**或两个赛道的评测。<br>
通过 GitHub Issues、GitHub Pull Requests 或 Hugging Face 讨论区提交即可。

**[查看评测申请指南与模板 →](../submissions/README.md)**

## 许可范围

cyber-jev-bench 的源代码（包括榜单网页界面、构建与验证脚本、离线计分工具）、项目文档和已发布的榜单汇总成绩（包括嵌入网站的副本）采用 [MIT + NO CLAUDE 许可证（MITNC-1.0）](../LICENSE)。在遵守该源码可用许可证条款的前提下，允许使用、修改、再分发、在本地计分及引用汇总成绩。

本版本未对品牌标识另行授予使用许可。字体和第三方图标沿用[各自的许可条款](../THIRD-PARTY-NOTICES.md)。

<h2 align="center">项目与社区</h2>

<p align="center">
  <a href="https://github.com/inclusionAI/cyber-jev-bench"><picture>
    <source media="(prefers-color-scheme: dark)" srcset="../web/assets/github-white.svg">
    <img src="../web/assets/github-black.svg" width="20" height="20" align="middle" alt="">
  </picture>&nbsp;<strong>GitHub</strong></a>
  &nbsp;&nbsp;&nbsp;&nbsp;
  <a href="https://huggingface.co/spaces/inclusionAI/cyber-jev-bench/discussions" title="Hugging Face 讨论区"><img src="../web/assets/huggingface.svg" width="21" height="21" align="middle" alt="">&nbsp;<strong>Hugging&nbsp;Face</strong></a>
</p>

<p align="center">
  <sub><a href="../CONTRIBUTING.md">协作说明</a> · <a href="../LEGAL.md">法律声明</a> · <a href="../THIRD-PARTY-NOTICES.md">第三方声明</a></sub>
</p>
