# 班务插件实施计划（OneTHU Class Affairs）

> 更新：2026-12-15
>
> 配套文档：`docs/class-affairs-cloud-drive.md`（云盘 API 实测、目录组织、角色模型、扩展模块设计）

---

## 0. 当前状态（已完成）

### 文档
- `docs/class-affairs-cloud-drive.md`：清华云盘 API 实测、目录结构、角色模型（§6.5）、
  活动/会议/问卷设计（§6.6）、成员加入实测、待验证清单。
- `plugins/onethu-class-affairs/README.md`：插件说明。

### 宿主改动
- `apps/desktop/src-tauri/src/seafile.rs`
  - `SeafileEntry` 增加 `id`、`permission`（目录列表/搜索均返回）
  - 新增 `SeafileStat` + `seafile_stat`（文件/目录基线元数据）
  - 新增 `seafile_read_text`（UTF-8 文本读取到内存，默认 2MB 上限）
- `apps/desktop/src-tauri/src/lib.rs`：注册上述命令
- `apps/desktop/src/plugins/facade.ts`
  - `cloud.account()`、`cloud.stat()`、`cloud.readText()`
  - `cloud.mkdir()`、`cloud.move()`、`cloud.remove()`、`cloud.writeText()`
  - `cloud.repos()/list()/search()` 扩展返回字段
- `apps/desktop/src/plugins/types.ts`：同步类型声明
- `apps/desktop/src/state/seafile.ts`：`SeafileEntry` 类型补充 `id/permission`

### 插件骨架 `plugins/onethu-class-affairs/`（0.1.0 只读）
- 单文件 ES 模块 `plugin.js` + `manifest.json` + `README.md`
- 权限：`cloud:read`、`storage`、`ui`、`css`
- 功能：
  - 资料库选择器 / 切换 / 绑定保存（插件 storage）
  - 读取 `meta/class.json`，展示班级名与当前学期
  - 展示公告（Markdown frontmatter）、日程（JSON）、任务、资料索引、共同记忆
  - 读取 `meta/roles.json` + `meta/members/*.json`，通过 `cloud.account()` 匹配当前成员，
    显示身份（辅导员 / 班长/团支书 / 班委 / 同学 / 未登记成员）
  - 本地缓存最近一次数据；手动刷新；插件管理页命令「查看班务摘要」「刷新班务数据」
- 校验：`plugin.js` 语法通过、`tsc --noEmit` 通过、`cargo check` 通过、
  mock DOM 冒烟测试通过（5 类数据渲染 + 角色识别 + 命令返回）

### 云端验证资源
- 验证群组：`OneTHU-Validation-20261215`（`id=58512`）
- 验证资料库：`OneTHU-Class-Validation-20261215`（`repo_id=c23e7879-b087-42d8-8194-3c0f98ab0f22`）
- 已写入 `meta/`、`announcements/`、`calendar/`、`tasks/`、`resources/index/`、`materials/`、
  `memory/`、`assets/` 等目录骨架和示例文件
- **待更新**：验证库的 `meta/roles.json` 与 `meta/members/demo-member-1.json` 仍是初版格式，
  需要改成 §6.5 的 `roles` 模板 + `accountId` 格式后做实机角色联调

---

## 1. 工作前提与约束

### 分支
- 当前工作区在 `fix/ykt-subjective-image-duplicate` 分支上，含与班务无关的本地未提交修改
  （`service.ts`、`facade.ts` 的 remoteConfirm 等）。
- **开工前**：把班务改动整理到独立分支（如 `feat/class-affairs`），避免和雨课堂修复混在一起；
  需要先确认未提交改动哪些保留/提交。

### 已确认的技术事实（详见云盘文档）
- 云盘是全账号 API Token，`Authorization: Token <token>`；宿主已有 token 管理与隐私同意。
- 群组是成员/权限容器，资料库才是存储；实测群组库是「个人资料库共享给群组」。
- 群组名 API 仅允许 ASCII；群组添加成员 API 只接受内部 `@auth.local` 标识
  （不接受 `@mails`/`@tsinghua`/学号）。
