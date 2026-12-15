先把目前所有讨论收拢成一张清晰的“思路图”，避免做着做着发散。

---

## 1. 一句话定位

做一个 **OneTHU 班务插件**：用**清华云盘群组资料库**当班级共享存储，把公告、日程、任务、资料库、共同记忆、活动和班委会议聚合起来；同时让「班级」成为 OneTHU 的一个固定一级入口，并按角色把班级日程注入 OneTHU 日历。

---

## 2. 整体架构（三层）

```
OneTHU 宿主
  ├─ 一级入口「班级」（插件功能页提升，或插件页）
  ├─ OneTHU 日程页 ← 合并内置云日历/本地日程 + 插件日历源（方案 B）
  ├─ 云盘 API 扩展（账号/资料库/目录/文件/群组/共享）
  └─ 插件权限门禁（cloud:read/write、storage、ui、css、cal:source、nav…）
          │
班务插件（onethu.class-affairs）
  ├─ 领域模块：公告 / 日程 / 任务 / 资料 / 记忆 / 活动 / 会议 / 问卷外链
  ├─ 角色与身份：cloud.account() + meta/members + meta/roles
  ├─ 本地缓存/同步：revision 基线、冲突提示、离线缓存
  └─ 存储访问：ctx.onethu.cloud.*
          │
清华云盘
  ├─ 群组（成员 + 权限 ACL）
  ├─ 班务库（结构化 JSON/Markdown/索引）
  └─ 材料库（可选，人类可浏览的原始资料文件）
```

---

## 3. 云端存储原则（已定）

- **群组**只是成员与权限容器，**资料库**才是存储；实测群组库都是个人资料库共享给群组。
- 一条记录一个文件；高频多人写入再拆到“每人一个文件”（报名、评论）。
- 云端只存权威数据；本机存缓存、索引、outbox、提醒状态、派生导出（ICS 等）。
- 附件用内容寻址 `assets/<sha256>.<ext>`；结构化删除用墓碑。
- 数据里只放逻辑引用（`sha256:`、记录 id、逻辑库名 `data`/`materials`），不写 Seafile `repo_id`，方便以后迁移。
- 无 `If-Match` 条件写：写入前比对基线 `id/mtime`，冲突弹窗，不静默覆盖。
- 已实测行为：
  - `replace=1` 覆盖并保留历史；
  - `replace=0` 同名自动改名 `(1)`；
  - 空目录 `id` 全 0；
  - 群组名 API 只接受 ASCII；
  - 共享给群组必须用 `/api2/shared-repos`，v2.1 接口返回成功但实际无效。

---

## 4. 角色与身份（已定）

两层：

| 层 | 作用 | 是否安全边界 |
|---|---|---|
| 云盘群组 `Owner/Admin/Member` + 库 `r/rw` | 服务端 ACL | ✅ 是 |
| 插件 `meta/roles.json` + `meta/members/<id>.json` | 辅导员/班长/班委/同学 的界面能力门禁 | ❌ 否 |

- 身份匹配：`cloud.account().email`（内部 `@auth.local` 标识）↔ `meta/members/*.json` 的 `accountId`。
- 未匹配即“未登记成员”，只读。
- 能力用 `capabilities`：`announcement.publish`、`calendar.manage`、`task.manage`、`resource.manage`、`memory.publish`、`meeting.manage`、`role.manage` 等。
- 入群方式（实测）：
  - 没有自助加入/邀请链接/邀请邮件接口；
  - 学生可在插件里获取自己的内部账号标识 → 班委收集列表 → 管理员 token 调 `members/bulk/` 批量加入；
  - 成员加完后再用班级码/深链在插件里绑定资料库。
- 辅导员可以不是云盘 Owner；云盘 Owner 转让与业务角色交接分开处理。

---

## 5. 功能模块及其关系

