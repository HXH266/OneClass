# 班务插件 × 清华云盘：API 实测与云盘组织架构

> 状态：2026-12-15 实测整理。本文不包含任何 token/凭据。
>
> 目标：为 OneTHU 班务插件（班务日程/公告/任务/资料库/共同记忆）确定云盘 API 能力边界、
> 宿主需要补充的接口，以及云端数据组织架构。

---

## 1. 结论摘要

1. 清华云盘（`cloud.tsinghua.edu.cn`）是 **Seafile 定制部署**，同时提供 REST API v2
   （`/api2/...`）与 Web API v2.1（`/api/v2.1/...`），`/seafdav/` WebDAV 服务也已开启。
2. 认证使用用户在 `https://cloud.tsinghua.edu.cn/profile/#get-auth-token` 生成的
   **Web API Auth Token**，请求头 `Authorization: Token <token>`（`Bearer` 也可用）。
   WebDAV 使用另一套「客户端密码」，与 API Token 不通用。
3. 群组（Group）是**成员与权限容器**，不是存储位置；存储单位是**资料库（Library / repo）**。
   - 群组 owner 默认是创建者，可转让；管理员可设多个，负责成员与共享管理。
   - 实测中的群组资料库均表现为「个人资料库共享给群组」（`owner_email` 为个人）。
     `group-owned-libraries` 接口在该实例上仅允许 `POST`（`GET` 返回 405），未验证创建语义。
4. 清华实例**没有**群组邀请链接/二维码加入接口：
   上游 Seafile 的 `/api/v2.1/groups/{id}/invite-links/` 与 `/group-invite/<token>/`
   在该部署上均返回 404。成员加入需由群组管理员按账号批量添加或云盘网页端操作。
5. 写入语义：
   - 无 `If-Match`/条件写；`replace=1` 直接覆盖并保留历史版本；`replace=0` 遇到同名文件
     会**自动改名为 `name (1).ext`**，不报错也不覆盖。
   - 文件/目录的 `id` 为 40 位内容标识；**空目录的 `id` 为全 0**，写入内容后才变为哈希。
   - 覆盖会改变文件 `id` 与 `mtime`，`file/history` 可查询历史 commit。
6. 由于没有条件写，插件必须采用「一条记录一个文件 + 基线比对 + 冲突提示 + 临时区上传」
   的应用层并发方案，不能写单一汇总文件。

---

## 2. 认证与接入方式

| 方式 | 入口 | 用途 | 备注 |
|---|---|---|---|
| API Token | `profile/#get-auth-token` 生成 | REST API（首选） | 账号级完整权限，泄漏风险高；存宿主凭据，不进云盘/日志 |
| WebDAV 客户端密码 | 设置 → 安全 → 客户端密码 | `/seafdav/` | 与 API Token 不通用；不作为插件主接口 |
| 浏览器会话 | SSO | 网页端/客户端 | 插件不抓 cookie |

实测请求头：

```http
Authorization: Token <token>
```

- 无凭据访问 API 返回 `403 {"detail":"Authentication credentials were not provided."}`。
- OneTHU 现有宿主实现位于 `apps/desktop/src-tauri/src/seafile.rs`：
  - token 由前端配置并以混淆形式落盘，插件不直接持有；
  - 经过隐私同意门禁（`privacy_consent::require_cloud`）；
  - 请求直连清华域（`no_proxy()`）；
  - 插件通过 `cloud:read` / `cloud:write` 权限调用 facade 暴露的方法。

安全要求：

- token 不写入仓库、文档、云盘数据、日志和错误信息。
- 测试用 token 出现在聊天/终端记录后应立即到 profile 页面重新生成使其失效。
- 插件默认只写用户配置绑定的目标资料库；不得对个人其他资料库做隐式写入或删除。

---

## 3. 接口清单与实测状态

状态说明：✅ 已用真实 token 验证；🔎 路由存在/需认证（未做写操作）；❌ 不可用。

### 3.1 账号与资料库