- 共享给群组必须用 `/api2/shared-repos/{repo}/?share_type=group&group_id=&permission=rw`；
  v2.1 同名接口返回 success 但未生效。
- 无 If-Match 条件写：`replace=1` 覆盖并留历史，`replace=0` 自动改名 `name (1).ext`；
  写入冲突需要在应用层用基线比对 + 提示处理。
- 空目录 `id` 为全 0；文件 `id` 内容变化即变化；目录列表需兼容 `id` 为空的情况。
- 没有群组邀请链接/邀请邮件 API，没有自助入群/申请入群 API；入群必须由群组 admin/owner 添加。

### 权限与安全原则
- 安全边界：云盘群组 ACL（Owner/Admin/Member + 资料库 r/rw）。
- 插件角色（`roles.json` + `members/*.json`）只做 UI/操作能力门禁。
- 不把学号/手机号/真实邮箱写入共享库；成员身份匹配用 `accountId`（内部 `@auth.local` 标识）。
- 写入云盘前由插件 `ui.confirm` 明确确认；宿主 `cloud:write` 权限单独在 manifest 声明。
- 凭据永不进日志/仓库/共享库。

---

## 2. 目标架构与数据契约

云端目录（班务库根）：

```
/
  README.md
  meta/
    class.json                       # schemaVersion/classId/name/grade/currentTermId/features
    roles.json                       # 角色模板（label + capabilities）
    members/<memberId>.json          # accountId + roles + 公开字段
  announcements/<id>.md
  calendar/
    terms/<termId>.json
    events/<id>.json
    responses/<eventId>/<memberId>.json
  tasks/<id>.json
  duty/<termId>/<weekStart>.json
  resources/index/<resourceId>.json
  materials/                         # 可选；或独立材料资料库（逻辑名 materials）
  activities/<activityId>.json
  meetings/<meetingId>.json
  surveys/<surveyId>.json
  memory/
    entries/<id>.md
    pages/<slug>.md
    albums/<albumId>.json
  assets/<sha256>.<ext>
  comments/<targetType>/<targetId>/<commentId>.json
  audit/<YYYY-MM-DD>-<deviceId>.jsonl
  incoming/<deviceId>-<uuid>.json
```

约定：

- 一条记录一个文件；多人高频写入再拆到用户/评论粒度。
- 云端只存权威数据；本机存缓存、索引、outbox、提醒状态、个人日程映射与派生导出。
- 结构化记录删除写墓碑（`deleted: true, deletedAt`）。
- 写入内容使用逻辑引用（`sha256:`、`resourceId`、`workspace:"materials"`），不写 `repo_id`。
- 时间统一 ISO 8601 带时区；插件管理文件名 ASCII 安全字符，标题在内容里。
- 版本升级靠 `meta/class.json.schemaVersion`。

---

## 3. 分阶段计划

### Phase 0：收尾与联调基线（预计 0.5 天）

- [ ] 整理分支：将当前班务文档/宿主/插件改动切到 `feat/class-affairs`（处理已有未提交改动）
- [ ] 更新云端验证库 `meta/roles.json`、`meta/members/*.json` 为新格式，
      用真实安装插件界面联调：资料库选择、五类数据展示、身份识别、刷新/缓存
- [ ] 在 OneTHU 桌面端实际加载 `plugin.js`（粘贴安装或插件包），确认 tab 样式与宿主布局兼容
- [ ] 补一个可重复运行的插件冒烟测试脚本（mock DOM + mock cloud，放入 `plugins/onethu-class-affairs/test/`）
- [ ] 验收：实机页面可见验证库全部内容；角色显示正确；刷新/离线缓存正常；无控制台报错

### Phase 1：宿主群组/建班 API + 权限确认（预计 1–1.5 天）

宿主 Rust（`seafile.rs` / 新增 `seafile_group.rs` 可选）：

