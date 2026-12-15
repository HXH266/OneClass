/**
 * 零依赖冒烟测试：mock DOM + mock ctx.onethu，验证班务插件核心渲染、写入流程、
 * 角色识别与插件日历源（含 audience 过滤 / 重复规则展开）。
 *
 * 运行：node test/smoke.mjs
 */
import { pathToFileURL } from "node:url";
import path from "node:path";
import assert from "node:assert/strict";

class FakeEl {
  constructor(tag) {
    this.tag = tag;
    this.children = [];
    this.attrs = {};
    this.listeners = {};
    this.dataset = {};
    this.className = "";
    this._text = "";
  }
  append(...xs) { this.children.push(...xs); }
  setAttribute(k, v) { this.attrs[k] = v; }
  addEventListener(t, fn) { (this.listeners[t] ||= []).push(fn); }
  set innerHTML(_) { this.children = []; }
  get innerHTML() { return ""; }
  set textContent(v) { this._text = String(v); this.children = []; }
  get textContent() { return this._text || (this.children || []).map((c) => c.textContent || "").join(" "); }
}
globalThis.Node = FakeEl;
globalThis.document = {
  createElement: (t) => new FakeEl(t),
  createTextNode: (t) => { const x = new FakeEl("#text"); x._text = t; return x; },
};

const pluginUrl = new URL("../plugin.js", import.meta.url).href;
const mod = await import(pluginUrl);

const storage = new Map([["binding", { repoId: "repo1", repoName: "验证库", rootPath: "/", groupId: 58512 }]]);
const files = new Map();
files.set("/meta/class.json", JSON.stringify({ name: "验证班", currentTermId: "2026-2027-1" }));
files.set("/meta/roles.json", JSON.stringify({
  schemaVersion: 1,
  roles: {
    counselor: { label: "辅导员", capabilities: ["announcement.publish", "calendar.manage", "task.manage", "resource.manage", "memory.publish", "activity.manage", "meeting.manage", "survey.manage", "member.manage", "role.manage"] },
    classLeader: { label: "班长", capabilities: [] },
    member: { label: "同学", capabilities: [] },
  },
}));
files.set("/meta/members/m1.json", JSON.stringify({ id: "m1", displayName: "班长", accountId: "abc@auth.local", roles: ["counselor"] }));
files.set("/announcements/a.md", "---\nid: \"a1\"\ntitle: \"旧公告\"\ndate: \"2026-12-15T00:00:00+08:00\"\nauthor: \"m1\"\ntags: [\"notice\"]\npinned: false\nattachments: []\n---\n\n正文");
files.set("/calendar/events/e1.json", JSON.stringify({ id: "e1", title: "班委例会", start: "2026-12-21T21:00:00+08:00", end: "2026-12-21T22:00:00+08:00", audience: { roles: ["counselor"] } }));
files.set("/calendar/events/e2.json", JSON.stringify({ id: "e2", title: "主题团日", start: "2026-12-25T19:00:00+08:00", end: "2026-12-25T21:00:00+08:00" }));
files.set("/tasks/t1.json", JSON.stringify({ id: "t1", title: "任务1", status: "open", due: "2026-12-30" }));
files.set("/resources/index/r1.json", JSON.stringify({ id: "r1", title: "资料1" }));
files.set("/memory/entries/m1.md", "---\ntitle: 记忆\ndate: 2026-09-01\ntags: []\n---\n内容");

const dirs = new Map([
  ["/announcements", ["a.md"]],
  ["/calendar/events", ["e1.json", "e2.json"]],
  ["/tasks", ["t1.json"]],
  ["/resources/index", ["r1.json"]],
  ["/memory/entries", ["m1.md"]],
  ["/meta/members", ["m1.json"]],
  ["/activities", []],
  ["/meetings", []],
  ["/surveys", []],
  ["/materials", ["README.md"]],
]);
const listDir = (p) => (dirs.get(p) || []).map((name) => ({ name, kind: name.includes(".") ? "file" : "dir", id: `id-${name}`, permission: "rw", size: 10, mtime: 1 }));
const writes = [];
let tabCb = null;
let calDef = null;
const commands = {};