| 方法 | 路径 | 状态 | 说明 |
|---|---|---|---|
| GET | `/api2/account/info/` | ✅ | 返回 `name`、`email`、`usage`、`total` 等；`email` 可能是内部 `@auth.local` 标识 |
| GET | `/api2/repos/` | ✅ | 可见资料库列表；同一条共享给群组的库可能出现两次（`type=repo` 与 `type=grepo`），须按 `id` 去重 |
| POST | `/api2/repos/` | ✅ | 表单 `name=...` 创建资料库，返回含 `repo_id`、`repo_name`、`head_commit_id` 等；名称 UTF-8 编码需正确 |
| DELETE | `/api2/repos/{repo_id}/` | ✅ | 删除自己拥有的资料库，返回 `"success"` |
| GET | `/api2/repos/{repo_id}/dir/?p=/path` | ✅ | 目录列表；条目字段：`type`(file/dir)、`name`、`id`、`mtime`、`permission`，文件含 `size` |
| POST | `/api2/repos/{repo_id}/dir/?p=/path` | ✅ | 表单 `operation=mkdir&create_parents=true`，成功 201 `"success"` |
| GET | `/api2/repos/{repo_id}/upload-link/?p=/dir` | ✅ | 返回带引号的上传 URL（需去掉引号/换行） |
| POST | `{upload-link}?ret-json=1` | ✅ | multipart：`file`、`parent_dir`、`replace`（`1`/`0`）；返回 `[{name,id,size}]` |
| GET | `/api2/repos/{repo_id}/update-link/?p=/dir` | 🔎 | 更新链路，宿主 `seafile_update_file` 已使用 |
| GET | `/api2/repos/{repo_id}/file/?p=/path` | ✅ | 返回下载 URL；带 token 下载内容，UTF-8 正常 |
| GET | `/api2/repos/{repo_id}/file/detail/?p=/path` | ✅ | 返回 `type/id/name/permission/mtime/last_modified/last_modifier_*/has_draft` 等 |
| GET | `/api2/repos/{repo_id}/file/history/?p=/path` | ✅ | 返回 `commits` 历史版本（含 `id`、`ctime`、`desc`、`rev_file_id`、`user_info`） |
| DELETE | `/api2/repos/{repo_id}/file/?p=/path` | ✅ | 删除文件，返回 `"success"` |
| GET | `/api2/repos/{repo_id}/dir/` 搜索等其余命令 | 🔎 | 宿主已有 `seafile_search`、`seafile_move`、`seafile_delete`、`seafile_share` 等实现 |
| POST | `/api/v2.1/repos/` 等 | ❌ | `OPTIONS /api/v2.1/repos/` 仅 `GET, HEAD, OPTIONS`；创建资料库用 `/api2/repos/` |

### 3.2 群组

| 方法 | 路径 | 状态 | 说明 |
|---|---|---|---|
| GET | `/api/v2.1/groups/` | ✅ | 返回当前账号所在群组：`id/name/owner/created_at/admins/group_quota_usage` |
| POST | `/api/v2.1/groups/` | ✅ | 表单 `name=...`，普通用户可创建，返回 201；**群组名仅允许 ASCII**（字母/数字/空格/`- . ' [ ] _`），中文会 400 |
| GET | `/api/v2.1/groups/{gid}/` | ✅ | 群组详情，含 `owner`、`admins` 内部账号 ID |
| PUT | `/api/v2.1/groups/{gid}/` | 🔎 | 按上游文档支持改名与转让 `owner`；未实测 |
| GET | `/api/v2.1/groups/{gid}/members/` | ✅ | 成员字段：`name`、`email`（内部 `@auth.local`）、`contact_email`（如 `xxx@mails.tsinghua.edu.cn`）、`login_id`（学号）、`is_admin`、`role`（Owner/Admin/Member） |
| POST | `/api/v2.1/groups/{gid}/members/` | ✅ | 表单 `email=<内部 @auth.local 邮箱>`；用 `@mails`/`@tsinghua`/学号会 404 `User ... not found`；需 owner/admin 权限，未授权成员 403 |
| POST | `/api/v2.1/groups/{gid}/members/bulk/` | ✅ | 表单 `emails=内部邮箱1,内部邮箱2`（逗号分隔）；返回 `{success, failed}`，同样只识别内部 `@auth.local` 邮箱 |
| POST | `/api/v2.1/groups/{gid}/members/import/` | 🔎 | 路由存在（未认证 403）；xlsx 导入（列 0 为 email），是否支持联系方式未实测 |
| — | 自助加入/申请加入群组 API | ❌ | 未发现 join/apply 端点（`/join/`、`/join-requests/` 均 404；`/members/join/` 只是单成员路由的 email 参数）；普通成员无法用自己 token 申请入群 |
| PUT | `/api/v2.1/groups/{gid}/members/{email}/` | 🔎 | 设置 `is_admin` / 角色，未实测 |
| GET | `/api/v2.1/groups/{gid}/libraries/` | ✅ | 群组内资料库列表：`repo_id/repo_name/permission/owner_email/owner_name/owner_contact_email/modifier_*/size/is_admin/mtime` |
| GET | `/api/v2.1/shareable-groups/` | ✅ | 可共享到的群组列表 |
| GET | `/api/v2.1/groups/{gid}/group-owned-libraries/` | ❌ | `GET` 返回 `405 Method "GET" not allowed`；`OPTIONS` 显示仅 `POST, OPTIONS` |
| POST | `/api/v2.1/groups/{gid}/group-owned-libraries/` | 🔎 | 路由允许 POST，语义与权限未实测 |
| — | `/api/v2.1/groups/{gid}/invite-links/` | ❌ | 404，该实例未提供 |
| — | `/group-invite/<token>/` | ❌ | 404，无邀请链接页面 |

> 群组成员/资料库中出现的 `contact_email` 才是真实清华邮箱（`@mails.tsinghua.edu.cn`）；
> `email` 字段是 Seafile 内部不透明标识（`@auth.local`），不应展示或作为输入账号。

