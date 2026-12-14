# OneTHU 班务插件（onethu.class-affairs）

基于清华云盘群组资料库的班级班务插件。当前版本 **0.2.0**：支持建班向导、公告/日程/任务/角色/资料库/共同记忆/活动/会议/问卷外链读写，并按角色把班级日程注入 OneTHU 日历。

## 功能

- **绑定/建班**：选择已有资料库；或一键创建云盘群组 + 班务资料库 + 初始目录 + 默认角色模板；生成「云盘账号标识」供加入群组使用
- **成员与角色**：按 `meta/roles.json`（辅导员/班长/班委/同学 能力模板）+ `meta/members/*.json` 识别身份；班委可批量添加群组成员（内部 `@auth.local` 标识）、登记成员、调整角色
- **公告**：Markdown + frontmatter 发布/编辑/删除、置顶、标签
- **日程**：单次/重复（rrule 常用子集）、全天、分类、`audience.roles` 角色受众；通过 `cal:source` 插件日历源合并进 OneTHU 日程页（只读展示，不写入邮箱日历）
- **任务**：标题/截止/负责人/状态
- **资料库**：浏览 `materials/` 目录、文本预览、下载；资料索引增删改
- **共同记忆**：Markdown 时间线条目增删改
- **活动记录**：只读聚合关联日程/记忆/资料
- **班委会议**：议程、纪要、行动项；支持行动项一键转为班务任务
- **问卷/报名**：外链元数据管理（后续可接入清华问卷）
- **冲突保护**：编辑前通过 `cloud.stat` 比对文件 id，冲突弹窗提示；缓存离线显示最近一次数据

## 云端数据布局

```
/
  meta/class.json                    # 班级元信息
  meta/roles.json                    # 角色模板（label + capabilities）
  meta/members/<memberId>.json       # accountId + roles + 公开字段
  announcements/<id>.md
  calendar/terms/<termId>.json
  calendar/events/<id>.json          # 含 audience / recurrence
  calendar/responses/<eventId>/<memberId>.json
  tasks/<id>.json
  duty/<termId>/<weekStart>.json
  resources/index/<resourceId>.json
  materials/                         # 人类可浏览的课程资料/课件
  activities/<activityId>.json
  meetings/<meetingId>.json
  surveys/<surveyId>.json
  memory/entries/<id>.md
  memory/pages/<slug>.md
  memory/albums/<albumId>.json
  assets/<sha256>.<ext>
  comments/<targetType>/<targetId>/<commentId>.json
  audit/<YYYY-MM-DD>-<deviceId>.jsonl
  incoming/<deviceId>-<uuid>.json
```

## 角色与权限

- 云盘群组 ACL（Owner/Admin/Member + 资料库 r/rw）是真实安全边界；
- 插件角色只做界面与操作门禁；能力包括 `announcement.publish`、`calendar.manage`、`task.manage`、
  `resource.manage`、`memory.publish`、`activity.manage`、`meeting.manage`、`survey.manage`、
  `member.manage`、`role.manage`；
- 成员身份用 `cloud.account().email`（内部 `@auth.local` 标识）匹配 `accountId`。

## 安装与使用

1. 在 OneTHU 设置中配置清华云盘 API Token 并同意云盘访问。
2. 设置 → 插件 → 安装插件 → 粘贴 `plugin.js` 全文（或按插件包/仓库格式安装）。
3. 「班级」会作为一级入口出现在首页程序坞 / 移动端导航 / 功能目录。
4. 首次使用：班委在设置页点击「创建班级工作区」；其他同学复制自己的云盘账号标识发给班委加入群组，再在资料库列表选择班级资料库。

## 权限

- `cloud:read` / `cloud:write`：读取与写入云盘资料库、群组/建库/共享/成员管理
- `storage`：绑定信息与本地缓存
- `ui` / `css`：功能页、表单/确认弹窗与隔离样式
- `cal:source`：向 OneTHU 日历提供只读班级日程源

## 宿主依赖

`cloud.account/repos/list/search/download/stat/readText/upload/share/mkdir/move/remove/writeText/createRepo/groups/groupMembers/groupLibraries/createGroup/addGroupMembers/shareToGroup`，
`ctx.registerCalendarSource`（`cal:source`），以及 `registerTab({ primary, order })` 一级入口提升。
详见 `docs/class-affairs-cloud-drive.md` 与 `docs/class-affairs-implementation-plan.md`。
