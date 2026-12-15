# OneClass（OneTHU 班务插件，id: onethu.class-affairs）

基于清华云盘群组资料库的班级班务插件。当前版本 **0.4.13**。

## 功能

- **总览**：可视化班级卡片（班级名称、年级/学期、辅导员、口号、简介、Banner、班徽；支持编辑与上传图片）
- **公告**：Markdown + frontmatter 发布/编辑/删除、置顶、标签
- **活动**：内置清华班团活动模板（主题团日、主题党团日、支部事业、深根计划（入党积极分子）、固本计划读书会、专题读书会、理论1+1、班团实践、志愿服务、班会、班委会、班级团建等）；新建时只填「活动类型 + 活动名称」，模板说明在类型下拉下方动态提示；创建后进入活动详情逐步补充时间/地点/负责人/流程/预算/报名链接/总结/筹备任务/相册；活动自动被班级日程识别并注入 OneTHU 日历，自动创建 `albums/<activityId>/` 相册文件夹
- **日程**：可视化日历（周视图参考 OneTHU 日程时间轴：7 列日期表头、全天行、08:00–24:00 时间轴、半小时/整点网格线、当前时刻红线、按时间定位的彩色日程块、重叠自动分栏；学期视图一行一周七天、一格一天）；自动识别独立日程 + 活动 + 班委会，按 `audience.roles` 过滤并通过 `cal:source` 注入 OneTHU 日程页；独立日程支持单次/重复（rrule 常用子集）/全天/分类；页内同时管理班务任务
- **班委会**（仅 `meeting.manage` 角色可见）：时间地点/状态/议程/行动项（支持 内容 | 负责人 | 截止）/决议/纪要；自动被识别为仅班委/班长/辅导员可见的班级日程；行动项一键转任务
- **相册**：按活动自动创建的相册文件夹，支持上传/下载/图片预览；共同记忆条目在相册页内维护
- **资料库**：文件资源管理器风格（左侧位置栏、面包屑、名称/大小/修改时间/类型列、点击进入文件夹或右侧预览文本/图片、上传文件、新建文件夹、删除、下载），并保留「资料索引」视图
- **首次使用向导**：无需理解云盘，提供「创建新班级 / 加入已有班级」两条路径；创建自动生成班级空间与栏目；加入生成离线入班申请码（文字 + 二维码）
- **成员与角色**：按 `meta/roles.json` 能力模板 + `meta/members/*.json` 识别身份；通过入班申请（粘贴申请码、上传/拖入/粘贴二维码图片、移动端拍照或摄像头扫码识别）、批量添加群组成员、登记成员、调整角色；显示并设置云盘群组 Owner/管理员
- **问卷/报名**：外链元数据管理

## 画廊

| 班级总览 | 班级画廊 |
| --- | --- |
| ![班级总览](gallery/01-overview.png) | ![班级画廊](gallery/02-gallery.png) |

| 全屏灯箱 | 活动详情 |
| --- | --- |
| ![全屏灯箱](gallery/03-lightbox.png) | ![活动详情](gallery/04-activity.png) |

| 成员与加入同学 | 首次使用向导 |
| --- | --- |
| ![成员与加入同学](gallery/05-members-join.png) | ![首次使用向导](gallery/06-onboarding.png) |

| 移动端 |
| --- |
| <img src="gallery/07-mobile.png" width="260" alt="移动端总览" /> |

## 页面顺序

总览 · 公告 · 活动 · 日程 · 班委会（仅班委显示）· 相册 · 资料库 · 成员与角色

## 权限

`cloud:read` `cloud:write` `storage` `ui` `css` `cal:source`

## 宿主依赖

`cloud.account/repos/list/search/download/stat/readText/readBase64/upload/share/mkdir/move/remove/writeText/uploadBytes/createRepo/groups/groupMembers/groupLibraries/createGroup/addGroupMembers/shareToGroup`，
`ctx.registerCalendarSource`（`cal:source`），`registerTab({ primary, order })`，表单 `hintByValue/autoFillByValue`，`cloud.setGroupAdmin`（设置云盘群组管理员）。