const ctx = {
  registerTab() {},
  registerCss() {},
  log() {},
  registerCommand(cmd, fn) { commands[cmd.id] = fn; },
  registerCalendarSource(def) { calDef = def; return () => {}; },
  onethu: {
    settings: { get: () => ({}) },
    storage: {
      get: (k) => (storage.has(k) ? storage.get(k) : null),
      set: (k, v) => storage.set(k, v),
      remove: (k) => storage.delete(k),
      keys: () => [...storage.keys()],
    },
    cloud: {
      account: async () => ({ name: "胡", email: "abc@auth.local", usage: 0, total: 1 }),
      repos: async () => [],
      list: async (_repoId, p) => listDir(p),
      readText: async (_repoId, p) => { if (!files.has(p)) throw new Error("not found " + p); return files.get(p); },
      download: async () => "C:/Downloads/file",
      mkdir: async (_repoId, p) => { if (!dirs.has(p)) dirs.set(p, []); },
      writeText: async (_repoId, parentDir, name, content) => {
        const p = (parentDir === "/" ? "" : parentDir) + "/" + name;
        files.set(p, content);
        const list = dirs.get(parentDir) || [];
        if (!list.includes(name)) list.push(name);
        dirs.set(parentDir, list);
        writes.push(p);
        return content.length;
      },
      remove: async (_repoId, p) => { files.delete(p); writes.push("DEL " + p); },
      stat: async (_repoId, p) => ({ id: "id-" + p.split("/").pop(), name: p.split("/").pop(), kind: "file", size: 1, mtime: 1, permission: "rw", lastModified: "", lastModifierName: "" }),
    },
    ui: {
      onTabReady: (_key, cb) => { tabCb = cb; return () => {}; },
      toast() {},
      confirm: async () => true,
      clipboard: { write: async () => {} },
      form: async (title) => {
        if (title.includes("发布公告")) return { title: "新公告", date: "2026-12-15", tags: "x, y", pinned: "true", body: "新内容" };
        if (title.includes("新建日程")) return { title: "班级大会", date: "2026-12-26", start: "19:00", end: "21:00", allDay: "false", location: "大礼堂", category: "班会", audienceRoles: "", rrule: "", description: "说明" };
        if (title.includes("新建任务")) return { title: "新任务", due: "2026-12-28", assignees: "m1", status: "open", description: "" };
        if (title.includes("发布共同记忆")) return { title: "新记忆", date: "2026-12-15", tags: "mem", activityId: "", body: "记忆内容" };
        if (title.includes("新建活动")) return { typeId: "theme-league-day", title: "主题团日测试" };
        if (title.includes("新建班委会")) return { title: "第 1 次班委会", date: "2026-12-28", start: "21:00", end: "22:00", location: "三教 101", status: "planned", attendees: "m1", agenda: "讨论元旦活动", actionItems: "收节目名单 | m1 | 2026-12-30", decisions: "成立筹备组", minutes: "会议纪要" };
        return null;
      },
    },
  },
};

const dispose = await mod.default(ctx);
const root = new FakeEl("div");
tabCb(root);
await new Promise((r) => setTimeout(r, 100));

const findBtn = (node, label) => {
  if (node.tag === "button" && node.textContent === label) return node;
  for (const c of node.children || []) {
    const f = findBtn(c, label);
    if (f) return f;
  }
  return null;
};
const click = async (label) => {
  const b = findBtn(root, label);
  if (!b) console.log("ROOT_TEXT:", root.textContent.slice(0, 1200));
  assert.ok(b, `button not found: ${label}`);
  await Promise.all((b.listeners.click || []).map((fn) => fn()));
  await new Promise((r) => setTimeout(r, 200));
};

assert.ok(root.textContent.includes("旧公告"), "overview should show existing announcement");
await click("成员与角色");
assert.ok(root.textContent.includes("辅导员") && root.textContent.includes("班长/团支书/党课小组长"), "role should resolve");

await click("公告");
await click("发布公告");
assert.ok(writes.some((w) => w.startsWith("/announcements/ann-")), "announcement should be written");
assert.ok(root.textContent.includes("新公告"), "new announcement should render after reload");

await click("日程");
await click("新建独立日程");
assert.ok(writes.some((w) => w.startsWith("/calendar/events/evt-")), "event should be written");
const calEvents = await calDef.getEvents({ startYmd: "2026-12-20", endYmd: "2026-12-31" });
assert.ok(calEvents.some((e) => e.title === "班级大会"), "calendar source should contain new event");
assert.ok(calEvents.some((e) => e.title === "班委例会"), "audience-matched event should be visible to counselor");
assert.ok(calEvents.some((e) => e.title === "主题团日"), "public event should be visible");

