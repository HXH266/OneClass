# OneTHU 班务插件（onethu.class-affairs）

基于清华云盘群组资料库的班级班务插件。当前版本 **0.3.1**。

## 功能

- **总览**：可视化班级卡片（班级名称、年级/学期、辅导员、口号、简介、Banner、班徽；支持编辑与上传图片）
- **公告**：Markdown + frontmatter 发布/编辑/删除、置顶、标签
- **活动**：内置清华班团活动模板（主题团日、主题党团日、支部事业、深根计划（入党积极分子）、固本计划读书会、专题读书会、理论1+1、班团实践、志愿服务、班会、班委会、班级团建等）；选择模板自动填充说明/流程/时间；新建活动自动创建/同步关联日程与 `albums/<activityId>/` 相册文件夹，可关联筹备任务、预算、报名链接
- **日程**：单次/重复（rrule 常用子集）、全天、分类、`audience.roles` 角色受众；通过 `cal:source` 注入 OneTHU 日程页（只读展示）；页内同时管理班务任务
- **班委会**（仅 `meeting.manage` 角色可见）：会议议程、行动项（支持 内容 | 负责人 | 截止）、决议、纪要；自动创建仅班委/班长/辅导员可见的日程；行动项一键转任务
- **相册**：按活动自动创建的相册文件夹，支持上传/下载/图片预览；共同记忆条目在相册页内维护
- **资料库**：materials 目录上传/浏览/文本预览/下载 + 资料索引
- **成员与角色**：按 `meta/roles.json` 能力模板 + `meta/members/*.json` 识别身份；批量添加群组成员（内部 `@auth.local` 标识）、登记成员、调整角色
- **问卷/报名**：外链元数据管理

## 页面顺序

总览 · 公告 · 活动 · 日程 · 班委会（仅班委显示）· 相册 · 资料库 · 成员与角色

## 权限

`cloud:read` `cloud:write` `storage` `ui` `css` `cal:source`

## 宿主依赖

`cloud.account/repos/list/search/download/stat/readText/readBase64/upload/share/mkdir/move/remove/writeText/uploadBytes/createRepo/groups/groupMembers/groupLibraries/createGroup/addGroupMembers/shareToGroup`，
`ctx.registerCalendarSource`（`cal:source`），`registerTab({ primary, order })`，表单 `hintByValue/autoFillByValue`。