### 3.3 共享

| 方法 | 路径 | 状态 | 说明 |
|---|---|---|---|
| GET | `/api/v2.1/shared-repos/` | ✅ | 自己共享出去的资料库列表（含 `share_type/group_id/group_name/share_permission`） |
| PUT | `/api/v2.1/shared-repos/{repo_id}/` | ⚠️ 行为异常 | 表单 `share_type=group&group_id=..&permission=rw` 返回 `{"success":true}`，但**实际未生效**（群组库列表仍为空） |
| PUT | `/api2/shared-repos/{repo_id}/?share_type=group&group_id={gid}&permission=rw` | ✅ | 旧接口，调用后立即出现在群组库列表与 `shared-repos` 中 |
| DELETE | `/api2/shared-repos/{repo_id}/?share_type=group&group_id={gid}` | 🔎 | 取消共享，未实测 |
| GET | `/api2/shared-repos/` | ✅ | 旧版列表接口；`OPTIONS` 仅 GET |

> 结论：共享给群组在当前实例应使用 **`PUT /api2/shared-repos/{repo_id}/?...`**；
> 不要仅凭 v2.1 接口返回 `success` 判断成功，需回查 `groups/{gid}/libraries/`。

### 3.4 其他

- WebDAV：`/seafdav/` 未认证返回 `401 Access not authorized`，服务已开启；使用客户端密码认证。
- 配额：实测个人账号 `total = 1,000,000,000,000`（1TB）；群组库容量归属（计入建库人还是群组）
  尚未确认，需后续验证。

---

## 4. 实测关键行为（设计约束）

### 4.1 上传覆盖与冲突

实测（同一资料库）：

- `replace=1` 覆盖同名文件：
  - 返回新的 `id`（内容变化即变化）与 `size`；
  - `mtime` 更新；
  - `file/history` 新增一条历史版本，旧版本仍可查询。
- `replace=0` 上传同名文件：
  - 不报错，服务端自动创建 `probe (1).txt`；
  - 原文件保持不变。
- 没有发现条件写字段（`If-Match` / `expected_rev` 等），因此：
  - 写入前读取 `file/detail` 的 `id` + `mtime` 作为基线；
  - 写入后回读校验；
  - 无法消除的竞态窗口必须用「一条记录一个文件 + 冲突提示 + 临时区」降低影响。

### 4.2 目录与变更检测

- 新建空目录：`type=dir`、`id=0000000000000000000000000000000000000000`；
- 目录内有文件后，目录 `id` 变为 40 位哈希，`mtime` 更新；
- 目录列表的 `mtime` 是秒级时间戳（`int`），v2.1 接口中为带时区 ISO 字符串；
- 变更检测建议使用 `(type, id, mtime, size)` 组合指纹，并显式处理全 0 `id`。

### 4.3 资料库列表重复项

`GET /api2/repos/` 中，用户自己创建并共享给群组的资料库会同时出现：

```
{ id: <repo>, name: "...", type: "repo",  owner: "<user>", permission: "rw" }
{ id: <repo>, name: "...", type: "grepo", owner: "<群组名>", permission: "rw" }
```

现有 `seafile.rs::parse_repos` 已按 `id` 去重并优先保留本人拥有的条目。

### 4.4 群组与所有权

- 群组 `owner` 是单一账号（默认创建者），`admins` 是列表；群组名 API 仅允许 ASCII。
- 实测群组内的资料库均归属个人（`owner_email` 为个人账号）：
  - 建库人离开群组/毕业停用账号时，资料库所有权仍在个人账号上；
  - 班级应使用稳定账号建库，并记录交接方式；或后续验证 `group-owned-libraries` 与转让接口。
- 新建群组后，创建者自动成为 Owner/Admin，成员列表仅创建者。

---

## 5. OneTHU 现有云盘能力与缺口

### 5.1 Rust 宿主（`apps/desktop/src-tauri/src/seafile.rs`）

已有命令包括：账号信息、资料库列表/创建/删除、目录列表、下载、上传、更新文件、
文本上传、递归建目录、删除、移动、搜索、分享链接、共享文件夹给用户、读取分享链接等
（实现走 `/api2/...` 与 `/api/v2.1/share-links` 等接口）。

需要注意的现状：

- `seafile_dir` 当前只返回 `name/kind/size/mtime`，**丢弃了 `id` 与 `permission`**；
- `seafile_repos` 返回的字段包含 `repoType/owner/ownerName/permission/isVirtual` 等，
  但插件 facade 类型只声明了 `id/name/mtime/size`；
- 尚无群组相关命令（建群、成员、群组库、共享给群组）；
- 尚无读取文件内容到内存/缓存的高级封装（插件侧 `download` 直接落到系统下载目录）。

### 5.2 插件 facade（`apps/desktop/src/plugins/facade.ts` + `types.ts`）

现有 `cloud` 命名空间与权限：

