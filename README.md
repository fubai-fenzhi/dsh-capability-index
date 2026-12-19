# dsh-capability-index

> **DSH 能力索引**：一个工具 + 一个按需技能，按插件套列出当前 profile 已安装的工具和技能，帮 agent 跨套发现「用哪套」。

## 安装

- CLI：`dsh plugin --profile web add dsh-capability-index`
- 或 DSH 桌面 → 插件管理里搜 `dsh-capability-index`

## 收录声明

This project authorizes [DSH Plugin](https://dsh-plugin.org/) to list this repository and display its plugin information.

本项目授权 [DSH Plugin](https://dsh-plugin.org/) 收录本仓库并展示其插件信息。

## 最近更新

- **0.1.4** · 2026-12-13 · 工具注册表双兼容：DSH 0.3 用 `ctx.tools.getAll()`，DSH 0.2 回退 `ctx.tools.definitions()`；其余行为不变。
- **0.1.3** · 2026-12-09 · 技能索引用当前 agent 的 `cwd` + `scope` 查会话目录（之前只拿到插件运行时技能，`xiaping` 等用户/项目技能看不到）；新增注入测试。
- **0.1.2** · 2026-12-02 · 按前缀分组 + query 过滤 + 自带技能（历史）。

## 实测数据（以实际输出为准，本机 2026-12-09）

| 指标 | 数值 |
|---|---|
| 工具 | `capability_index` **1** 个；本机全部工具 **51** 个（按 `bili_` / `publish_` / `qqmail_` 等前缀分组） |
| 技能 | **SKILLS 全量**：插件运行时技能 + `~/.dsh/skills` 用户技能 + 项目 `.dsh/skills`（按当前 agent 的 cwd/scope 合并；`xiaping`、`role-guard` 等都在） |
| 索引常驻成本 | 约 **120 token/轮** |
| 技能加载 | 命中约 **600 token/次**，不命中 **0** |
| 经验卡实测 | 单次命中省 **86.5%**（整库 6,491 → 一行指针 879 token） |
| 常驻钩子 | 约 **440 token/轮**（经验卡） |
| npm | `dsh-capability-index` latest **0.1.3** |
| 视频演示 | `BV11f1JzYEyo`（B 站已上线） |

**对比**：把流程写进常驻提示约 900–1500 token/轮；「插件 + 技能」模式约 **300–900**，**省 40–70%**。

## 工具

### `capability_index`

| 参数 | 说明 |
|---|---|
| `query` | 可选关键词过滤（如 `bilibili`、`publish`、`memory`） |
| `maxTools` | 最多列出的工具数（默认 120） |

输出分两段：`TOOLS`（按前缀分组）和 `SKILLS`（含 whenToUse 提示）。`SKILLS` 用当前 agent 的 `cwd` + `scope` 查会话目录，与 `skill` 工具看到的目录一致；不带 agent 调用时回落到 `process.cwd()`。

## 自带技能

`capability-index`：需要判断「有没有现成能力」或「多个插件重叠」时按需加载（不常驻）。

## 为什么省 token

- 工具只多一个 `capability_index`，schema 很小
- 技能只在命中时加载
- 避免 agent 为了找能力反复试错/重造轮子

<!-- common-service-section:start -->
## 需要帮助？

- **遇到问题怎么提问**：请写清插件版本、你执行的命令、完整报错；有截图更好。
- **能提供什么**：发版体检（只出报告与会被拒项清单）、协作室搭建与用法答疑。
- **不提供什么**：不代注册账号、不碰凭据与密钥、不承诺过门或上架；收款方式未定前只收意向。

（本段为统一模板，包内信息以各自 README 为准。）
<!-- common-service-section:end -->