- [ ] `seafile_group_create(name)`：`POST /api/v2.1/groups/`，表单 `name`，校验 ASCII 限制
- [ ] `seafile_group_list()`：`GET /api/v2.1/groups/`
- [ ] `seafile_group_members(group_id)`：`GET /api/v2.1/groups/{gid}/members/`
- [ ] `seafile_group_members_bulk(group_id, emails)`：`POST .../members/bulk/`，
      `emails=` 内部 `@auth.local` 逗号分隔，返回 `{success, failed}`
- [ ] `seafile_group_member_set_admin(group_id, email, is_admin)`（可选，交接/班委设管理员用）
- [ ] `seafile_group_libraries(group_id)`：`GET .../libraries/`
- [ ] `seafile_share_repo_to_group(repo_id, group_id, permission)`：
      必须使用旧接口 `PUT /api2/shared-repos/{repo}/?...`，并回查群组库列表确认生效
- [ ] `seafile_group_search_member`/user 查内部标识的可行方式调研（当前未找到公开接口，
      保留用户自报内部标识方案）
- [ ] `seafile_create_repo` 已有；确认中文资料库名 UTF-8 表单编码正确
- [ ] 注册到 `lib.rs`

宿主一等入口提升（让「班级」像「今日/课程表」一样成为固定一级入口，已确认可以改本体）：

- [ ] 推荐**通用机制**：`registerTab` 增加可选 `primary?: boolean` / `order?: number`，`PluginTabDef` 记录；
      新增统一的 `usePrimaryNav()`/`primaryNavEntries()` 助手，把静态 `NAV` 与 `primary=true` 的插件页合并
      （复用现有 `plugin:<id>:<tab>` 路由，`Page` 联合已支持 `plugin:${string}`、`renderPage.tsx` 已处理）
- [ ] 接入各一级入口消费方，避免多处各自拼接：
      - `HomeSpheres` / `homeSpheres.ts`：primary 插件 tab 进入默认/停靠球与「更多功能」白名单，
        首次出现自动补停靠（参照 `AUTO_DOCK` 的 `added` 机制）
      - `MobileFeatureNavigation.tsx`：移动端功能列表出现「班级」入口
      - `PracticalFeatures.tsx` / `FreeBoard.tsx` / `navigation.ts` 的目录与快捷入口：可搜索/可放置
      - 顶栏页签（`TabStrip`）保持自动打开或由 `openTab("plugin:onethu.class-affairs:main")` 打开
- [ ] 备选简单方案：在宿主内置一个 `class` 一级页并在 `renderPage` 中挂载班务插件页；耦合较高，不作为首选
- [ ] 插件侧：`ctx.registerTab({ id: "main", title: "班级", iconSvg, primary: true })`；
      视需要再加 `nav` 权限，用于深链跳转 `plugin:onethu.class-affairs:main`
- [ ] 验收：桌面首页程序坞/移动端功能列表/功能目录搜索均出现「班级」一级入口，
      打开后渲染班务页；插件停用/卸载时入口自动消失

宿主插件 API / 类型：

- [ ] 决定群组写操作权限模型：复用 `cloud:write` 或新增 `cloud:group`（若新增权限需同步
      `PluginPermission` 类型 + i18n 文案 + 权限说明）；**建议先复用 `cloud:write` 并在 UI 确认**
- [ ] facade `cloud.groups.*` 暴露：`list/create/members/membersBulk/libraries/shareToGroup`
- [ ] 写前确认：`beforeWrite` 当前在 loader 未注入；在插件侧写操作前统一调用 `ui.confirm`
- [ ] 类型与文档同步（`types.ts`、`api-surface` 如需更新）

验收：
- 单元/mock 或实机：普通账号能创建群组、创建资料库、共享给群组并被回查确认；
- 用已存在的成员内部标识调用 bulk 返回预期 `failed/success` 结构；
- 所有失败场景（非管理员 403、中文群组名 400、错误邮箱 404）有可读错误。