| 方法 | 权限 | 说明 |
|---|---|---|
| `repos()` | `cloud:read` | 资料库列表 |
| `list(repoId, path)` | `cloud:read` | 目录内容（仅 name/kind/size/mtime） |
| `search(repoId, query)` | `cloud:read` | 库内文件名搜索 |
| `download(repoId, path)` | `cloud:read` | 下载到 `~/Downloads`，返回本地路径 |
| `upload(repoId, parentDir, localPath, replace)` | `cloud:write` | 上传本地文件 |
| `share(repoId, path, expireDays)` | `cloud:write` | 创建分享链接 |

### 5.3 班务插件需要的宿主扩展（建议）

**P0（班务首版）**

1. `cloud.repos()` 保留 `repoType/owner/ownerName/permission/isVirtual`，便于识别群组库与权限。
2. `cloud.list()` 返回条目补充 `id`、`permission`（用于变更检测、基线比对）。
3. 文件元数据与历史：`cloud.stat(repoId, path)`（返回 `id/mtime/size/permission/...`）、可选 `cloud.history`。
4. 文件读取：不落到系统下载目录的 `cloud.readText(repoId, path)` / `cloud.downloadToCache(...)`，
   供插件解析 JSON/Markdown 与预览。
5. 目录与文件写操作：`cloud.mkdir`、`cloud.move`、`cloud.rename`、`cloud.delete`、`cloud.updateFile`，
   复用 Rust 已有命令并加 `cloud:write` 门禁与写前确认。
6. 大写基础：`cloud` 写操作统一经过 `beforeWrite`/云同意检查。

**P1（群组/建班/成员管理）**

- `cloud.groups.list/detail/create/rename/transfer`；
- `cloud.groups.members.list/addBulk/remove/setAdmin`；
- `cloud.groups.libraries.list/shareToGroup/unshare`；
- 注意群组名 ASCII 限制、`contact_email` 格式、v2.1 共享接口 no-op 坑，统一封装正确行为。

---

## 6. 云端组织架构（定稿）

### 6.1 层级

```
清华云盘群组（班级成员与权限容器）
  ├─ 班务库（主库，群组内可读写）        ← 插件结构化数据
  └─ 材料库（可选，按需共享/只读）      ← 人类可浏览的课程/往年题/模板
```

- 群组名使用 ASCII（如 `Class-2026-01`）；中文班级名放 `meta/class.json` 与资料库名。
- 资料库创建者/所有者应为稳定账号（辅导员/公共账号），并记录交接说明。
- 资料库根目录即插件工作区，结构见下。

### 6.2 班务库目录树

```
/
  README.md
  meta/
    class.json                      # schemaVersion、classId、班级名、当前学期、功能开关
    roles.json                      # 角色规范（非安全边界）
    members/<memberId>.json         # 成员公开资料
  announcements/<id>.md             # 公告：frontmatter + Markdown
  calendar/
    terms/<termId>.json             # 学期校历
    events/<id>.json                # 日程（含重复规则/例外/提醒）
    responses/<eventId>/<memberId>.json
  tasks/<id>.json
  duty/<termId>/<weekStartDate>.json
  resources/index/<resourceId>.json # 资料索引，指向 materials 或本库文件
  memory/
    entries/<id>.md
    pages/<slug>.md
    albums/<albumId>.json
  assets/<sha256>.<ext>             # 内容寻址附件/照片，不可变
  comments/<targetType>/<targetId>/<commentId>.json
  audit/<YYYY-MM-DD>-<deviceId>.jsonl
  incoming/<deviceId>-<uuid>.json   # 两阶段上传暂存区
```

### 6.3 原则

- 一条记录一个文件；高频多人写按用户/评论再拆文件。
- 云端只存权威数据；本地 SQLite 缓存/索引/outbox/提醒状态/凭据；导出 ICS、缩略图、
  静态站等派生内容只在本机按需生成。
- 附件内容寻址且不可变；失败/冲突不静默覆盖，写入走临时区或基线比对。
- 结构化记录删除使用墓碑（`deleted: true, deletedAt`）。
- 数据里不出现 Seafile 专有字段（`repo_id` 只存在本地配置；引用使用逻辑库名 `data`/`materials`
  或相对路径/内容哈希），保证未来迁移只需换存储适配器。
- 时间统一 ISO 8601 带时区（如 `+08:00`）；记录 id 用 ULID/UUID；插件管理的文件名只用
  ASCII 安全字符。

### 6.4 权限与加入流程

- 真实权限边界由云盘群组 ACL 决定；插件角色只控制 UI。
- **邀请邮件/邀请链接**：实测清华云盘群组没有「发送邀请邮件、对方确认后入群」的公开 API
  （群组 invite-links 与 /group-invite/ 均为 404；`/api/v2.1/invitations/` 对普通用户返回 403，
  不是群组邀请入口；官方资料与常见做法均是群主/管理员直接添加或网页端「导入成员」。
  网页端“共享给用户”可能提供通知选项，但与群组邀请不是一回事）。若要提醒同学，可以用
  OneTHU 邮箱能力发送“请把插件里显示的云盘内部账号标识发给班委”的说明，或生成邀请文案/二维码；
  实际入群仍由管理员批量调用成员接口完成。
