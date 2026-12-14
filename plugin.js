export const manifest = {
  id: "onethu.class-affairs",
  name: "班务",
  version: "0.1.2",
  author: "HXH266",
  description: "基于清华云盘群组资料库的班务看板：公告、日程、任务、资料索引与共同记忆（只读版）。",
  permissions: ["cloud:read", "storage", "ui", "css", "cal:source"],
};

const PLUGIN_ID = manifest.id;
const TAB_PAGE = `plugin:${PLUGIN_ID}:main`;
const KEY_BINDING = "binding";
const KEY_CACHE = "cache";

const CSS = `
[data-plg="onethu.class-affairs"] .ca-root {
  --ca-radius: 12px;
  padding: 18px 20px 28px;
  color: var(--text-1, #1f2328);
  font-size: 14px;
  line-height: 1.55;
  box-sizing: border-box;
}
[data-plg="onethu.class-affairs"] .ca-root * { box-sizing: border-box; }
[data-plg="onethu.class-affairs"] .ca-head {
  display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; flex-wrap: wrap;
  margin-bottom: 14px;
}
[data-plg="onethu.class-affairs"] .ca-title { font-size: 20px; font-weight: 700; }
[data-plg="onethu.class-affairs"] .ca-meta { margin-top: 2px; color: var(--text-2, #57606a); font-size: 12.5px; }
[data-plg="onethu.class-affairs"] .ca-actions { display: flex; gap: 8px; flex-wrap: wrap; }
[data-plg="onethu.class-affairs"] .ca-btn {
  appearance: none; border: 1px solid var(--border, #d0d7de); background: var(--surface, #fff);
  color: var(--text-1, #1f2328); border-radius: 8px; padding: 6px 12px; font-size: 13px;
  cursor: pointer; transition: background .15s;
}
[data-plg="onethu.class-affairs"] .ca-btn:hover { background: var(--hover, rgba(127,127,127,.12)); }
[data-plg="onethu.class-affairs"] .ca-btn:disabled { opacity: .55; cursor: default; }
[data-plg="onethu.class-affairs"] .ca-btn.ca-primary {
  background: var(--primary, #1f6feb); border-color: var(--primary, #1f6feb); color: var(--on-primary, #fff);
}
[data-plg="onethu.class-affairs"] .ca-banner {
  border: 1px solid var(--border, #d0d7de); background: var(--surface-2, #f6f8fa);
  border-radius: 10px; padding: 10px 12px; margin-bottom: 12px; font-size: 13px;
}
[data-plg="onethu.class-affairs"] .ca-banner.ca-error {
  border-color: var(--red, #d1242f); color: var(--red, #b42318);
  background: var(--red-soft, rgba(209,36,47,.06));
}
[data-plg="onethu.class-affairs"] .ca-banner.ca-warn {
  border-color: var(--amber, #9a6700); color: var(--amber, #7a4b00);
  background: var(--amber-soft, rgba(154,103,0,.06));
}
[data-plg="onethu.class-affairs"] .ca-stats {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); gap: 10px; margin-bottom: 18px;
}
[data-plg="onethu.class-affairs"] .ca-stat {
  border: 1px solid var(--border-soft, #e5e7eb); background: var(--surface, #fff);
  border-radius: var(--ca-radius); padding: 10px 12px;
}
[data-plg="onethu.class-affairs"] .ca-stat-num { font-size: 20px; font-weight: 700; line-height: 1.2; }
[data-plg="onethu.class-affairs"] .ca-stat-label { font-size: 12px; color: var(--text-2, #57606a); margin-top: 2px; }
[data-plg="onethu.class-affairs"] .ca-section { margin-top: 20px; }
[data-plg="onethu.class-affairs"] .ca-section h2 {
  font-size: 15px; font-weight: 650; margin: 0 0 8px; display: flex; align-items: center; gap: 6px;
}
[data-plg="onethu.class-affairs"] .ca-count {
  font-size: 11.5px; font-weight: 500; color: var(--text-3, #6e7781);
  background: var(--surface-2, #f3f4f6); border-radius: 999px; padding: 1px 8px;
}
[data-plg="onethu.class-affairs"] .ca-cards { display: grid; gap: 10px; }
[data-plg="onethu.class-affairs"] .ca-card {
  border: 1px solid var(--border-soft, #e5e7eb); background: var(--surface, #fff);
  border-radius: var(--ca-radius); padding: 12px 14px;
}
[data-plg="onethu.class-affairs"] .ca-card.ca-muted { opacity: .68; }
[data-plg="onethu.class-affairs"] .ca-card-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
[data-plg="onethu.class-affairs"] .ca-card-title { font-size: 14px; font-weight: 650; margin: 0; }
[data-plg="onethu.class-affairs"] .ca-sub { margin-top: 3px; color: var(--text-2, #57606a); font-size: 12px; }
[data-plg="onethu.class-affairs"] .ca-body { margin-top: 7px; white-space: pre-wrap; word-break: break-word; color: var(--text-1, #1f2328); }
[data-plg="onethu.class-affairs"] .ca-tag {
  display: inline-block; font-size: 11px; line-height: 1.5; padding: 1px 7px; border-radius: 999px;
  border: 1px solid var(--border, #d0d7de); color: var(--text-2, #57606a); background: var(--surface-2, #f6f8fa);
}
[data-plg="onethu.class-affairs"] .ca-tag.ca-pin {
  border-color: var(--primary, #1f6feb); color: var(--primary, #1f6feb);
  background: var(--primary-soft, rgba(31,111,235,.08));
}
[data-plg="onethu.class-affairs"] .ca-tag.ca-due {
  border-color: var(--amber, #9a6700); color: var(--amber, #7a4b00);
  background: var(--amber-soft, rgba(154,103,0,.08));
}
[data-plg="onethu.class-affairs"] .ca-empty {
  border: 1px dashed var(--border, #d0d7de); border-radius: var(--ca-radius);
  padding: 14px; text-align: center; color: var(--text-3, #6e7781); font-size: 13px;
}
[data-plg="onethu.class-affairs"] .ca-setup {
  border: 1px solid var(--border-soft, #e5e7eb); background: var(--surface, #fff);
  border-radius: var(--ca-radius); padding: 16px;
}
[data-plg="onethu.class-affairs"] .ca-setup h2 { margin: 0 0 4px; font-size: 16px; }
[data-plg="onethu.class-affairs"] .ca-setup p { margin: 0 0 12px; color: var(--text-2, #57606a); font-size: 13px; }
[data-plg="onethu.class-affairs"] .ca-repos { display: grid; gap: 8px; }
[data-plg="onethu.class-affairs"] .ca-repo {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  width: 100%; text-align: left; border: 1px solid var(--border-soft, #e5e7eb);
  background: var(--surface, #fff); border-radius: 10px; padding: 10px 12px; cursor: pointer;
  color: inherit; font: inherit;
}
[data-plg="onethu.class-affairs"] .ca-repo:hover { border-color: var(--primary, #1f6feb); background: var(--hover, rgba(127,127,127,.06)); }
[data-plg="onethu.class-affairs"] .ca-repo-name { font-weight: 600; }
[data-plg="onethu.class-affairs"] .ca-repo-sub { font-size: 12px; color: var(--text-2, #57606a); margin-top: 2px; }
[data-plg="onethu.class-affairs"] .ca-loading { color: var(--text-2, #57606a); padding: 12px 2px; }
[data-plg="onethu.class-affairs"] .ca-foot { margin-top: 18px; color: var(--text-3, #6e7781); font-size: 12px; }
`;