// 活动：自动创建日程 + 自动创建相册文件夹
await click("活动");
assert.ok(root.textContent.includes("班委会"), "committee tab should be visible for counselor");
await click("新建活动");
assert.ok(writes.some((w) => w.startsWith("/activities/act-")), "activity should be written");
assert.ok(!writes.some((w) => /^\/calendar\/events\/evt-act-/.test(w)), "activity should NOT create a separate calendar event file");
assert.ok(writes.some((w) => /^\/albums\/[^/]+\/album\.json$/.test(w)), "activity should auto-create album folder");
assert.ok(root.textContent.includes("主题团日测试"), "new activity detail should render");

// 班委会：不单独创建日程文件，但日历源会自动识别
await click("并返回活动列表".includes("x") ? "x" : "← 返回活动列表");
await click("班委会");
await click("新建班委会");
assert.ok(writes.some((w) => w.startsWith("/meetings/mtg-")), "meeting should be written");
assert.ok(!writes.some((w) => /^\/calendar\/events\/mtg-/.test(w)), "meeting should NOT create a separate calendar event file");
const calAfterActivity = await calDef.getEvents({ startYmd: "2026-12-01", endYmd: "2026-12-31" });
assert.ok(calAfterActivity.some((e) => e.title === "【活动】主题团日测试"), "calendar source should auto-recognize activity");
assert.ok(calAfterActivity.some((e) => e.title === "【班委会】第 1 次班委会"), "calendar source should auto-recognize meeting");
await click("日程");
await click("新建任务");
assert.ok(writes.some((w) => w.startsWith("/tasks/task-")), "task should be written");

await click("相册");
await click("发布记忆");
assert.ok(writes.some((w) => w.startsWith("/memory/entries/mem-")), "memory should be written");

const sum = await commands.summary();
assert.ok(sum.kv.some((x) => x.k === "公告" && x.v === "2"), "summary should reflect new announcement");

// 模拟普通成员看不到定向日程
files.set("/meta/members/m1.json", JSON.stringify({ id: "m1", displayName: "普通同学", accountId: "abc@auth.local", roles: ["member"] }));
await commands.refresh();
const calEventsMember = await calDef.getEvents({ startYmd: "2026-12-20", endYmd: "2026-12-31" });
assert.ok(!calEventsMember.some((e) => e.title === "班委例会"), "targeted event should hide for member role");
assert.ok(calEventsMember.some((e) => e.title === "主题团日"), "public event should still show for member role");
assert.ok(!root.textContent.includes("班委会"), "committee tab should be hidden for member role");
const calMemberNow = await calDef.getEvents({ startYmd: "2026-12-01", endYmd: "2026-12-31" });
assert.ok(!calMemberNow.some((e) => e.title.includes("班委会")), "meeting should be hidden in calendar for member role");
assert.ok(calMemberNow.some((e) => e.title === "【活动】主题团日测试"), "public activity should remain in calendar for member role");

// 申请码 / 二维码离线往返测试
const Q = mod.OneClassQr;
assert.ok(Q, "OneClassQr module should be exported for tests");
const token = Q.encodeToken("52bff178ce344611a37ae8b7d73f849c@auth.local", "验证管理员");
assert.ok(token.startsWith("OC1."), "request token should start with OC1.");
const decoded = Q.decodeToken(token);
assert.equal(decoded.accountId, "52bff178ce344611a37ae8b7d73f849c@auth.local", "token accountId roundtrip");
assert.equal(decoded.displayName, "验证管理员", "token displayName roundtrip");
const matrix = Q.qrMatrix(token);
assert.equal(matrix.length, 33, "QR version 4 matrix should be 33x33");
assert.equal(Q.decodeMatrix(matrix), token, "QR matrix roundtrip");
const scale = 5, margin = 4, n = matrix.length, W = (n + margin * 2) * scale;
const img = new Uint8ClampedArray(W * W * 4).fill(255);
for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (matrix[y][x]) {
  for (let dy = 0; dy < scale; dy++) for (let dx = 0; dx < scale; dx++) {
    const px = (x + margin) * scale + dx, py = (y + margin) * scale + dy, i = (py * W + px) * 4;
    img[i] = img[i + 1] = img[i + 2] = 0;
  }
}
assert.equal(Q.decodeImageData({ width: W, height: W, data: img }), token, "QR image decode roundtrip");
assert.throws(() => Q.decodeToken(token.slice(0, -2)), /校验失败|损坏|不完整/, "corrupted token should fail");

dispose.dispose?.();
console.log("class-affairs smoke OK:", writes.length, "writes,", calEvents.length, "calendar events, QR/token OK");