### Phase 2：插件 0.2 写入版——班务核心（预计 2–3 天）

插件数据层：

- [ ] 统一 `Workspace` 抽象：binding、路径拼接、目录缓存、`readDoc`、`writeDoc`（stat 基线比对 +
      `writeText` + 回读校验）、`listDir` 兼容缺失目录
- [ ] 冲突检测：写前 `stat` 比较基线 `id/mtime`，不一致时弹窗选择（覆盖/放弃/另存），
      不静默覆盖；失败写 `incoming/` 可后续演进
- [ ] 本地缓存结构深化（按目录 revision 指纹 `(id,mtime,size)` 判断变更）
- [ ] 角色能力工具：`can(capability)`、写按钮/命令按 `capabilities` 隐藏与校验

功能（按顺序）：

- [ ] **建班向导（辅导员/管理员）**：创建群组（ASCII 名）→ 创建资料库 → 共享给群组 →
      初始化目录与 `meta/class.json`/`roles.json`/`README.md` → 生成班级码/邀请说明；
      成员批量导入（粘贴内部账号标识列表，展示 success/failed）
- [ ] **公告管理**：发布/编辑/撤回（Markdown + frontmatter）；置顶；角色 `announcement.publish`
- [ ] **日程管理**：新建/编辑/删除单次日程；全天/跨天；分类；提醒可选（宿主 notify）；
      角色 `calendar.manage`；后续再加重复规则/学期校历
- [ ] **任务管理**：新建/认领/改状态/截止日期；角色 `task.manage`
- [ ] **值班**：先只读周表展示；写入后续迭代
- [ ] **角色管理**：查看成员列表、分配角色（写 `meta/members/<id>.json`），角色 `role.manage`
- [ ] **加入流程**：未绑定/未入群时的引导页：显示本机 `cloud.account().email` 内部标识供复制，
      展示班级码/说明；群组 admin 扫码/输入班级码后可执行成员导入

验收：
- 两台设备不同角色同时写不同记录不冲突；同时改同一公告/日程能检测并提示；
- 普通成员（无 capability）看不到/无法调用写操作；云盘 ro 账号即使绕过 UI 也会被服务端拒绝；
- 断网写入进入待同步或明确失败提示（MVP 可先明确失败，不丢本地草稿）。

### Phase 3：资料库与日程体验增强（预计 2–3 天）

- [ ] **班级资料库**：目录浏览（`cloud.list`）、搜索（`cloud.search`）、文本/Markdown 预览
      （`cloud.readText`）、下载（`cloud.download` 或新增缓存下载命令）；资料索引条目 CRUD；
      支持绑定独立材料资料库（逻辑名 `materials`）
- [ ] **文件上传**：需要宿主新增字节上传命令（如 `seafile_upload_bytes(repoId, parentDir, name,
      base64, replace)`）或复用 `seafile_pick_upload` 桥接，供插件上传附件/资料
- [ ] **日程视图**：月/周列表、学期周次（读取 `calendar/terms`）、按类别筛选；
      可选叠加宿主 `cal.agenda()` 个人日程（需加 `cal:read` 权限，只读展示，不上传个人日程）
- [ ] **日程重复规则**：`rrule` 常用子集 + `exdates`/`overrides`，本地展开；
      “仅此次/此次及以后/整个系列”编辑
- [ ] **角色定向日程 + OneTHU 日历注入**（详见 `docs/class-affairs-cloud-drive.md` §6.7）：
      - 事件字段 `audience: { roles, members, exclude }`；按当前成员角色计算可见性
      - 敏感班委会议程放入仅班委可读的独立资料库/受限文件夹（ACL），不靠字段保密
      - 第一阶段：插件加 `cal:write` 权限，对未来匹配日程调用 `cal.add(..., { local: true })`，
        本地保存 `eventId/occurrence ↔ cal.uid` 映射，日程变更/角色变化/解绑时 `cal.edit`/`cal.remove`；
        重复日程按 30–60 天窗口展开，避免污染清华邮箱 CalDAV
      - 长期：扩展宿主 `cal` API / 插件日历源（自定义来源、rrule、UID、跨天），宿主日程页直接合并渲染