- 清华实例无群组邀请链接，因此“班级加入码/二维码”只能用于**插件绑定工作区**：
  - 码内容：班级标识、显示名、资料库/群组标识、非秘密校验信息；
  - 不含 token、不授予云盘权限；
  - 同学仍需已被加入群组（辅导员/管理员账号批量添加）或被共享资料库，插件再用本人 token 校验访问权限。
- **成员添加的账号格式（实测）**：群组成员 API 的 `email`/`emails` 参数只识别内部
  `@auth.local` 标识（例如 `52bff178...@auth.local`），不接受 `@mails.tsinghua.edu.cn`、
  `@tsinghua.edu.cn` 或学号。`contact_email` 仅用于展示，`login_id` 是学号。
  因此插件加入流程应为：
  1. 同学在插件中“申请加入”，插件用 `cloud.account().email` 得到本人内部标识，生成申请信息/二维码；
  2. 辅导员/班长在管理端收集这些内部标识（或粘贴列表），由拥有群组 admin/owner token 的
     插件调用 `POST /api/v2.1/groups/{gid}/members/bulk/`（`emails=...`）批量添加；
  3. 加入后同学刷新插件，即可在 `/api2/repos/` 看到群组资料库并绑定。
- 辅导员一键建班流程（待宿主群组 API 补齐后）：
  1. 创建群组（ASCII 名，`POST /api/v2.1/groups/`）；
  2. 创建资料库并共享给群组（`PUT /api2/shared-repos/{repo}/?share_type=group&group_id=...&permission=rw`）；
  3. 按成员内部 `@auth.local` 标识批量添加成员（`members/bulk/`）；
  4. 初始化目录结构与 `meta/class.json`；
  5. 生成班级码/二维码（用于绑定，不授予云盘权限）。

### 6.5 角色模型（辅导员 / 班委 / 同学）

角色分两层，互不混淆：

| 层 | 载体 | 作用 | 是否为安全边界 |
|---|---|---|---|
| 云盘群组角色 | Seafile group：`Owner / Admin / Member` + 资料库 r/rw | 服务端 ACL，决定谁能读/写资料库、谁能管理成员 | ✅ 是 |
| 插件业务角色 | `meta/roles.json` + `meta/members/<memberId>.json` | 辅导员、班长/团支书、班委、同学的身份与界面能力（发布/管理按钮等） | ❌ 否（协作规范） |

**角色定义 `meta/roles.json`**（只放角色模板，不放具体成员，避免多人改同一文件）：

```json
{
  "schemaVersion": 1,
  "roles": {
    "counselor": {
      "label": "辅导员",
      "capabilities": ["announcement.publish", "calendar.manage", "task.manage", "resource.manage", "memory.publish", "member.manage", "role.manage"]
    },
    "classLeader": {
      "label": "班长/团支书",
      "capabilities": ["announcement.publish", "calendar.manage", "task.manage", "duty.manage", "resource.manage", "memory.publish", "member.manage"]
    },
    "committee": {
      "label": "班委",
      "capabilities": ["announcement.publish", "calendar.manage", "task.manage", "resource.manage", "memory.publish"]
    },
    "member": { "label": "同学", "capabilities": [] }
  }
}
```

**成员文件 `meta/members/<memberId>.json`**（一人一文件，改角色只改本人文件）：

```json
{
  "id": "01J...",
  "displayName": "张三",
  "accountId": "<云盘账号内部标识，如 52bff178...@auth.local>",
  "roles": ["classLeader"],
  "publicFields": {}
}
```

规则：

- **身份匹配**：宿主 `cloud.account()` 返回当前账号的 `email`（实际为 `@auth.local` 内部不透明标识），
  插件用它与 `meta/members/*.json` 的 `accountId`（或 `accountIds` 数组）匹配；匹配不到即“未登记成员”，
  默认只读。不要用学号/手机号/真实邮箱作为匹配键或写入共享库。
- **能力判定**：当前成员 `roles` 对应角色模板的 `capabilities` 并集；`meta/roles.json` 缺失时默认只有
  `member`（无管理能力）。角色标签用于界面展示与写操作按钮/命令门禁。
- **辅导员 vs 班委**：辅导员通常是云盘群组 Owner/Admin 或学院公共账号，但业务角色 `counselor`
  可以独立分配（例如辅导员不参与日常排班、只负责公告与审核）；云盘群组 Owner/Admin 与业务
  `role` 不要求一致，但云盘 Owner 转让需要单独交接。
- **安全边界**：业务角色只控制插件 UI/操作流程，不能阻止拥有云盘 rw 权限的人在网页端直接改文件；
  真正防止越权写入依赖云盘群组 ACL（如只给班委 rw，普通同学 ro）。若未来需要强不可伪造权限，
  需要服务端校验或签名/加密机制，文件共享存储本身做不到。