export default async function activate(ctx) {
  const api = ctx.onethu;
  const h = (tag, attrs, ...children) => {
    const el = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v == null || v === false) continue;
        if (k === "class") el.className = v;
        else if (k === "text") el.textContent = v;
        else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2).toLowerCase(), v);
        else el.setAttribute(k, v === true ? "" : String(v));
      }
    }
    for (const c of children.flat(Infinity)) {
      if (c == null || c === false || c === "") continue;
      el.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return el;
  };

  let rootEl = null;
  let unsubscribeTab = null;
  let calendarDispose = null;
  let binding = null;
  let generation = 0;
  const calendarListeners = new Set();
  const state = {
    loading: false,
    error: "",
    data: null,
    lastSyncAt: 0,
    repos: [],
    reposLoaded: false,
    reposLoading: false,
    reposError: "",
  };

  const safeGet = (key, fallback = null) => {
    try { const v = api.storage.get(key); return v == null ? fallback : v; } catch { return fallback; }
  };
  const safeSet = (key, value) => {
    try { api.storage.set(key, value); } catch { /* 插件存储不可用时忽略 */ }
  };
  const safeRemove = (key) => {
    try { api.storage.remove(key); } catch { /* ignore */ }
  };

  const normalizeRoot = (p) => {
    let s = String(p ?? "/").trim();
    if (!s.startsWith("/")) s = `/${s}`;
    s = s.replace(/\/{2,}/g, "/");
    if (s.length > 1) s = s.replace(/\/+$/, "");
    return s || "/";
  };
  const joinRoot = (root, rel) => {
    const r = normalizeRoot(root);
    const x = String(rel ?? "").replace(/^\/+/, "");
    return r === "/" ? `/${x}` : `${r}/${x}`;
  };
  const fmtDateTime = (value) => {
    if (!value) return "";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    return d.toLocaleString("zh-CN", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false });
  };
  const fmtDate = (value) => {
    if (!value) return "";
    const s = String(value);
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
    return fmtDateTime(s);
  };
  const fmtSize = (n) => {
    const v = Number(n ?? 0);
    if (!Number.isFinite(v) || v <= 0) return "";
    if (v < 1024) return `${v} B`;
    if (v < 1024 * 1024) return `${(v / 1024).toFixed(1)} KB`;
    if (v < 1024 * 1024 * 1024) return `${(v / 1024 / 1024).toFixed(1)} MB`;
    return `${(v / 1024 / 1024 / 1024).toFixed(2)} GB`;
  };
  const excerpt = (text, n = 180) => {
    const s = String(text ?? "").replace(/\s+/g, " ").trim();
    return s.length > n ? `${s.slice(0, n)}…` : s;
  };
  const parseFrontmatter = (text) => {
    const s = String(text ?? "").replace(/\r\n/g, "\n");
    if (!s.startsWith("---\n")) return { meta: {}, body: s };
    const end = s.indexOf("\n---", 4);
    if (end < 0) return { meta: {}, body: s };
    const head = s.slice(4, end);
    const body = s.slice(end + 4).replace(/^\n+/, "");
    const meta = {};
    for (const line of head.split("\n")) {
      const idx = line.indexOf(":");
      if (idx <= 0) continue;
      const key = line.slice(0, idx).trim();
      let val = line.slice(idx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (val === "true") meta[key] = true;
      else if (val === "false") meta[key] = false;
      else if (val.startsWith("[") && val.endsWith("]")) {
        meta[key] = val.slice(1, -1).split(",").map((x) => x.trim().replace(/^["']|["']$/g, "")).filter(Boolean);
      } else meta[key] = val;
    }
    return { meta, body };
  };
  const parseRoleDefs = (raw) => {
    const out = {};
    const src = raw && typeof raw === "object"
      ? (raw.roles && typeof raw.roles === "object" && !Array.isArray(raw.roles) ? raw.roles : raw)
      : {};
    for (const [key, def] of Object.entries(src)) {
      if (!def || typeof def !== "object" || Array.isArray(def)) continue;
      if (!("label" in def) && !("capabilities" in def)) continue;
      out[key] = {
        label: String(def.label || key),
        capabilities: Array.isArray(def.capabilities) ? def.capabilities.map(String) : [],
      };
    }
    return out;
  };
  const normalizeMember = (obj, fallbackId) => {
    if (!obj || typeof obj !== "object") return null;
    const roleList = Array.isArray(obj.roles) ? obj.roles : obj.role ? [obj.role] : [];
    const roles = roleList
      .map((r) => (typeof r === "string" ? r : String(r?.role || r?.id || "")))
      .map((r) => r.trim())
      .filter(Boolean);
    return {
      id: String(obj.id || fallbackId || ""),
      displayName: String(obj.displayName || obj.name || ""),
      accountId: String(obj.accountId || ""),
      accountIds: Array.isArray(obj.accountIds) ? obj.accountIds.map(String) : [],
      roles,
    };
  };
  const resolveMe = (account, members, roleDefs) => {
    const email = String(account?.email ?? "").trim();
    let matched = null;
    if (email) {
      matched = members.find((m) => m.accountId === email || m.accountIds.includes(email)) ?? null;
    }
    const fallbackMember = roleDefs.member ? "member" : "";
    if (!matched) {
      return {
        memberId: "",
        displayName: String(account?.name ?? ""),
        roles: [],
        roleLabels: ["未登记成员"],
        capabilities: [],
        registered: false,
      };
    }
    const roles = matched.roles.length ? matched.roles : (fallbackMember ? [fallbackMember] : []);
    const labels = roles.map((r) => roleDefs[r]?.label || r);
    const capabilities = [...new Set(roles.filter((r) => roleDefs[r]).flatMap((r) => roleDefs[r].capabilities))];
    return {
      memberId: matched.id,
      displayName: matched.displayName || String(account?.name ?? ""),
      roles,
      roleLabels: labels,
      capabilities,
      registered: true,
    };
  };
  const mapLimit = async (items, limit, fn) => {
    const out = new Array(items.length);
    let index = 0;
    const workers = Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, async () => {
      for (;;) {
        const i = index++;
        if (i >= items.length) return;
        out[i] = await fn(items[i], i);
      }
    });
    await Promise.all(workers);
    return out;
  };
  const friendlyError = (e) => {
    const msg = String(e?.message ?? e ?? "未知错误");
    if (/token|云盘|cloud|授权/i.test(msg)) {
      return `${msg}（请确认已在 OneTHU 中配置清华云盘 API Token 并同意云盘访问）`;
    }
    return msg;
  };
  const normalizeBinding = (raw) => {
    if (!raw || typeof raw.repoId !== "string" || !raw.repoId.trim()) return null;
    return {
      repoId: raw.repoId.trim(),
      repoName: String(raw.repoName ?? ""),
      rootPath: normalizeRoot(raw.rootPath ?? "/"),
    };
  };
  const loadBinding = () => {
    binding = normalizeBinding(safeGet(KEY_BINDING));
  };
  const loadCache = () => {
    if (!binding || state.data) return;
    const cached = safeGet(KEY_CACHE);
    if (!cached || cached.repoId !== binding.repoId || normalizeRoot(cached.rootPath) !== binding.rootPath) return;
    const data = cached.data;
    if (!data || typeof data !== "object") return;
    state.data = data;
    state.lastSyncAt = Number(data.syncedAt ?? cached.savedAt ?? 0);
  };
  const saveCache = (data) => {
    if (!binding) return;
    const trim = (s, n = 1200) => String(s ?? "").slice(0, n);
    const compact = {
      classInfo: data.classInfo,
      classError: data.classError,
      issues: data.issues,
      announcements: data.announcements.map((a) => ({ ...a, body: trim(a.body) })),
      events: data.events,
      tasks: data.tasks,
      resources: data.resources,
      memories: data.memories.map((m) => ({ ...m, body: trim(m.body) })),
      me: data.me,
      accountName: data.accountName,
      memberCount: data.members.length,
      syncedAt: data.syncedAt,
      root: data.root,
    };
    safeSet(KEY_CACHE, { repoId: binding.repoId, rootPath: binding.rootPath, savedAt: Date.now(), data: compact });
  };

  const readCloudText = async (rel, maxBytes = 1024 * 1024) => {
    const path = joinRoot(binding.rootPath, rel);
    return await api.cloud.readText(binding.repoId, path, maxBytes);
  };
  const listCloudDir = async (rel) => {
    const path = joinRoot(binding.rootPath, rel);
    try {
      return await api.cloud.list(binding.repoId, path);
    } catch {
      return [];
    }
  };

  const loadData = async () => {
    if (!binding) return;
    const gen = ++generation;
    const current = binding;
    state.loading = true;
    state.error = "";
    render();
    try {
      let classInfo = null;
      let classError = "";
      try {
        const raw = await api.cloud.readText(current.repoId, joinRoot(current.rootPath, "meta/class.json"), 256 * 1024);
        if (raw && raw.trim()) classInfo = JSON.parse(raw);
      } catch (e) {
        classError = friendlyError(e);
      }
      const dirs = ["announcements", "calendar/events", "tasks", "resources/index", "memory/entries", "meta/members"];
      const lists = await Promise.all(dirs.map((d) => listCloudDir(d)));
      const issues = [];
      let roleDefs = {};
      try {
        const rolesRaw = await api.cloud.readText(current.repoId, joinRoot(current.rootPath, "meta/roles.json"), 256 * 1024);
        roleDefs = parseRoleDefs(JSON.parse(rolesRaw));
      } catch {
        roleDefs = {};
      }
      let account = null;
      try {
        account = await api.cloud.account();
      } catch {
        account = null;
      }
      const readJsonFile = async (rel, entry) => {
        try {
          const raw = await readCloudText(`${rel}/${entry.name}`);
          const obj = JSON.parse(raw);
          if (!obj || typeof obj !== "object") throw new Error("JSON 顶层不是对象");
          return obj;
        } catch (e) {
          issues.push(`${rel}/${entry.name}: ${friendlyError(e)}`);
          return null;
        }
      };
      const readMarkdownFile = async (rel, entry) => {
        try {
          const raw = await readCloudText(`${rel}/${entry.name}`);
          return { file: entry.name, ...parseFrontmatter(raw) };
        } catch (e) {
          issues.push(`${rel}/${entry.name}: ${friendlyError(e)}`);
          return null;
        }
      };
      const [announcements, events, tasks, resources, memories, membersRaw] = await Promise.all([
        mapLimit(lists[0].filter((e) => e.kind === "file" && /\.md$/i.test(e.name)), 6, async (e) => {
          const parsed = await readMarkdownFile("announcements", e);
          if (!parsed) return null;
          const meta = parsed.meta || {};
          return {
            id: String(meta.id || e.name.replace(/\.md$/i, "")),
            title: String(meta.title || e.name),
            date: String(meta.date || ""),
            author: String(meta.author || ""),
            tags: Array.isArray(meta.tags) ? meta.tags : [],
            pinned: meta.pinned === true,
            body: parsed.body || "",
            file: e.name,
          };
        }),
        mapLimit(lists[1].filter((e) => e.kind === "file" && /\.json$/i.test(e.name)), 6, async (e) => {
          const obj = await readJsonFile("calendar/events", e);
          if (!obj || obj.deleted === true) return null;
          return {
            id: String(obj.id || e.name.replace(/\.json$/i, "")),
            title: String(obj.title || e.name),
            start: String(obj.start || ""),
            end: String(obj.end || ""),
            allDay: obj.allDay === true,
            location: String(obj.location || ""),
            category: String(obj.category || ""),
            organizer: String(obj.organizer || ""),
            description: String(obj.description || ""),
            audience: obj.audience && typeof obj.audience === "object" ? obj.audience : null,
            recurrence: obj.recurrence && typeof obj.recurrence === "object" ? obj.recurrence : null,
            file: e.name,
          };
        }),
        mapLimit(lists[2].filter((e) => e.kind === "file" && /\.json$/i.test(e.name)), 6, async (e) => {
          const obj = await readJsonFile("tasks", e);
          if (!obj || obj.deleted === true) return null;
          return {
            id: String(obj.id || e.name.replace(/\.json$/i, "")),
            title: String(obj.title || e.name),
            status: String(obj.status || "open"),
            due: String(obj.due || ""),
            assignees: Array.isArray(obj.assignees) ? obj.assignees.map(String) : [],
            file: e.name,
          };
        }),
        mapLimit(lists[3].filter((e) => e.kind === "file" && /\.json$/i.test(e.name)), 6, async (e) => {
          const obj = await readJsonFile("resources/index", e);
          if (!obj || obj.deleted === true) return null;
          const storage = obj.storage && typeof obj.storage === "object" ? obj.storage : {};
          return {
            id: String(obj.id || e.name.replace(/\.json$/i, "")),
            title: String(obj.title || e.name),
            description: String(obj.description || ""),
            course: String(obj.course || ""),
            kind: String(obj.kind || ""),
            tags: Array.isArray(obj.tags) ? obj.tags.map(String) : [],
            library: String(storage.library || ""),
            path: String(storage.path || ""),
            file: e.name,
          };
        }),
        mapLimit(lists[4].filter((e) => e.kind === "file" && /\.md$/i.test(e.name)), 6, async (e) => {
          const parsed = await readMarkdownFile("memory/entries", e);
          if (!parsed) return null;
          const meta = parsed.meta || {};
          return {
            id: String(meta.id || e.name.replace(/\.md$/i, "")),
            title: String(meta.title || e.name),
            date: String(meta.date || ""),
            author: String(meta.author || ""),
            tags: Array.isArray(meta.tags) ? meta.tags : [],
            body: parsed.body || "",
            file: e.name,
          };
        }),
        mapLimit(lists[5].filter((e) => e.kind === "file" && /\.json$/i.test(e.name)), 6, async (e) => {
          const obj = await readJsonFile("meta/members", e);
          return normalizeMember(obj, e.name.replace(/\.json$/i, ""));
        }),
      ]);
      if (gen !== generation || binding?.repoId !== current.repoId) return;
      const clean = (arr) => arr.filter((x) => x && typeof x === "object");
      const members = clean(membersRaw);
      const me = resolveMe(account, members, roleDefs);
      const data = {
        root: current.rootPath,
        classInfo,
        classError,
        issues,
        announcements: clean(announcements).sort((a, b) => Number(b.pinned) - Number(a.pinned) || String(b.date).localeCompare(String(a.date))),
        events: clean(events).sort((a, b) => String(a.start).localeCompare(String(b.start))),
        tasks: clean(tasks).sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999")),
        resources: clean(resources).sort((a, b) => String(a.title).localeCompare(String(b.title), "zh-CN")),
        memories: clean(memories).sort((a, b) => String(b.date).localeCompare(String(a.date))),
        members,
        roles: roleDefs,
        me,
        accountName: String(account?.name ?? ""),
        syncedAt: Date.now(),
      };
      state.data = data;
      state.lastSyncAt = data.syncedAt;
      state.error = "";
      state.loading = false;
      saveCache(data);
      emitCalendarChange();
      render();
    } catch (e) {
      if (gen !== generation) return;
      state.loading = false;
      state.error = friendlyError(e);
      render();
    }
  };

  const parseYmdLocal = (s) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ""));
    if (!m) return NaN;
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getTime();
  };
  const localYmd = (ms) => {
    const d = new Date(ms);
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  };
  const parseRrule = (text) => {
    const out = {};
    for (const part of String(text || "").split(";")) {
      const i = part.indexOf("=");
      if (i > 0) out[part.slice(0, i).trim().toUpperCase()] = part.slice(i + 1).trim();
    }
    return out;
  };
  const expandEventOccurrences = (ev, fromMs, toMs) => {
    const baseStart = Date.parse(String(ev.start || ""));
    if (!Number.isFinite(baseStart)) return [];
    const baseEndParsed = ev.end ? Date.parse(String(ev.end)) : NaN;
    const baseEnd = Number.isFinite(baseEndParsed) && baseEndParsed > baseStart ? baseEndParsed : baseStart + 3600000;
    const duration = baseEnd - baseStart;
    if (!ev.allDay && baseStart <= toMs && baseEnd >= fromMs) {
      const single = { startMs: baseStart, endMs: baseEnd };
      if (!ev.recurrence || !ev.recurrence.rrule) return [single];
      if (ev.recurrence.rrule && ev.recurrence.keepBase !== true) {
        // 展开模式：仍把基准实例交由下方统一展开，避免重复
      }
    }
    const rec = ev.recurrence;
    if (!rec || !rec.rrule) return [];
    const rule = parseRrule(rec.rrule);
    const freq = String(rule.FREQ || "").toUpperCase();
    const interval = Math.max(1, Number(rule.INTERVAL || 1) || 1);
    const maxCount = rule.COUNT ? Math.max(1, Number(rule.COUNT) || 1) : 500;
    const untilRaw = rule.UNTIL;
    let until = Infinity;
    if (untilRaw) {
      const m = /^(\d{4})(\d{2})(\d{2})/.exec(untilRaw);
      const t = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 23, 59, 59).getTime() : Date.parse(untilRaw);
      if (Number.isFinite(t)) until = t;
    }
    const WD = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };
    const byday = rule.BYDAY ? rule.BYDAY.split(",").map((x) => WD[x.trim().toUpperCase().slice(-2)] ?? WD[x.trim().toUpperCase()]).filter((x) => Number.isFinite(x)) : null;
    const exdates = new Set((Array.isArray(rec.exdates) ? rec.exdates : []).map((x) => String(x).slice(0, 10)));
    const overrides = new Map((Array.isArray(rec.overrides) ? rec.overrides : []).map((o) => [String(o?.occurrence || "").slice(0, 10), o]));
    const baseDay = new Date(baseStart);
    baseDay.setHours(0, 0, 0, 0);
    const baseDayStart = baseDay.getTime();
    const timeOfDay = baseStart - baseDayStart;
    const baseWeekday = new Date(baseStart).getDay();
    const baseMonth = new Date(baseStart).getMonth();
    const out = [];
    let generated = 0;
    let guard = 0;
    const day = new Date(baseDay.getTime());
    const maxDayMs = Math.min(toMs + duration, Number.isFinite(until) ? until + 86400000 : toMs + 86400000);
    while (day.getTime() <= maxDayMs && generated < maxCount && guard < 4000) {
      guard++;
      let matches = false;
      if (freq === "DAILY") {
        const diff = Math.round((day.getTime() - baseDayStart) / 86400000);
        matches = diff >= 0 && diff % interval === 0;
      } else if (freq === "WEEKLY") {
        const diffDays = Math.round((day.getTime() - baseDayStart) / 86400000);
        const weekIdx = Math.floor(diffDays / 7);
        const days = byday && byday.length ? byday : [baseWeekday];
        matches = weekIdx >= 0 && weekIdx % interval === 0 && days.includes(day.getDay());
      } else if (freq === "MONTHLY") {
        matches = day.getDate() === new Date(baseStart).getDate() && (day.getMonth() - baseMonth) % interval === 0 && day.getTime() >= baseDayStart;
      }
      if (matches) {
        const occStart = day.getTime() + timeOfDay;
        if (occStart >= baseStart - 1000 && occStart <= until) {
          const ymd = localYmd(occStart);
          if (!exdates.has(ymd)) {
            const ov = overrides.get(ymd);
            if (!ov || ov.cancelled !== true) {
              const os = ov?.start ? Date.parse(String(ov.start)) : occStart;
              const oe = ov?.end ? Date.parse(String(ov.end)) : (Number.isFinite(os) ? os + duration : occStart + duration);
              if (Number.isFinite(os) && Number.isFinite(oe) && os <= toMs && oe >= fromMs) out.push({ startMs: os, endMs: oe });
            }
          }
          generated++;
        }
      }
      day.setDate(day.getDate() + 1);
    }
    return out;
  };
  const eventVisibleTo = (ev, me) => {
    const a = ev.audience;
    if (!a || typeof a !== "object") return true;
    const roles = Array.isArray(a.roles) ? a.roles.map(String) : [];
    const members = Array.isArray(a.members) ? a.members.map(String) : [];
    const exclude = Array.isArray(a.exclude) ? a.exclude.map(String) : [];
    if (!roles.length && !members.length) return true;
    if (roles.includes("*") || roles.includes("all")) return true;
    if (me?.memberId && exclude.includes(me.memberId)) return false;
    if (me?.registered) {
      if (me.memberId && members.includes(me.memberId)) return true;
      if ((me.roles || []).some((r) => roles.includes(String(r)))) return true;
    }
    return false;
  };
  const emitCalendarChange = () => {
    for (const cb of [...calendarListeners]) {
      try { cb(); } catch { /* ignore listener errors */ }
    }
  };
  const getCalendarEvents = async (range) => {
    if (!binding) loadBinding();
    if (!binding) return [];
    if (!state.data) {
      loadCache();
      if (!state.data) await loadData();
    }
    const d = state.data;
    if (!d) return [];
    const today = new Date();
    const startYmd = range?.startYmd || localYmd(today.getTime());
    const endYmd = range?.endYmd || localYmd(today.getTime() + 14 * 86400000);
    const fromMs = parseYmdLocal(startYmd);
    const toMs = parseYmdLocal(endYmd) + 86400000 - 1;
    if (!Number.isFinite(fromMs) || !Number.isFinite(toMs)) return [];
    const out = [];
    for (const ev of d.events || []) {
      if (!eventVisibleTo(ev, d.me)) continue;
      for (const occ of expandEventOccurrences(ev, fromMs, toMs)) {
        const noteParts = [ev.category, ev.description].filter(Boolean);
        out.push({
          uid: `class:${ev.id}:${occ.startMs}`,
          title: ev.title,
          start: new Date(occ.startMs).toISOString(),
          end: new Date(occ.endMs).toISOString(),
          allDay: ev.allDay === true,
          location: ev.location || undefined,
          note: noteParts.length ? noteParts.join(" · ") : undefined,
          color: "#7c3aed",
        });
      }
    }
    return out;
  };

  const loadRepos = async () => {
    if (state.reposLoading) return;
    state.reposLoading = true;
    state.reposError = "";
    render();
    try {
      const list = await api.cloud.repos();
      state.repos = Array.isArray(list) ? list : [];
      state.reposLoaded = true;
    } catch (e) {
      state.reposError = friendlyError(e);
    } finally {
      state.reposLoading = false;
      render();
    }
  };

  const chooseRepo = async (repo) => {
    binding = { repoId: repo.id, repoName: repo.name, rootPath: "/" };
    safeSet(KEY_BINDING, binding);
    safeRemove(KEY_CACHE);
    state.data = null;
    state.error = "";
    state.loading = false;
    generation++;
    render();
    await loadData();
  };

  const resetBinding = () => {
    generation++;
    binding = null;
    safeRemove(KEY_BINDING);
    safeRemove(KEY_CACHE);
    state.data = null;
    state.lastSyncAt = 0;
    state.error = "";
    state.loading = false;
    render();
    void loadRepos();
  };

  const renderHeader = () => {
    const info = state.data?.classInfo;
    const name = info?.name ? String(info.name) : "";
    const term = info?.currentTermId ? `学期 ${info.currentTermId}` : "";
    const repoName = binding?.repoName || (state.repos.find((r) => r.id === binding?.repoId)?.name ?? "");
    const me = state.data?.me;
    const roleText = me
      ? `我：${me.displayName || me.memberId || state.data?.accountName || "当前账号"}（${(me.roleLabels || []).join(" / ") || "成员"}）`
      : "";
    const metaParts = [name, term, binding ? `资料库：${repoName || binding.repoId}` : "", roleText].filter(Boolean);
    return h("div", { class: "ca-head" },
      h("div", {},
        h("div", { class: "ca-title", text: "班务" }),
        h("div", { class: "ca-meta", text: metaParts.join(" · ") || "基于清华云盘群组资料库" }),
      ),
      h("div", { class: "ca-actions" },
        binding ? h("button", { class: "ca-btn", disabled: state.loading, onclick: () => void loadData(), text: state.loading ? "同步中…" : "刷新" }) : null,
        binding ? h("button", { class: "ca-btn", onclick: resetBinding, text: "切换资料库" }) : null,
        !binding ? h("button", { class: "ca-btn", disabled: state.reposLoading, onclick: () => void loadRepos(), text: state.reposLoading ? "加载中…" : "刷新列表" }) : null,
      ),
    );
  };

  const renderSetup = () => {
    const children = [
      h("h2", { text: "选择班级资料库" }),
      h("p", { text: "请选择存放班务数据的清华云盘资料库（建议使用群组公共资料库）。选中后会保存到本机插件设置，只读取 meta、announcements、calendar、tasks、resources、memory 等目录。" }),
    ];
    if (state.reposError) {
      children.push(h("div", { class: "ca-banner ca-error", text: state.reposError }));
    }
    if (state.reposLoading && !state.repos.length) {
      children.push(h("div", { class: "ca-loading", text: "正在获取云盘资料库列表…" }));
    } else if (state.reposLoaded && !state.repos.length && !state.reposError) {
      children.push(h("div", { class: "ca-empty", text: "当前云盘账号没有可见的资料库。请确认已配置云盘 Token 并加入班级群组。" }));
    } else {
      const typeLabel = (r) => {
        if (r.repoType === "group") return "群组";
        if (r.repoType === "shared") return "共享";
        if (r.repoType === "mine") return "个人";
        return r.repoType || "";
      };
      const rows = state.repos.map((r) => {
        const parts = [typeLabel(r), r.ownerName || r.owner || "", r.permission ? `权限 ${r.permission}` : "", fmtSize(r.size)].filter(Boolean);
        return h("button", { class: "ca-repo", onclick: () => void chooseRepo(r) },
          h("div", {},
            h("div", { class: "ca-repo-name", text: r.name || r.id }),
            h("div", { class: "ca-repo-sub", text: parts.join(" · ") || r.id }),
          ),
          h("span", { class: "ca-tag", text: "绑定 →" }),
        );
      });
      children.push(h("div", { class: "ca-repos" }, rows.length ? rows : h("div", { class: "ca-empty", text: "暂无资料库" })));
    }
    return h("div", { class: "ca-setup" }, children);
  };

  const section = (title, items, renderItem, emptyText) => {
    const count = items.length;
    return h("section", { class: "ca-section" },
      h("h2", {}, title, h("span", { class: "ca-count", text: String(count) })),
      count
        ? h("div", { class: "ca-cards" }, items.map(renderItem))
        : h("div", { class: "ca-empty", text: emptyText }),
    );
  };

  const renderMain = () => {
    const data = state.data;
    if (!data) {
      if (state.loading) return h("div", { class: "ca-loading", text: "正在从云盘同步班务数据…" });
      return h("div", { class: "ca-empty", text: "尚无数据，点击「刷新」开始同步。" });
    }
    const info = data.classInfo;
    const nodes = [];
    if (data.classError && data.classError.includes("meta/class.json")) {
      nodes.push(h("div", { class: "ca-banner ca-warn", text: "该资料库可能尚未初始化班务结构（未找到 meta/class.json），仍将展示已存在的目录内容。" }));
    } else if (data.classError && !info) {
      nodes.push(h("div", { class: "ca-banner ca-warn", text: `读取 meta/class.json 失败：${data.classError}` }));
    }
    if (Array.isArray(data.issues) && data.issues.length) {
      nodes.push(h("div", { class: "ca-banner ca-warn", text: `有 ${data.issues.length} 个文件解析失败：${excerpt(data.issues.join("；"), 240)}` }));
    }
    nodes.push(h("div", { class: "ca-stats" },
      [
        ["公告", data.announcements.length],
        ["日程", data.events.length],
        ["任务", data.tasks.length],
        ["资料", data.resources.length],
        ["记忆", data.memories.length],
      ].map(([label, num]) => h("div", { class: "ca-stat" },
        h("div", { class: "ca-stat-num", text: String(num) }),
        h("div", { class: "ca-stat-label", text: label }),
      )),
    ));

    nodes.push(section("公告", data.announcements, (a) => h("article", { class: "ca-card" },
      h("div", { class: "ca-card-head" },
        h("h3", { class: "ca-card-title", text: a.title }),
        a.pinned ? h("span", { class: "ca-tag ca-pin", text: "置顶" }) : null,
        ...(a.tags || []).map((t) => h("span", { class: "ca-tag", text: `#${t}` })),
      ),
      h("div", { class: "ca-sub", text: [fmtDateTime(a.date), a.author].filter(Boolean).join(" · ") }),
      a.body ? h("div", { class: "ca-body", text: excerpt(a.body, 220) }) : null,
    ), "暂无公告"));

    const now = Date.now();
    nodes.push(section("日程", data.events, (ev) => {
      const endTs = ev.end ? new Date(ev.end).getTime() : NaN;
      const past = Number.isFinite(endTs) && endTs < now;
      return h("article", { class: `ca-card${past ? " ca-muted" : ""}` },
        h("div", { class: "ca-card-head" },
          h("h3", { class: "ca-card-title", text: ev.title }),
          ev.category ? h("span", { class: "ca-tag", text: ev.category }) : null,
          past ? h("span", { class: "ca-tag", text: "已结束" }) : null,
        ),
        h("div", { class: "ca-sub", text: [ev.allDay ? fmtDate(ev.start) : fmtDateTime(ev.start), ev.location].filter(Boolean).join(" · ") }),
        ev.description ? h("div", { class: "ca-body", text: excerpt(ev.description, 160) }) : null,
      );
    }, "暂无班级日程"));

    nodes.push(section("任务", data.tasks, (t) => {
      const done = /done|closed|completed/i.test(t.status);
      return h("article", { class: `ca-card${done ? " ca-muted" : ""}` },
        h("div", { class: "ca-card-head" },
          h("h3", { class: "ca-card-title", text: t.title }),
          h("span", { class: "ca-tag", text: done ? "已完成" : t.status === "open" ? "进行中" : t.status }),
          t.due ? h("span", { class: "ca-tag ca-due", text: `截止 ${fmtDate(t.due)}` }) : null,
        ),
        t.assignees?.length ? h("div", { class: "ca-sub", text: `负责人：${t.assignees.join("、")}` }) : null,
      );
    }, "暂无班务任务"));

    nodes.push(section("资料索引", data.resources, (r) => h("article", { class: "ca-card" },
      h("div", { class: "ca-card-head" },
        h("h3", { class: "ca-card-title", text: r.title }),
        r.course ? h("span", { class: "ca-tag", text: r.course }) : null,
        r.kind ? h("span", { class: "ca-tag", text: r.kind }) : null,
        ...(r.tags || []).map((t) => h("span", { class: "ca-tag", text: `#${t}` })),
      ),
      r.description ? h("div", { class: "ca-body", text: excerpt(r.description, 160) }) : null,
      r.path ? h("div", { class: "ca-sub", text: `位置：${r.library ? `${r.library}:` : ""}${r.path}` }) : null,
    ), "暂无资料索引"));

    nodes.push(section("共同记忆", data.memories, (m) => h("article", { class: "ca-card" },
      h("div", { class: "ca-card-head" },
        h("h3", { class: "ca-card-title", text: m.title }),
        ...(m.tags || []).map((t) => h("span", { class: "ca-tag", text: `#${t}` })),
      ),
      h("div", { class: "ca-sub", text: [fmtDate(m.date), m.author].filter(Boolean).join(" · ") }),
      m.body ? h("div", { class: "ca-body", text: excerpt(m.body, 180) }) : null,
    ), "暂无共同记忆"));

    nodes.push(h("div", {
      class: "ca-foot",
      text: `上次同步：${fmtDateTime(new Date(data.syncedAt).toISOString())}${state.loading ? "（正在刷新…）" : ""}`,
    }));
    return h("div", {}, nodes);
  };

  const render = () => {
    if (!rootEl) return;
    rootEl.innerHTML = "";
    const content = [];
    if (state.error) content.push(h("div", { class: "ca-banner ca-error", text: state.error }));
    content.push(binding ? renderMain() : renderSetup());
    rootEl.append(h("div", { class: "ca-root" }, renderHeader(), content));
  };

  const onTabReady = (root) => {
    rootEl = root;
    loadBinding();
    if (binding) loadCache();
    render();
    if (binding) {
      if (!state.data || Date.now() - state.lastSyncAt > 60_000) void loadData();
    } else if (!state.reposLoaded && !state.reposLoading) {
      void loadRepos();
    }
  };

  ctx.registerTab({
    id: "main",
    title: "班级",
    primary: true,
    order: 20,
    iconSvg: '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="12" height="11" rx="2"/><path d="M2 6.5h12M5 2v2.5M11 2v2.5M5 9.5h3M5 11.8h5"/></svg>',
  });
  ctx.registerCss(CSS);
  unsubscribeTab = api.ui.onTabReady(TAB_PAGE, onTabReady);
  if (typeof ctx.registerCalendarSource === "function") {
    try {
      calendarDispose = ctx.registerCalendarSource({
        id: "class",
        title: "班级日程",
        color: "#7c3aed",
        getEvents: (range) => getCalendarEvents(range),
        refresh: async () => {
          if (!binding) loadBinding();
          if (binding) await loadData();
        },
        subscribeChange: (cb) => {
          calendarListeners.add(cb);
          return () => calendarListeners.delete(cb);
        },
      });
    } catch (e) {
      ctx.log?.("registerCalendarSource failed: " + (e?.message || e));
    }
  }

  const summary = () => {
    if (!binding) return { text: "尚未绑定班级资料库，请打开「班务」页面选择资料库。" };
    if (!state.data) return { text: "班务数据尚未同步，请打开「班务」页面或执行「刷新班务数据」命令。" };
    const d = state.data;
    const info = d.classInfo;
    const upcoming = d.events.filter((ev) => {
      const ts = new Date(ev.start).getTime();
      return Number.isFinite(ts) && ts >= Date.now() - 24 * 3600 * 1000;
    }).slice(0, 5);
    const meText = d.me
      ? `${d.me.displayName || d.me.memberId || d.accountName || "当前账号"}（${(d.me.roleLabels || []).join(" / ") || "成员"}）`
      : "";
    return {
      text: `${info?.name || binding.repoName || "班级"} · 班务摘要`,
      markdown: `${info?.currentTermId ? `当前学期：${info.currentTermId}\n\n` : ""}上次同步：${fmtDateTime(new Date(d.syncedAt).toISOString())}`,
      kv: [
        { k: "我的身份", v: meText || "未知" },
        { k: "公告", v: String(d.announcements.length) },
        { k: "日程", v: String(d.events.length) },
        { k: "任务", v: String(d.tasks.length) },
        { k: "资料", v: String(d.resources.length) },
        { k: "共同记忆", v: String(d.memories.length) },
      ],
      items: upcoming.map((ev) => ({
        title: ev.title,
        subtitle: [fmtDateTime(ev.start), ev.location].filter(Boolean).join(" · "),
      })),
    };
  };

  ctx.registerCommand({ id: "summary", title: "查看班务摘要" }, () => summary());
  ctx.registerCommand({ id: "refresh", title: "刷新班务数据" }, async () => {
    if (!binding) return "尚未绑定班级资料库，请先打开「班务」页面选择资料库。";
    await loadData();
    if (state.error) return `刷新失败：${state.error}`;
    const d = state.data;
    return `已刷新：公告 ${d?.announcements.length ?? 0} 条、日程 ${d?.events.length ?? 0} 条、任务 ${d?.tasks.length ?? 0} 条、资料 ${d?.resources.length ?? 0} 条、记忆 ${d?.memories.length ?? 0} 条。`;
  });

  ctx.log?.("onethu.class-affairs 已加载（只读班务看板）");

  return {
    dispose() {
      generation++;
      unsubscribeTab?.();
      unsubscribeTab = null;
      try { calendarDispose?.(); } catch { /* ignore */ }
      calendarDispose = null;
      calendarListeners.clear();
      rootEl = null;
    },
  };
}