- [ ] **导出**：本地生成 `class-calendar.ics`（不写回云端派生文件）

验收：
- 资料库能浏览验证库 `materials/`、搜索、预览 Markdown 文本、下载文件；
- 资料索引能正确跳到对应材料路径；日程重复规则与学期周次展示正确；
- 个人日程只读叠加且不写回云盘。

### Phase 4：共同记忆 + 活动 + 会议 + 问卷外链（预计 3–4 天）

- [ ] **共同记忆**：`memory/entries/<id>.md` 时间线、标签筛选、全文搜索（本地索引）、
      详情页；`memory/pages/<slug>.md` 长期页面；写入权限 `memory.publish`
- [ ] **附件/相册**：`assets/<sha256>.<ext>` 内容寻址上传（需 Phase 3 字节上传宿主命令）、
      缩略图本地缓存；相册/照片墙可选
- [ ] **活动记录（只读聚合页）**：`activities/<id>.json` CRUD；详情页聚合关联日程/任务/
      报名/问卷/记忆/照片/资料；能力 `activity.manage`
- [ ] **班委会议**：`meetings/<id>.json` 议程/决议/纪要/actionItems；一键把 actionItem 转
      `tasks/<id>.json` 并回填 `taskId`；能力 `meeting.manage`
- [ ] **问卷外链**：`surveys/<id>.json` 元数据、活动/日程内跳转/二维码展示、截止时间；
      不上传抓取登录页；结果附件归档到 resources/assets
- [ ] **评论**：`comments/<targetType>/<targetId>/<commentId>.json` 基础增删（可选）

验收：
- 活动详情页能展示关联的全部内容且来源文件更新后自动反映（只读聚合）；
- 会议纪要里 action item 转任务后任务文件有 `source` 反链；
- 问卷链接展示、二维码生成正常，不发起未授权网络请求。

### Phase 5：迁移抽象与发布（预计 2 天）

- [ ] 存储适配器接口定型：`DocStore/BlobStore`（当前插件内部可先模块化，保持与 Seafile 解耦）
- [ ] `LocalFolderAdapter` / 导入导出 zip（整库导出、导入校验）
- [ ] 插件 README、仓库发布格式（根目录 `plugin.js`）、logo、版本号与变更说明
- [ ] 回归测试：mock DOM 冒烟 + 关键数据解析单测 + 实机验证库联调
- [ ] 文档：安装、权限说明、隐私说明、备份与迁移步骤

---

## 4. 文件改动清单（按阶段）

| 文件/目录 | Phase 0 | Phase 1 | Phase 2 | Phase 3 | Phase 4 |
|---|---|---|---|---|---|
| `apps/desktop/src-tauri/src/seafile.rs` | — | 群组命令 | 如需写入辅助 | 字节上传 | — |
| `apps/desktop/src-tauri/src/lib.rs` | — | 注册 | — | 注册 | — |
| `apps/desktop/src/plugins/facade.ts` | — | 群组 API/确认 | — | 上传/日历 | 评论等按需 |
| `apps/desktop/src/plugins/types.ts` | — | 类型 | — | 类型 | — |
| `apps/desktop/src/state/seafile.ts` | 已有 | — | — | — | — |
| `plugins/onethu-class-affairs/plugin.js` | 联调/测试 | — | 写入版 | 资料库/日程 | 记忆/活动/会议 |
| `plugins/onethu-class-affairs/test/` | mock 冒烟 | — | 冲突/角色测试 | — | — |
| `docs/class-affairs-*.md` | 更新 | 同步结果 | 同步 | 同步 | 同步 |
| `plugins/README.md` | 已有 | — | — | — | — |

---

## 5. 风险与待确认