- **换届/交接**：角色变更只编辑对应成员的 `meta/members/<memberId>.json`，并记入可选 `audit/`；
  辅导员/班委换届时同时检查云盘群组 admin 权限与资料库所有者归属。
- **插件内置角色模板**：`onethu.class-affairs` 0.1.0 已读取 `meta/roles.json` 与 `meta/members/`，
  在页面标题与摘要命令中展示当前身份与角色；后续写入功能按 `capabilities` 门禁。

### 6.6 活动记录、班委会议与问卷联动

这三个模块不另起一套数据，而是**引用并聚合**已有实体，避免重复真值：

#### 活动记录（Activities）

日历日程负责“计划时间地点”，活动记录负责“实际发生与沉淀结果”。

- `calendar/events/<eventId>.json`：日程（何时、何地、报名截止等）。
- `activities/<activityId>.json`：活动档案，用 `eventId` 关联日程（可空）：

```json
{
  "id": "01J...",
  "title": "秋季班级出游",
  "termId": "2026-2027-1",
  "eventId": "01J...",
  "status": "held",
  "date": "2026-10-18",
  "organizer": "memberId",
  "summary": "活动简报，简要说明过程与结果",
  "memoryIds": ["01J..."],
  "resourceIds": ["01J..."],
  "assetRefs": ["sha256:..."],
  "surveyId": "01J...",
  "createdAt": "2026-10-01T10:00:00+08:00",
  "updatedAt": "2026-10-19T10:00:00+08:00",
  "revision": 1
}
```

- 页面上展示“活动档案”时可以做成**只读聚合投影**：
  日程时间地点（来自 calendar）+ 报名/问卷（来自 signup/survey）+ 参与人/分工（来自 tasks）+
  照片与记忆（来自 memory entries / assets）+ 资料（resources）+ 会议纪要（meetings）。
- 关联约定：日程/任务/记忆/资料/问卷各自可选携带 `activityId`；活动记录只保存 id 引用，
  不复制正文和时间，避免两处修改冲突。活动归档后写 `status: "held"` 并在 `memory/entries/`
  生成一条 Markdown 记忆挂接。
- 写入权限：`activity.manage`（班委/班长/辅导员）；普通成员可查看聚合页与参与。

#### 班委会议程与纪要（Meetings）

- `meetings/<meetingId>.json`：会议结构化信息与议程/决议，时间可关联 `calendar/events/<id>`；
  纪要正文可放 `minutes` Markdown 字段，或拆 `meetings/minutes/<id>.md`。

```json
{
  "id": "01J...",
  "title": "第 5 次班委例会",
  "termId": "2026-2027-1",
  "eventId": "01J...",
  "date": "2026-12-10T21:00:00+08:00",
  "attendees": ["memberId1", "memberId2"],
  "agenda": [
    { "title": "元旦晚会筹备", "presenter": "memberId1", "durationMin": 10, "decision": "成立筹备组", "done": true }
  ],
  "actionItems": [
    { "text": "收集节目名单", "assignee": "memberId2", "due": "2026-12-15", "taskId": "01J..." }
  ],
  "minutes": "会议纪要 Markdown 正文……",
  "revision": 1
}
```

- `actionItems.taskId` 指向 `tasks/<id>.json`，会议只做引用；一键“转为班务任务”时写入任务文件。
- 权限：`meeting.manage`（班长/团支书/指定班委）；辅导员可给 `meeting.review` 或公告权限。
- **隐私**：班委会议纪要和敏感决议属于班委内部内容，`visibility: "committee"` 只是 UI 过滤，
  不是安全边界；真正的私密内容应放进**仅班委可访问的独立资料库/文件夹共享**，不要依赖字段隐藏。

#### 问卷（Surveys，后期扩展）

- 首版只做事件内轻量报名/回复（`calendar/responses/<eventId>/<memberId>.json`）；
  复杂问卷不自己造表单引擎，优先**外链清华问卷系统**并记录元数据：

```json
{
  "id": "01J...",
  "title": "元旦晚会节目报名",
  "provider": "tsinghua-survey",
  "url": "https://...",
  "eventId": "01J...",
  "activityId": "01J...",
  "deadline": "2026-12-20T23:59:00+08:00",
  "anonymous": false,
  "status": "open",
  "resultAssetRef": null,
  "resultSummary": ""
}
```

- 在日程/活动页面显示“去填写问卷”外链或二维码；截止后把导出的结果文件放
  `assets/` 或 `resources/index/` 并在活动档案中汇总，不在插件内抓取登录态问卷页面。
- 若未来清华问卷提供开放 API，再加 `SurveyAdapter` 抽象（列结构、拉匿名结果、校验截止）。

#### 模块联动关系

