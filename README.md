# dsh-capability-index

给 DSH 的「能力索引」：一个工具 + 一个按需技能，列出当前 profile 里已安装的 **工具** 和 **技能**（按插件套分组），帮助 agent 跨套发现「用哪套」。

## 工具

### `capability_index`

| 参数 | 说明 |
|---|---|
| `query` | 可选关键词过滤（如 `bilibili`、`publish`、`memory`） |
| `maxTools` | 最多列出的工具数（默认 120） |

输出分两段：`TOOLS`（按前缀分组）和 `SKILLS`（含 whenToUse 提示）。

## 自带技能

`capability-index`：需要判断「有没有现成能力」或「多个插件重叠」时按需加载（不常驻）。

## 为什么省 token

- 工具只多一个 `capability_index`，schema 很小
- 技能只在命中时加载
- 避免 agent 为了找能力反复试错/重造轮子