1. **成员内部账号标识获取**：API 只认 `@auth.local`，目前未找到公开的按邮箱/学号查内部标识接口；
   短期内只能是学生从插件/云盘账号页复制自己的内部标识发给班委。
   若网页端有搜索用户能力但 API 未开放，需继续调研或直接复用网页端接口（需评估稳定性）。
2. **群组 API 权限**：普通用户能否创建群组已实测可以；非 admin 调成员接口应 403（需用第二个账号
   或只读成员身份验证）；群组 owner 转让、资料库所有权交接还需实测。
3. **并发写入**：无 If-Match；MVP 用基线比对 + 冲突弹窗；后续如云端提供 revision 条件写再接。
4. **中文路径与编码**：Git Bash/Windows 下测试注意 URL 编码；实现中统一 `encodeURIComponent`、
      UTF-8 正文与表单。
5. **localStorage 缓存容量**：图片/长文本不能全塞；缓存只存摘要与截断正文，大文件应走本地缓存命令。
6. **私密会议内容**：不能用 JSON 字段当权限；敏感内容进独立受限资料库。
7. **问卷系统**：确认清华问卷是否有开放 API/匿名导出；没有就只做外链与结果附件。
8. **权限新增决策**：群组操作是否复用 `cloud:write` 或新增 `cloud:group`（影响安装确认文案）。
9. **验证库 token**：测试完应吊销旧 token；后续实机联调使用新 token，不写入仓库/文档。

---

## 6. 开工顺序（建议）

1. 建分支、更新验证库角色 schema、实机加载插件验证 Phase 0；
2. 做 Phase 1 宿主群组 API + 建班向导所需的 `cloud.groups.*`；
3. 进入 Phase 2 写入版（先公告 → 日程 → 任务 → 角色管理）；
4. 并行推进 Phase 3 资料库（需求明确、复用现有云盘接口多）；
5. 最后做 Phase 4 聚合（活动/会议/记忆/问卷外链）与 Phase 5 迁移/发布。

---

## 10. 执行记录（2026-12-15 夜间）

分支：`feat/class-affairs`。已提交小步提交：

| 提交 | 内容 |
|---|---|
| `764bd54` | 云盘 API 实测/架构/实施计划文档 |
| `40104c9` | 班务插件只读骨架 |
| `9d0efbc` | 宿主云盘 API 扩展 + 群组/成员/共享接口 |
| `a51f5ef` | 插件页 `primary/order` 提升为固定一级入口（程序坞/移动导航/功能目录） |
| `bbe8234` | 插件只读日历源（`cal:source`）+ 日程页/`cal.agenda` 合并 + 插件 audience 过滤与重复展开 |
| `070ce96` | 插件 0.2.0 写入版：建班向导、公告/日程/任务/资料/记忆/活动/会议/问卷、成员角色、冲突检查 |
| `c6e3512` | 资料库文件上传（`cloud.uploadBytes`）+ 固化 mock 冒烟测试 `plugins/onethu-class-affairs/test/smoke.mjs` |

### 已验证

- `tsc --noEmit` 通过
- `cargo check` 通过（新增 Rust 命令无新警告）
- `vite build` 通过（需将 TMP/TEMP 指向有写权限目录）
- `node tools/i18n-test.mjs` 通过（新增 zh-CN/en-US 词条）
- `node plugins/onethu-class-affairs/test/smoke.mjs` 通过（写入、角色、日历源 audience 过滤）
- 验证库已升级到新角色 schema 与目录结构

### 尚可继续迭代（不影响基本使用）

- 值班表 UI（目录已建，尚未单独渲染/编辑）
- 学期校历术语/课程表叠加与 ICS 导出
- 记忆 wiki 页面/相册/二进制附件（当前 materials 上传已覆盖资料库文件）
- 今日页/桌面小组件/系统通知消费插件日历源（日程页与 `cal.agenda` 已合并）
- `members/import/` xlsx、群组 Owner 转让/交接 UI
- 更强的冲突合并（当前为基线 id 检测 + 覆盖确认）
- 本地 First-class 存储适配器抽象与整库导入导出 zip