| 模块 | 自身数据 | 和谁联动 |
|---|---|---|
| 公告 | `announcements/<id>.md` | 首页、资料、活动 |
| 日程 | `calendar/events/<id>.json`（含 `audience`） | 任务、活动、问卷、OneTHU 日历 |
| 任务/值班 | `tasks/`、`duty/` | 日程（DDL 展示）、会议 actionItems |
| 资料库 | `resources/index` + `materials/` | 活动、公告、记忆附件 |
| 共同记忆 | `memory/entries/*.md` + assets | 活动、日程的照片/总结 |
| 活动记录 | `activities/<id>.json` | **只读聚合**：日程 + 任务 + 报名 + 记忆 + 照片 + 资料 + 会议 |
| 班委会议 | `meetings/<id>.json` | 日程、任务（actionItems 转任务） |
| 问卷 | `surveys/<id>.json` | 日程/活动外链，结果附件归档（后期接清华问卷） |

核心思想：**活动页是聚合投影，不复制真值**；各模块用 `activityId/eventId/taskId` 互链。

---

## 6. 角色定向日程 + OneTHU 日历（方案 B，已定）

- 日程增加 `audience: { roles, members, exclude }`。
- 同库里的角色过滤只控制界面，**不是保密**；敏感班委会议程应放仅班委可读的独立资料库/受限文件夹。
- 方案 B：宿主增加“插件日历源”协议：
  - 插件 `activate` 时注册源：`getEvents(range)`（缓存快照）、`refresh(range)`（后台同步）、`subscribeChange`；
  - 宿主在打开日程页/切日期/恢复前台/用户刷新/缓存过期时**主动调用插件的 provider**；
  - 插件内部再经 `ctx.onethu.cloud.*` 拉云盘、更新缓存、展开重复规则、按角色过滤；
  - 数据变化后插件通知宿主重新取快照；
  - 不写入 `caldav.local` 或邮箱 CalDAV；
  - 单源超时报错隔离，停用/卸载自动撤销来源；
  - 宿主日历页/`cal.agenda`/今日页/小组件统一合并内置源 + 插件源。
- 需要新权限建议：`cal:source`（声明会在 OneTHU 日历中展示事件）。

---

## 7. OneTHU 本体改动清单

**已完成**
- `seafile.rs`：`SeafileEntry` 增加 `id/permission`，新增 `seafile_stat`、`seafile_read_text`
- `lib.rs` 注册命令
- `facade.ts` / `types.ts`：`cloud.account/stat/readText/mkdir/move/remove/writeText`
- `state/seafile.ts` 类型同步
- 插件 0.1.0 只读骨架（绑定资料库、展示五类数据、角色识别、缓存、摘要/刷新命令）
- 文档：`class-affairs-cloud-drive.md`、`class-affairs-implementation-plan.md`

**待做（重点是宿主）**
1. **群组 API**：建群、群组列表、成员列表、批量加成员、群组资料库列表、资料库共享给群组（Phase 1 当前）
2. **插件页提升为固定一级入口**（通用机制）：
   - `registerTab` 增加 `primary/order`
   - 宿主统一合并静态 `NAV` + primary 插件页
   - 接入首页程序坞、移动端功能列表、功能目录/搜索、白板放置
   - 插件页以 `plugin:onethu.class-affairs:main` 作为「班级」入口
3. **插件日历源协议**（方案 B）
4. 资料库文件上传/字节读取等补充
5. 可选：给 `cal` API 增加重复规则/自定义 UID

---

## 8. 当前进度

- **Phase 0**：文档 + 0.1.0 只读插件 + 宿主云盘读/写基础 API 已完成；验证库已建好；待更新验证库角色 schema、实机 UI 联调、固化冒烟测试
- **Phase 1**：刚开始看宿主群组 API 插入点，**尚未写入代码**
- Phase 2–5：计划已定，未开工

---

## 9. 建议的下一步

1. 先实现宿主**群组 API**（建群/成员/共享），这是建班向导的前提；
2. 接着做**插件页一级入口提升**（让「班级」进首页程序坞/移动导航/功能目录）；
3. 再做**插件日历源协议**（宿主注册 + 日程页合并 + 插件 provider）；
4. 然后进入插件 0.2 写入版（公告/日程/任务/角色管理/建班向导）。

原则不变：**云盘 ACL 管安全，业务角色管界面；活动是聚合不是复制；云端权威、本机缓存、冲突可感知；迁移靠逻辑引用和适配器。**

要按这个顺序继续开工的话，我就从第 1 步宿主群组 API 开始写。
