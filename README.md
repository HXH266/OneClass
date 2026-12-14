# OneTHU 班务插件（onethu.class-affairs）

基于清华云盘群组资料库的班级班务看板。当前为 **0.1.0 只读 MVP**：绑定一个云盘资料库后，
读取并展示其中的班务目录，不写入云盘。

## 云盘数据布局

```
/
  meta/class.json                    # 必需：班级元信息（schemaVersion/classId/name/currentTermId）
  announcements/<id>.md              # 公告（YAML frontmatter + Markdown）
  calendar/events/<id>.json          # 班级日程
  tasks/<id>.json                    # 班务任务
  resources/index/<id>.json          # 资料索引
  memory/entries/<id>.md             # 共同记忆
```

完整格式与 API 实测记录见 `docs/class-affairs-cloud-drive.md`。

## 安装与使用

1. 在 OneTHU 中登录并配置清华云盘 API Token（设置 → 云盘）。
2. 设置 → 插件 → 安装插件 → 粘贴 `plugin.js` 全文，或选择本目录的 `manifest.json`（JS 插件）。
3. 打开侧栏「班务」功能页，从可见资料库列表中选择班级资料库。
4. 数据会缓存到插件本地存储；点击「刷新」重新从云盘拉取。

## 角色

插件读取 `meta/roles.json` 的角色模板与 `meta/members/*.json` 的成员 `accountId` / `roles`，
用宿主 `cloud.account()` 匹配当前登录云盘账号，在页面标题与「查看班务摘要」命令中显示身份
（如「辅导员」「班长/团支书」「班委」「同学」「未登记成员」）。完整角色模型见
`docs/class-affairs-cloud-drive.md` §6.5。

## 权限

- `cloud:read`：读取云盘资料库与目录/文件内容、当前账号信息
- `storage`：保存绑定的资料库和最近一次缓存
- `ui` / `css`：注册「班务」功能页与其隔离样式

## 宿主依赖

本插件使用宿主插件云盘 API 的扩展方法（见 `apps/desktop/src/plugins/facade.ts`）：
`cloud.readText(repoId, path, maxBytes?)`、`cloud.stat(...)`，以及 `cloud.list()` 返回的 `id/permission` 字段。
