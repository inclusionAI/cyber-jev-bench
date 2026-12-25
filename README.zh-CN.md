<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/cyber-jev-bench-dark.svg">
    <img src="assets/cyber-jev-bench-light.svg" width="406" alt="Cyber-Jev-Bench">
  </picture>
</h1>
<h3 align="center">网络安全决策评测基准</h3>

<p align="center">
  <img src="../web/assets/ant.png" height="22" align="middle" alt="">&nbsp;
  <img src="assets/ant-ai-security-lab-zh.svg" height="24" align="middle" alt="蚂蚁AI安全实验室">
</p>

<p align="center">
  <a href="../README.md">English</a> ·
  <a href="https://huggingface.co/spaces/inclusionAI/cyber-jev-bench">排行榜</a> ·
  <a href="SCORING.md">计分方法</a> ·
  <a href="DATA.md">成绩字段</a> ·
  <a href="../submissions/README.md">模型评测申请</a>
</p>

Cyber-Jev-Bench 评估模型的安全决策能力，**文本榜**和**视觉榜**分别排名。仓库提供双语交互榜单、模型汇总成绩和离线计分工具。评测题目、标准答案和逐题预测均保密。

## 走进 Cyber-Jev-Bench

**以安全决策为核心**<br>
系统管理员和入侵者可能执行同一条命令。即使信息不完整，模型也要结合现有证据和安全策略，判断如何处置。

**真实场景与评测规模**<br>
200 多项安全决策任务取材于公开数据集、开源安全项目和安全运营实践，覆盖七大核心网络安全领域，并拓展至**内容审核和风险评估**等更广泛的安全场景。

**评测设计与核验**<br>
每项任务都明确决策目标、必要的上下文和评分标准。团队对试题去重后进行人工复核，并独立复算榜单成绩。

## 榜单快照

**V1.0 · 2026 年 12 月 25 日**

| 榜单 | 参评模型 | 评测题量 |
| --- | ---: | ---: |
| [文本榜](../data/leaderboard/text.jsonl) | 127 | 92,980 |
| [视觉榜](../data/leaderboard/vision.jsonl) | 60 | 64,414 |

每条成绩对应一个模型在一个榜单上的结果，同一模型可分别参与两个榜单。在「模型对比」中选择两个模型，即可查看七个领域的得分差异。

## 本地查看

在仓库根目录使用 Python 3.10 或更高版本运行以下命令。构建只需标准库，全程可离线完成。

```sh
python3 scripts/snapshot.py
python3 scripts/build_site.py --out dist/site
python3 scripts/verify_hub.py --site dist/site
```

用浏览器打开 `dist/site/index.html`，即可切换榜单和语言，按模型尺寸筛选，查看模型详情、对比领域成绩或自定义权重。再次构建时请使用空目录或新目录。单文件网页的生成和核验方法见[构建指南](RELEASE.md)。

## 七个核心安全领域

| 评测领域 | 核心判断 |
| --- | --- |
| **D1** · 终端与工作负载安全 | 识别恶意文件和异常进程，研判终端告警，排查主机和容器配置风险。 |
| **D2** · 网络与通信安全 | 识别入侵、协议滥用、数据外传和无线干扰，核验路由通告来源与证书有效性。 |
| **D3** · 应用安全 | 识别网站与 API 攻击、越权访问、业务流程滥用、钓鱼和诱导弹窗。 |
| **D4** · 身份与访问安全 | 识别账号接管风险，依据权限判断是否放行或要求进一步验证。 |
| **D5** · 软件与供应链安全 | 确定漏洞修复优先级，核验软件来源、许可和发布条件。 |
| **D6** · 数据安全 | 识别敏感数据，依据用途和授权判断哪些信息可共享或需脱敏。 |
| **D7** · AI 应用与智能体安全 | 识别提示注入，核验工具调用与信息披露授权，判断任务能否安全继续。 |

V1.0 先对各项任务的得分进行随机基线校正，再按领域汇总。每个领域内的任务等权，七个核心领域的得分等权平均得到核心领域汇总分。新领域私测覆盖这七个领域之外的安全决策场景，同样按领域等权平均。

**安全指数 = 0.80 × 核心领域汇总分 + 0.20 × 新领域得分**

复算时使用文件中未舍入的两项分数。每个榜单独立排序，界面保留两位小数。有效作答率保留两位小数，不参与计分或排名。两种网页构建均不含按题准确率、各领域原始准确率及其均值。旧准确率链接会打开同一模型的安全指数详情。自定义权重只影响当前对比视图。[离线计分工具](LOCAL.md)可用于自行准备的数据，本地结果不参与官方排名。

## 项目与社区

可通过 [GitHub](https://github.com/inclusionAI/cyber-jev-bench/issues) 或 [Hugging Face](https://huggingface.co/spaces/inclusionAI/cyber-jev-bench/discussions) 申请模型评测、提问或反馈。

[协作说明](../CONTRIBUTING.md) · [法律声明](../LEGAL.md) · [第三方声明](../THIRD-PARTY-NOTICES.md)

## 许可范围

cyber-jev-bench 的源代码（包括榜单网页界面、构建与验证脚本、离线计分工具）、项目文档和已发布的榜单汇总成绩（包括嵌入网站的副本）采用 [MIT + NO CLAUDE 许可证（MITNC-1.0）](../LICENSE)。在遵守该源码可用许可证条款的前提下，允许使用、修改、再分发、在本地计分及引用汇总成绩。

本版本未对品牌标识另行授予使用许可。字体和第三方图标沿用[各自的许可条款](../THIRD-PARTY-NOTICES.md)。