| 来源模块 | 引用的主体 | 展示/聚合效果 |
|---|---|---|
| 活动记录 | 日程、任务、报名/问卷、记忆、资料、照片 | 活动档案只读聚合页 |
| 班委会议 | 日程、任务（actionItems）、成员角色 | 会议日程 + 议程 + 纪要 + 待办 |
| 问卷 | 日程/活动、资料库结果附件 | 报名入口、截止提醒、结果沉淀 |
| 共同记忆 | 活动、日程 | 时间线自动出现关联活动与照片 |
| 角色 | 全部写操作 | 按 `capabilities` 显示/允许管理入口 |

### 6.7 角色定向日程与 OneTHU 日历注入

班级日程除了在「班务」页面内展示，还可以按角色注入到 OneTHU 的日程系统，例如：

- 班委例会/班委会议：仅班委（`classLeader` / `committee`）及辅导员可见并注入；
- 主题团日、全班活动：面向全体同学（或指定角色，如 `leagueMember`）注入；
- 特定成员任务/值班：按 `members` 白名单注入。

#### 日程受众字段

`calendar/events/<id>.json` 增加 `audience`：

```json
{
  "id": "01J...",
  "title": "第 5 次班委例会",
  "start": "2026-12-18T21:00:00+08:00",
  "end": "2026-12-18T22:00:00+08:00",
  "category": "committee-meeting",
  "audience": {
    "roles": ["classLeader", "committee", "counselor"],
    "members": [],
    "exclude": []
  }
}
```

- 缺省 `audience` = 全体班级成员可见。
- 匹配规则：当前成员 `roles` 与 `audience.roles` 有交集，或 `memberId` 在 `audience.members` 中，
  且不在 `exclude` 中。未登记成员默认看不到定向日程。
- `audience.roles` 引用的角色可以是 `meta/roles.json` 中已有角色，也可为 `leagueMember` /
  `partyMember` 等班级自定义业务角色（需在角色管理里可分配）。
- 主题团日若面向所有人，直接不写 `audience` 或 `audience.roles: ["member"]`。

#### 隐私与 ACL（重要）

角色过滤是**界面/插件层**的可见性，不是强制保密：

- 若班委会议程、地点、备注等敏感，**不能**只靠 `audience` 放在全班可读的班务库里
  （有云盘账号的同学在网页端能直接看到文件）。
- 应放在**仅班委/辅导员可访问的独立资料库或受限文件夹**（云盘 ACL 控制），
  插件用户通过自己的 token 只能拉到有权访问的那一份日程；再按角色/身份合并展示。
- 公开活动放班务库；班委内部日程放 `committee` 库/目录。插件支持配置多个日程源
  （`data` + `committee`），按当前账号实际可读的源合并。

#### 注入 OneTHU 日程的两种方案

**方案 A（快速 MVP，改插件为主）**：利用现有宿主 `cal` API

- 插件权限增加 `cal:write`（和可选 `cal:read`）。
- 对当前角色匹配的**未来日程**调用：
  `ctx.onethu.cal.add(title, dateYmd, startHm, endHm, { location, note, allDay, local: true })`
  - `local: true` 写入 OneTHU 本机本地日程（不进清华邮箱 CalDAV），避免污染个人邮箱日历。
- 插件本地保存 `eventId + occurrenceStart ↔ cal.uid` 映射，用于后续更新/删除；
  事件变更时 `cal.edit`，删除/角色变化/解绑时 `cal.remove`。
- 限制（宿主当前 `cal.add` 接口）：只支持单日 `dateYmd + startHm/endHm`，无重复规则、无自定义
  来源/颜色、不能指定自定义 UID。因此：
  - 重复日程需由插件按时间窗口（如未来 30–60 天）展开成多条单次日程，
    并处理去重、exdate/overrides 与清理；
  - 标题/note 里可加 `[班务]` 前缀或来源标记，便于识别；
  - 多设备/换绑时要清理旧映射，避免残留日程。

**方案 B（推荐长期，扩宿主）**：在宿主增加插件日程源/扩展 `cal` API

- 扩展 `cal.add/edit` 支持自定义 UID、重复规则（rrule）、来源标签（如 `"班务"`）、
  跨天/全天，或增加独立的插件日历源（`source: "plugin:onethu.class-affairs"`），
  由宿主日程页直接合并渲染插件事件，不写入 `caldav.local`。
- 优点：多设备无重复、角色变化即时生效、支持重复规则与分类颜色、避免污染本地日程；
  缺点：需要改 OneTHU 本体并设计源注册/清理协议。

**方案 B 的日历源协议（宿主主动拉取 + 插件变更通知）**：

不是宿主直接请求云盘 HTTP 接口，而是宿主在日历刷新时**调用插件注册在进程内的
provider 函数**；插件内部再按需经 `ctx.onethu.cloud.*` 拉云盘文件并维护本地缓存。

