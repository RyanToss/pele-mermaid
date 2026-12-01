export const example = `stateDiagram-v2
    [*] --> White: 正常访客或注册用户
    White --> GrayWarn: 详情超预警阈值（默认 50）<br/>或连续无筛选翻页超 10 页<br/>或命中 2 项探针
    GrayWarn --> White: 完成 Turnstile 二次验证<br/>且当日未超投毒阈值<br/>或次日 0 点重置
    GrayWarn --> White: Admin 人工解封为白名单
    GrayWarn --> GrayPoison: 详情超投毒阈值（默认 100）<br/>或拒绝人机验证后继续抓取
    GrayPoison --> White: Admin 人工解除投毒<br/>立即恢复真实字段与 DDL
    GrayWarn --> Black: Admin 点击升级拉黑冻结
    GrayPoison --> Black: 灰名单超限累计达 3 次<br/>或触发高频并发 QPS > 5 持续 10 秒
    GrayPoison --> Black: Admin 点击升级拉黑冻结
    White --> Black: 命中恶意指纹或并发超限<br/>由 Cloudflare / Redis 直接封禁
    Black --> White: 人工申诉核实后由 Admin 解封<br/>清除黑名单并重置计数

    classDef review fill:var(--pele-surface-alt),stroke:var(--pele-accent)
    classDef blocked fill:var(--pele-critical-surface),stroke:var(--pele-critical)
    class GrayWarn,GrayPoison review
    class Black blocked`;