```js
// 插件激活时注册（需权限，建议新增如 cal:source；源 id 规范 plugin:<pluginId>:<sourceId>）
ctx.registerCalendarSource?.({
  id: "class",                 // → plugin:onethu.class-affairs:class
  title: "班级日程",
  color: "#...",               // 可选，宿主日程页来源配色
  // 快速返回快照：只读内存/本地缓存并展开到范围内，不阻塞 UI
  getEvents(range),            // async (startYmd, endYmd) => CalendarSourceEvent[]
  // 后台同步：宿主判定缓存过期/用户点刷新/应用恢复时调用；内部用 ctx.onethu.cloud.*
  refresh(range),              // async ({ startYmd, endYmd, force }) => void
  notifyChange(),              // 插件提供：数据/角色变化时宿主订阅并重新拉 getEvents
});
```

宿主侧刷新流程：

1. **应用启动 / 插件启用**：插件 `activate()` 注册日历源；停用/卸载时宿主撤销注册，
   来源事件自动从日历视图移除。
2. **打开日程/今日页、切换日期范围、从后台恢复**：宿主枚举内置云日历/本地日程 + 已注册插件源，
   对每个源调用 `getEvents(range)` 拿快照（要求快速返回；插件从本地缓存/内存返回并本地展开重复规则）。
3. **后台刷新**：宿主判断源过期（TTL/上次同步时间）或用户点刷新/写操作后，调用 `refresh(range)`；
   插件内部串行拉云盘、解析、更新缓存，完成后触发变更通知；宿主收到后重新调用 `getEvents`
   并重绘（或插件在 `refresh` 返回新快照）。同一源并发 `refresh` 宿主侧应去重。
4. **写操作**：插件页面里新建/修改/删除班级日程 → 写云盘 → 触发内置变更通知 → 宿主日历同步更新。
5. **失败隔离**：单个插件源抛错/超时（建议宿主 10–15s 超时）只标记该源错误，
   不影响内置云日历/本地日程；无云盘 token 或未同意云盘授权时显示源提示而不是崩溃。
6. **合并入口**：宿主 `cal.agenda()`、今日页、桌面小组件、通知调度等如需包含班级日程，
   统一在宿主侧合并“内置源 + 插件源”的投影；插件只返回**当前身份可见**的事件（角色过滤在插件内完成）。
7. **事件结构**（插件返回）：`uid`（稳定，含 eventId + occurrence，便于宿主去重）、`title`、
   `start`/`end` ISO、`allDay`、`location`、`note`、`sourceId`、`readOnly: true`、可选 `color/category`。
   事件范围由请求范围决定；重复日程由插件按规则在范围内展开并处理 `exdates/overrides`。

迁移路径：先做方案 A 跑通“按角色注入日历”的用户体验；中后期把宿主日历源扩展为
方案 B，插件回调/数据格式不变。

#### 角色变化与生命周期

- 每次同步日程时重新计算当前身份（`members/<id>.json` 的 `roles`）：
  - 新获得某角色 → 注入该角色可见的未来日程；
  - 失去角色/退班/解绑资料库 → 移除由本插件注入且带映射的日程（不删用户手动创建的日程）；
  - 日程改期/取消 → 同步更新或移除注入项。
- 禁止覆盖用户手动修改过的注入项：以 `cal.edit`/`cal.remove` 失败或 uid 不存在时忽略并清理映射。

---

## 7. 待实测清单


1. `members/import/` xlsx 导入是否支持联系方式；普通成员 token 调用 `members/`/`bulk/`
   是否 403（应为管理员权限限制）；以及是否存在按 `contact_email`/学号查内部标识的接口
   （本轮探测常见用户搜索路径均为 404）。
2. 群组只读成员对群组资料库的读/写/建目录/上传/删除服务端 ACL 行为。
3. 群组 owner 转让、资料库所有权转让/交接语义；建库人退出群组后访问变化。
4. `group-owned-libraries` POST 的请求参数、创建后的归属与配额。
5. 中文资料库名/路径/文件名的正确表单编码与 Windows/macOS 客户端兼容性。
6. 配额计入规则（个人库共享给群组 vs 群组库）。
7. 搜索、移动、删除、分享链接等现有宿主命令在群组库 rw/ro 下的实际表现。
8. 轮询频率/限流、单文件大小限制、大目录性能。
9. `replace=1` 覆盖时服务端历史版本保留策略与恢复方式（`file/history` 已能读到记录）。

---

## 8. 参考

- 清华云盘使用指南：<https://cloud.tsinghua.edu.cn/help/>
- 清华云盘信息化用户服务平台：<https://its.tsinghua.edu.cn/1wzcycejdh_content.jsp?urltype=news.NewsContentUrl&wbtreeid=1762&wbnewsid=3861>
- Seafile Web API 文档镜像：<https://github.com/julienschmidt/seafile-docs/blob/master/develop/web_api.md>
- Seafile group libraries API 参考：<https://pkg.go.dev/github.com/Sesame-Disk/sesamefs/internal/api/v2>
- thufs（清华云盘 CLI）：<https://github.com/class-undefined/thufs>
- 宿主现有实现：`apps/desktop/src-tauri/src/seafile.rs`、`apps/desktop/src/plugins/facade.ts`、`apps/desktop/src/plugins/types.ts`
- OneTHU 插件开发指南：`docs/plugin-development.md`
