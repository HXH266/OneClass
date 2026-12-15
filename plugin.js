export const manifest = {
  id: "onethu.class-affairs",
  name: "OneClass",
  version: "0.3.35",
  author: "HXH266",
  description: "基于清华云盘群组资料库的班级班务：总览班级卡片、公告、活动（清华班团模板/自动建日程与相册）、日程、班委会、相册、资料库、共同记忆与成员角色，支持按角色注入 OneTHU 日历。",
  permissions: ["cloud:read", "cloud:write", "storage", "ui", "css", "cal:source"],
};

const PLUGIN_ID = manifest.id;
const TAB_PAGE = `plugin:${PLUGIN_ID}:main`;
const KEY_BINDING = "binding";
const KEY_CACHE = "cache";

const LEADER_CAPABILITIES = ["announcement.publish", "calendar.manage", "task.manage", "duty.manage", "resource.manage", "memory.publish", "activity.manage", "meeting.manage", "survey.manage", "member.manage", "role.manage", "class.manage"];
const DEFAULT_ROLES = {
  counselor: {
    label: "辅导员",
    capabilities: ["announcement.publish", "calendar.manage", "task.manage", "resource.manage", "memory.publish", "activity.manage", "meeting.manage", "survey.manage", "member.manage", "role.manage", "class.manage"],
  },
  classLeader: {
    label: "班长/团支书/党课小组长",
    capabilities: [...LEADER_CAPABILITIES],
  },
  committee: {
    label: "班委",
    capabilities: ["announcement.publish", "calendar.manage", "task.manage", "resource.manage", "memory.publish", "activity.manage", "meeting.manage", "survey.manage"],
  },
  member: { label: "同学", capabilities: [] },
};

const DEFAULT_ACTIVITY_TEMPLATES = [
  { id: "theme-league-day", label: "主题团日", category: "团日", defaultStart: "14:00", defaultEnd: "16:00", audienceRoles: "", description: "团支部主题教育活动：围绕时事热点与支部事业，可采用情景短剧、圆桌讨论、知识竞赛、联合支部等形式；融入党课小组元素可成为主题党团日。" },
  { id: "party-league-day", label: "主题党团日", category: "团日", defaultStart: "14:00", defaultEnd: "16:00", audienceRoles: "", description: "党团共建的主题团日，包含党课小组/党支部元素（如理论1+1、读书分享、实践成果展示等）。" },
  { id: "branch-cause", label: "支部事业", category: "团日", defaultStart: "14:00", defaultEnd: "16:00", audienceRoles: "", description: "团支部学期/学年重点事业活动，主题团日常围绕支部事业展开。" },
  { id: "deep-root", label: "深根计划（入党积极分子）", category: "党课小组", defaultStart: "09:00", defaultEnd: "12:00", audienceRoles: "", description: "面向入党积极分子的“理论+实践”活动：参观校史馆/红色教育基地、共走红色专线、志愿服务、访谈调研、校外实践等；注意考勤、留存照片与活动总结。" },
  { id: "guben-reading", label: "固本计划读书会", category: "读书会", defaultStart: "19:00", defaultEnd: "21:00", audienceRoles: "", description: "党课小组一学期精读一本书，一般至少两次集中读书分享会。" },
  { id: "reading-club", label: "专题读书会", category: "读书会", defaultStart: "19:00", defaultEnd: "21:00", audienceRoles: "", description: "围绕指定书籍/文献的分享与讨论。" },
  { id: "theory-1-1", label: "理论1+1", category: "理论学习", defaultStart: "19:00", defaultEnd: "21:00", audienceRoles: "", description: "与党支部联合开展的理论学习活动（主题党团日常与其互通）。" },
  { id: "class-practice", label: "班团实践 / 学期中实践", category: "实践", defaultStart: "09:00", defaultEnd: "17:00", audienceRoles: "", description: "班团实践活动：校内外参观、社会调研、走访访谈、学期中实践等。" },
  { id: "volunteer", label: "志愿服务", category: "志愿", defaultStart: "09:00", defaultEnd: "11:00", audienceRoles: "", description: "“清”年爱劳动、校园志愿服务、社区服务等。" },
  { id: "class-meeting", label: "班会", category: "班会", defaultStart: "19:00", defaultEnd: "20:30", audienceRoles: "", description: "班级事务通知、总结与讨论。" },
  { id: "committee-meeting", label: "班委会", category: "班委会", defaultStart: "21:00", defaultEnd: "22:00", audienceRoles: "classLeader, committee, counselor", description: "班委例会、工作分工与议事。" },
  { id: "class-activity", label: "班级团建 / 文体活动", category: "班级活动", defaultStart: "14:00", defaultEnd: "17:00", audienceRoles: "", description: "班级团建、出游、聚餐、文体比赛等。" },
  { id: "other", label: "其他活动", category: "其他", description: "" },
];

const LEADER_ROLE_ALIASES = new Set(["leagueSecretary", "partyGroupLeader"]);
const CAP_LABELS = {
  "announcement.publish": "发布公告",
  "calendar.manage": "管理日程",
  "task.manage": "管理任务",
  "duty.manage": "管理值班",
  "resource.manage": "管理资料库",
  "memory.publish": "发布共同记忆",
  "activity.manage": "管理活动",
  "meeting.manage": "管理班委会",
  "survey.manage": "管理问卷",
  "member.manage": "管理成员",
  "role.manage": "管理角色",
  "class.manage": "编辑班级信息",
};

const WORKSPACE_DIRS = [
  "meta", "meta/members", "announcements",
  "calendar", "calendar/terms", "calendar/events", "calendar/responses",
  "tasks", "duty",
  "resources", "resources/index", "materials",
  "memory", "memory/entries", "memory/pages", "memory/albums",
  "activities", "albums", "meetings", "surveys",
  "assets", "comments", "audit", "incoming",
];

const CSS = `
[data-plg="onethu.class-affairs"] .ca-root {
  --ca-radius: 12px;
  --ca-card-bg: var(--surface, #ffffff);
  --ca-soft-bg: var(--surface-2, #fcfcfb);
  --ca-card-border: var(--border-soft, rgba(33, 33, 32, .12));
  --ca-card-shadow: 0 1px 2px rgba(33, 33, 32, .04), 0 4px 12px rgba(33, 33, 32, .03);
  padding: 18px 20px 28px; color: var(--text-1, #1f2328); font-size: 14px; line-height: 1.55; box-sizing: border-box;
}
[data-plg="onethu.class-affairs"] .ca-root * { box-sizing: border-box; }
[data-plg="onethu.class-affairs"] .ca-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 10px; }
[data-plg="onethu.class-affairs"] .ca-title { font-size: 20px; font-weight: 700; }
[data-plg="onethu.class-affairs"] .ca-meta { margin-top: 2px; color: var(--text-2, #57606a); font-size: 12.5px; }
[data-plg="onethu.class-affairs"] .ca-actions { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
[data-plg="onethu.class-affairs"] .ca-btn {
  appearance: none; border: 1px solid var(--border, #d0d7de); background: var(--ca-card-bg, var(--surface, #fff));
  color: var(--text-1, #1f2328); border-radius: 8px; padding: 6px 12px; font-size: 13px; cursor: pointer;
}
[data-plg="onethu.class-affairs"] .ca-btn:hover { background: var(--hover, rgba(127,127,127,.12)); }
[data-plg="onethu.class-affairs"] .ca-btn:disabled { opacity: .55; cursor: default; }
[data-plg="onethu.class-affairs"] .ca-btn.ca-primary { background: var(--primary, #1f6feb); border-color: var(--primary, #1f6feb); color: var(--on-primary, #fff); }
[data-plg="onethu.class-affairs"] .ca-btn.ca-small { padding: 3px 8px; font-size: 12px; border-radius: 6px; }
[data-plg="onethu.class-affairs"] .ca-btn.ca-danger { border-color: var(--red, #d1242f); color: var(--red, #b42318); }
[data-plg="onethu.class-affairs"] .ca-nav { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin: 4px 0 14px; padding: 6px; border: 1px solid var(--ca-card-border, var(--border-soft, #e5e7eb)); border-radius: 12px; background: var(--ca-card-bg, var(--surface, #fff)); box-shadow: var(--ca-card-shadow, none); }
[data-plg="onethu.class-affairs"] .ca-nav-tabs { display: flex; gap: 4px; flex-wrap: wrap; flex: 1; min-width: 0; }
[data-plg="onethu.class-affairs"] .ca-nav-tail { display: flex; align-items: center; gap: 6px; margin-left: auto; flex: none; }
[data-plg="onethu.class-affairs"] .ca-nav-btn {
  appearance: none; border: 1px solid transparent; background: transparent; color: var(--text-1, #212120);
  border-radius: 8px; padding: 6px 13px; font-size: 13.5px; font-weight: 500; cursor: pointer;
}
[data-plg="onethu.class-affairs"] .ca-nav-btn:hover { background: var(--hover, rgba(127,127,127,.10)); }
[data-plg="onethu.class-affairs"] .ca-nav-btn.is-active { background: var(--primary, #1f6feb); border-color: var(--primary, #1f6feb); color: var(--on-primary, #fff); font-weight: 600; }
[data-plg="onethu.class-affairs"] .ca-banner { border: 1px solid var(--border, #d0d7de); background: var(--surface-2, #f6f8fa); border-radius: 10px; padding: 10px 12px; margin-bottom: 12px; font-size: 13px; white-space: pre-wrap; }
[data-plg="onethu.class-affairs"] .ca-banner.ca-error { border-color: var(--red, #d1242f); color: var(--red, #b42318); background: var(--red-soft, rgba(209,36,47,.06)); }
[data-plg="onethu.class-affairs"] .ca-banner.ca-warn { border-color: var(--amber, #9a6700); color: var(--amber, #7a4b00); background: var(--amber-soft, rgba(154,103,0,.06)); }
[data-plg="onethu.class-affairs"] .ca-banner.ca-ok { border-color: var(--green, #1a7f37); color: var(--green, #116329); background: var(--green-soft, rgba(26,127,55,.06)); }
[data-plg="onethu.class-affairs"] .ca-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); gap: 10px; margin-bottom: 18px; }
[data-plg="onethu.class-affairs"] .ca-stat { border: 1px solid var(--border-soft, #e5e7eb); background: var(--ca-card-bg, var(--surface, #fff)); border-radius: var(--ca-radius); padding: 10px 12px; }
[data-plg="onethu.class-affairs"] .ca-stat-num { font-size: 20px; font-weight: 700; line-height: 1.2; }
[data-plg="onethu.class-affairs"] .ca-stat-label { font-size: 12px; color: var(--text-2, #57606a); margin-top: 2px; }
[data-plg="onethu.class-affairs"] .ca-section { margin-top: 16px; }
[data-plg="onethu.class-affairs"] .ca-section-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; flex-wrap: wrap; }
[data-plg="onethu.class-affairs"] .ca-section h2 { font-size: 15px; font-weight: 650; margin: 0; display: flex; align-items: center; gap: 6px; }
[data-plg="onethu.class-affairs"] .ca-count { font-size: 11.5px; font-weight: 500; color: var(--text-3, #6e7781); background: var(--surface-2, #f3f4f6); border-radius: 999px; padding: 1px 8px; }
[data-plg="onethu.class-affairs"] .ca-cards { display: grid; gap: 10px; }
[data-plg="onethu.class-affairs"] .ca-card { border: 1px solid var(--border-soft, #e5e7eb); background: var(--ca-card-bg, var(--surface, #fff)); border-radius: var(--ca-radius); padding: 12px 14px; }
[data-plg="onethu.class-affairs"] .ca-card.ca-muted { opacity: .68; }
[data-plg="onethu.class-affairs"] .ca-card-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
[data-plg="onethu.class-affairs"] .ca-card-title { font-size: 14px; font-weight: 650; margin: 0; }
[data-plg="onethu.class-affairs"] .ca-card-actions { margin-left: auto; display: flex; gap: 6px; flex-wrap: wrap; }
[data-plg="onethu.class-affairs"] .ca-sub { margin-top: 3px; color: var(--text-2, #57606a); font-size: 12px; }
[data-plg="onethu.class-affairs"] .ca-body { margin-top: 7px; white-space: pre-wrap; word-break: break-word; color: var(--text-1, #1f2328); }
[data-plg="onethu.class-affairs"] .ca-tag { display: inline-block; font-size: 11px; line-height: 1.5; padding: 1px 7px; border-radius: 999px; border: 1px solid var(--border, #d0d7de); color: var(--text-2, #57606a); background: var(--surface-2, #f6f8fa); }
[data-plg="onethu.class-affairs"] .ca-tag.ca-pin { border-color: var(--primary, #1f6feb); color: var(--primary, #1f6feb); background: var(--primary-soft, rgba(31,111,235,.08)); }
[data-plg="onethu.class-affairs"] .ca-tag.ca-due { border-color: var(--amber, #9a6700); color: var(--amber, #7a4b00); background: var(--amber-soft, rgba(154,103,0,.08)); }
[data-plg="onethu.class-affairs"] .ca-empty { border: 1px dashed var(--border, #d0d7de); border-radius: var(--ca-radius); padding: 14px; text-align: center; color: var(--text-3, #6e7781); font-size: 13px; }
[data-plg="onethu.class-affairs"] .ca-setup { border: 1px solid var(--border-soft, #e5e7eb); background: var(--ca-card-bg, var(--surface, #fff)); border-radius: var(--ca-radius); padding: 16px; }
[data-plg="onethu.class-affairs"] .ca-setup h2 { margin: 0 0 4px; font-size: 16px; }
[data-plg="onethu.class-affairs"] .ca-setup p { margin: 0 0 12px; color: var(--text-2, #57606a); font-size: 13px; }
[data-plg="onethu.class-affairs"] .ca-idbox { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; background: var(--surface-2, #f6f8fa); border: 1px solid var(--border-soft, #e5e7eb); border-radius: 8px; padding: 8px 10px; margin: 8px 0 12px; font-size: 12px; word-break: break-all; }
[data-plg="onethu.class-affairs"] .ca-idbox code { font-family: var(--font-mono, monospace); }
[data-plg="onethu.class-affairs"] .ca-repos { display: grid; gap: 8px; margin-top: 10px; }
[data-plg="onethu.class-affairs"] .ca-repo { display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%; text-align: left; border: 1px solid var(--border-soft, #e5e7eb); background: var(--ca-card-bg, var(--surface, #fff)); border-radius: 10px; padding: 10px 12px; cursor: pointer; color: inherit; font: inherit; }
[data-plg="onethu.class-affairs"] .ca-repo:hover { border-color: var(--primary, #1f6feb); background: var(--hover, rgba(127,127,127,.06)); }
[data-plg="onethu.class-affairs"] .ca-repo-name { font-weight: 600; }
[data-plg="onethu.class-affairs"] .ca-repo-sub { font-size: 12px; color: var(--text-2, #57606a); margin-top: 2px; }
[data-plg="onethu.class-affairs"] .ca-loading { color: var(--text-2, #57606a); padding: 12px 2px; }
[data-plg="onethu.class-affairs"] .ca-foot { margin-top: 18px; color: var(--text-3, #6e7781); font-size: 12px; }
[data-plg="onethu.class-affairs"] .ca-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 10px; }
[data-plg="onethu.class-affairs"] .ca-pre { white-space: pre-wrap; word-break: break-word; background: var(--surface-2, #f6f8fa); border: 1px solid var(--border-soft, #e5e7eb); border-radius: 8px; padding: 10px 12px; font-size: 13px; max-height: 360px; overflow: auto; }
[data-plg="onethu.class-affairs"] .ca-link { color: var(--primary, #1f6feb); word-break: break-all; }
[data-plg="onethu.class-affairs"] .ca-file-row { display: flex; align-items: center; gap: 8px; justify-content: space-between; padding: 7px 10px; border: 1px solid var(--border-soft, #e5e7eb); border-radius: 8px; background: var(--ca-card-bg, var(--surface, #fff)); margin-bottom: 6px; }
[data-plg="onethu.class-affairs"] .ca-file-btn { appearance: none; border: none; background: transparent; color: inherit; cursor: pointer; font: inherit; text-align: left; padding: 0; flex: 1; }
[data-plg="onethu.class-affairs"] .ca-muted { color: var(--text-3, #6e7781); }
[data-plg="onethu.class-affairs"] .ca-classcard { border: 1px solid var(--border-soft, #e5e7eb); border-radius: 16px; overflow: hidden; background: var(--ca-card-bg, var(--surface, #fff)); margin-bottom: 18px; box-shadow: var(--shadow-1, none); }
[data-plg="onethu.class-affairs"] .ca-classbanner { height: 150px; background-size: cover; background-position: center; background-color: var(--surface-2, #eef2f7); }
[data-plg="onethu.class-affairs"] .ca-classbanner-fallback { background: linear-gradient(135deg, var(--primary, #1f6feb), #7c3aed); }
[data-plg="onethu.class-affairs"] .ca-classcard-body { display: flex; gap: 14px; align-items: flex-start; padding: 0 18px 16px; flex-wrap: wrap; margin-top: -34px; position: relative; }
[data-plg="onethu.class-affairs"] .ca-classemblem { width: 76px; height: 76px; border-radius: 50%; object-fit: cover; border: 3px solid var(--surface, #fff); background: var(--ca-card-bg, var(--surface, #fff)); box-shadow: 0 2px 8px rgba(0,0,0,.12); flex: none; }
[data-plg="onethu.class-affairs"] .ca-emblem-fallback { display: flex; align-items: center; justify-content: center; font-size: 28px; font-weight: 700; color: #fff; background: linear-gradient(135deg, var(--primary, #1f6feb), #7c3aed); }
[data-plg="onethu.class-affairs"] .ca-classinfo { flex: 1; min-width: 220px; padding-top: 40px; }
[data-plg="onethu.class-affairs"] .ca-classname { font-size: 24px; font-weight: 750; line-height: 1.2; }
[data-plg="onethu.class-affairs"] .ca-classsub { margin-top: 4px; color: var(--text-2, #57606a); font-size: 12.5px; }
[data-plg="onethu.class-affairs"] .ca-classslogan { margin-top: 8px; font-size: 14px; font-weight: 600; color: var(--primary, #1f6feb); }
[data-plg="onethu.class-affairs"] .ca-classdesc { margin-top: 6px; color: var(--text-1, #1f2328); font-size: 13px; white-space: pre-wrap; }
[data-plg="onethu.class-affairs"] .ca-classactions { padding-top: 40px; display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
[data-plg="onethu.class-affairs"] .ca-album-grid { display: flex; gap: 10px; flex-wrap: wrap; }
[data-plg="onethu.class-affairs"] .ca-album-photo { width: 160px; height: 120px; object-fit: cover; border-radius: 8px; border: 1px solid var(--border-soft, #e5e7eb); }
[data-plg="onethu.class-affairs"] .ca-cal-toolbar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }
[data-plg="onethu.class-affairs"] .ca-cal-views { display: inline-flex; border: 1px solid var(--border, #d0d7de); border-radius: 8px; overflow: hidden; }
[data-plg="onethu.class-affairs"] .ca-cal-views button { appearance: none; border: none; background: transparent; color: var(--text-2, #57606a); padding: 5px 12px; font-size: 12.5px; cursor: pointer; }
[data-plg="onethu.class-affairs"] .ca-cal-views button.is-active { background: var(--primary, #1f6feb); color: var(--on-primary, #fff); }
[data-plg="onethu.class-affairs"] .ca-cal-range { font-weight: 600; font-size: 13px; }
[data-plg="onethu.class-affairs"] .ca-cal-scroll { overflow-x: auto; border: 1px solid var(--border-soft, #e5e7eb); border-radius: 12px; background: var(--ca-card-bg, var(--surface, #fff)); }
[data-plg="onethu.class-affairs"] .ca-cal-week { display: grid; grid-template-columns: repeat(7, minmax(110px, 1fr)); }
[data-plg="onethu.class-affairs"] .ca-cal-wday { border-right: 1px solid var(--border-soft, #e5e7eb); min-height: 190px; display: flex; flex-direction: column; }
[data-plg="onethu.class-affairs"] .ca-cal-wday:last-child { border-right: none; }
[data-plg="onethu.class-affairs"] .ca-cal-wday-head { padding: 6px 8px; text-align: center; font-size: 12px; font-weight: 600; border-bottom: 1px solid var(--border-soft, #e5e7eb); background: var(--surface-2, #f6f8fa); }
[data-plg="onethu.class-affairs"] .ca-cal-wday.is-today .ca-cal-wday-head { background: var(--primary-soft, rgba(31,111,235,.12)); color: var(--primary, #1f6feb); }
[data-plg="onethu.class-affairs"] .ca-cal-wday-body { padding: 5px; display: flex; flex-direction: column; gap: 4px; flex: 1; }
[data-plg="onethu.class-affairs"] .ca-cal-item { appearance: none; text-align: left; border: none; border-left: 3px solid #7c3aed; background: var(--surface-2, #f3f4f6); color: var(--text-1, #1f2328); border-radius: 5px; padding: 4px 6px; font-size: 11.5px; line-height: 1.35; cursor: pointer; overflow: hidden; }
[data-plg="onethu.class-affairs"] .ca-cal-item:hover { filter: brightness(.97); }
[data-plg="onethu.class-affairs"] .ca-cal-item.is-event { border-left-color: #1fa487; }
[data-plg="onethu.class-affairs"] .ca-cal-item.is-activity { border-left-color: #7c3aed; background: rgba(124,58,237,.08); }
[data-plg="onethu.class-affairs"] .ca-cal-item.is-meeting { border-left-color: #d97706; background: rgba(217,119,6,.1); }
[data-plg="onethu.class-affairs"] .ca-cal-item-time { display: block; color: var(--text-3, #6e7781); font-size: 10.5px; }
[data-plg="onethu.class-affairs"] .ca-cal-semester { display: grid; grid-template-columns: 54px repeat(7, minmax(120px, 1fr)); min-width: 900px; }
[data-plg="onethu.class-affairs"] .ca-cal-shead { padding: 6px 4px; text-align: center; font-size: 12px; font-weight: 600; background: var(--surface-2, #f6f8fa); border-bottom: 1px solid var(--border-soft, #e5e7eb); border-right: 1px solid var(--border-soft, #e5e7eb); }
[data-plg="onethu.class-affairs"] .ca-cal-weeklabel { display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 600; color: var(--text-2, #57606a); background: var(--surface-2, #f6f8fa); border-right: 1px solid var(--border-soft, #e5e7eb); border-bottom: 1px solid var(--border-soft, #e5e7eb); }
[data-plg="onethu.class-affairs"] .ca-cal-cell { min-height: 92px; padding: 4px; border-right: 1px solid var(--border-soft, #e5e7eb); border-bottom: 1px solid var(--border-soft, #e5e7eb); display: flex; flex-direction: column; gap: 3px; }
[data-plg="onethu.class-affairs"] .ca-cal-cell.is-today { background: var(--primary-soft, rgba(31,111,235,.06)); }
[data-plg="onethu.class-affairs"] .ca-cal-cell.is-holiday { background: var(--amber-soft, rgba(154,103,0,.06)); }
[data-plg="onethu.class-affairs"] .ca-cal-cellnum { font-size: 11px; font-weight: 600; color: var(--text-2, #57606a); display: flex; gap: 4px; align-items: center; }
[data-plg="onethu.class-affairs"] .ca-cal-cell.is-today .ca-cal-cellnum { color: var(--primary, #1f6feb); }
[data-plg="onethu.class-affairs"] .ca-cal-cell .ca-cal-item { font-size: 10.5px; padding: 2px 4px; }
[data-plg="onethu.class-affairs"] .ca-cal-more { font-size: 10.5px; color: var(--text-3, #6e7781); }
[data-plg="onethu.class-affairs"] .ca-explorer { display: flex; gap: 12px; align-items: flex-start; }
[data-plg="onethu.class-affairs"] .ca-exp-side { width: 170px; flex: none; border: 1px solid var(--border-soft, #e5e7eb); border-radius: 12px; background: var(--ca-card-bg, var(--surface, #fff)); padding: 8px; display: flex; flex-direction: column; gap: 2px; }
[data-plg="onethu.class-affairs"] .ca-exp-side-title { font-size: 11.5px; color: var(--text-3, #6e7781); padding: 4px 6px; }
[data-plg="onethu.class-affairs"] .ca-exp-place { appearance: none; text-align: left; border: none; background: transparent; color: var(--text-1, #1f2328); border-radius: 7px; padding: 5px 8px; font-size: 12.5px; cursor: pointer; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
[data-plg="onethu.class-affairs"] .ca-exp-place:hover { background: var(--hover, rgba(127,127,127,.1)); }
[data-plg="onethu.class-affairs"] .ca-exp-place.is-active { background: var(--primary-soft, rgba(31,111,235,.12)); color: var(--primary, #1f6feb); font-weight: 600; }
[data-plg="onethu.class-affairs"] .ca-exp-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px; }
[data-plg="onethu.class-affairs"] .ca-exp-body { display: flex; gap: 10px; align-items: flex-start; }
[data-plg="onethu.class-affairs"] .ca-exp-body > .ca-exp-list { flex: 1; min-width: 0; }
[data-plg="onethu.class-affairs"] .ca-exp-preview { width: 330px; flex: none; }
[data-plg="onethu.class-affairs"] .ca-exp-crumbs { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; font-size: 12.5px; }
[data-plg="onethu.class-affairs"] .ca-exp-crumb { appearance: none; border: none; background: transparent; color: var(--primary, #1f6feb); cursor: pointer; font: inherit; padding: 2px 4px; border-radius: 4px; }
[data-plg="onethu.class-affairs"] .ca-exp-crumb:hover { background: var(--hover, rgba(127,127,127,.1)); }
[data-plg="onethu.class-affairs"] .ca-exp-crumb-sep { color: var(--text-3, #6e7781); }
[data-plg="onethu.class-affairs"] .ca-exp-list { border: 1px solid var(--border-soft, #e5e7eb); border-radius: 12px; overflow: hidden; background: var(--ca-card-bg, var(--surface, #fff)); }
[data-plg="onethu.class-affairs"] .ca-exp-row { display: flex; align-items: center; gap: 8px; padding: 7px 12px; border-bottom: 1px solid var(--border-soft, #eef1f5); font-size: 13px; cursor: pointer; }
[data-plg="onethu.class-affairs"] .ca-exp-row:last-child { border-bottom: none; }
[data-plg="onethu.class-affairs"] .ca-exp-row:not(.ca-exp-header):hover { background: var(--hover, rgba(127,127,127,.06)); }
[data-plg="onethu.class-affairs"] .ca-exp-row.is-selected { background: var(--primary-soft, rgba(31,111,235,.1)); }
[data-plg="onethu.class-affairs"] .ca-exp-header { background: var(--surface-2, #f6f8fa); color: var(--text-2, #57606a); font-size: 12px; font-weight: 600; cursor: default; }
[data-plg="onethu.class-affairs"] .ca-exp-col-name { flex: 1; min-width: 120px; display: flex; align-items: center; gap: 7px; overflow: hidden; }
[data-plg="onethu.class-affairs"] .ca-exp-name-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
[data-plg="onethu.class-affairs"] .ca-exp-icon { flex: none; }
[data-plg="onethu.class-affairs"] .ca-exp-col-size { width: 84px; flex: none; color: var(--text-2, #57606a); }
[data-plg="onethu.class-affairs"] .ca-exp-col-time { width: 128px; flex: none; color: var(--text-2, #57606a); font-size: 12px; }
[data-plg="onethu.class-affairs"] .ca-exp-col-type { width: 70px; flex: none; color: var(--text-3, #6e7781); font-size: 12px; }
[data-plg="onethu.class-affairs"] .ca-exp-col-ops { width: 112px; flex: none; display: flex; gap: 4px; justify-content: flex-end; }
[data-plg="onethu.class-affairs"] .ca-exp-preview { border: 1px solid var(--border-soft, #e5e7eb); border-radius: 12px; background: var(--ca-card-bg, var(--surface, #fff)); padding: 10px 12px; }
[data-plg="onethu.class-affairs"] .ca-exp-preview-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; font-size: 13px; }
[data-plg="onethu.class-affairs"] .ca-exp-preview-text { max-height: 480px; }
[data-plg="onethu.class-affairs"] .ca-exp-preview-img { max-width: 100%; max-height: 480px; border-radius: 8px; display: block; margin: 0 auto; }
[data-plg="onethu.class-affairs"] .ca-tl { border: 1px solid var(--border-soft, #e5e7eb); border-radius: 14px; background: var(--ca-card-bg, var(--surface, #fff)); overflow: hidden; }
[data-plg="onethu.class-affairs"] .ca-tl-allday { display: flex; border-bottom: 1px solid var(--border-soft, #e5e7eb); background: var(--surface-2, #f8fafc); }
[data-plg="onethu.class-affairs"] .ca-tl-allday-label { width: 52px; flex: none; display: flex; align-items: center; justify-content: center; font-size: 11px; color: var(--text-3, #6e7781); border-right: 1px solid var(--border-soft, #e5e7eb); }
[data-plg="onethu.class-affairs"] .ca-tl-allday-cols { flex: 1; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); }
[data-plg="onethu.class-affairs"] .ca-tl-allday-cell { min-height: 30px; padding: 4px; border-right: 1px solid var(--border-soft, #e5e7eb); display: flex; flex-direction: column; gap: 3px; }
[data-plg="onethu.class-affairs"] .ca-tl-allday-cell:last-child { border-right: none; }
[data-plg="onethu.class-affairs"] .ca-tl-allday-chip { appearance: none; border: none; border-left: 3px solid #7c3aed; background: rgba(124,58,237,.1); color: var(--text-1, #1f2328); border-radius: 5px; padding: 2px 5px; font-size: 11px; text-align: left; cursor: pointer; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
[data-plg="onethu.class-affairs"] .ca-tl-allday-chip.is-event { border-left-color: #1fa487; background: rgba(31,164,135,.1); }
[data-plg="onethu.class-affairs"] .ca-tl-allday-chip.is-meeting { border-left-color: #d97706; background: rgba(217,119,6,.12); }
[data-plg="onethu.class-affairs"] .ca-tl-scroll { overflow: auto; max-height: 620px; }
[data-plg="onethu.class-affairs"] .ca-tl-inner { min-width: 680px; }
[data-plg="onethu.class-affairs"] .ca-tl-dayhead { position: sticky; top: 0; z-index: 5; display: flex; background: var(--ca-card-bg, var(--surface, #fff)); border-bottom: 1px solid var(--border, #d0d7de); }
[data-plg="onethu.class-affairs"] .ca-tl-gutter-head { width: 52px; flex: none; }
[data-plg="onethu.class-affairs"] .ca-tl-day-strip { flex: 1; display: flex; min-width: 0; }
[data-plg="onethu.class-affairs"] .ca-tl-day-cell { flex: 1; min-width: 0; text-align: center; padding: 8px 2px 6px; border-left: 1px solid var(--border-soft, #e5e7eb); font-size: 12px; font-weight: 600; color: var(--text-2, #57606a); font-variant-numeric: tabular-nums; }
[data-plg="onethu.class-affairs"] .ca-tl-day-cell:first-child { border-left: none; }
[data-plg="onethu.class-affairs"] .ca-tl-day-cell small { display: block; font-size: 10.5px; font-weight: 400; color: var(--text-3, #6e7781); }
[data-plg="onethu.class-affairs"] .ca-tl-day-cell.is-today { color: var(--primary, #1f6feb); }
[data-plg="onethu.class-affairs"] .ca-tl-day-cell.is-today small { color: var(--primary, #1f6feb); }
[data-plg="onethu.class-affairs"] .ca-tl-main { display: flex; }
[data-plg="onethu.class-affairs"] .ca-tl-gutter { width: 52px; flex: none; position: relative; height: 560px; }
[data-plg="onethu.class-affairs"] .ca-tl-gutter-label { position: absolute; right: 6px; font-size: 10.5px; color: var(--text-3, #6e7781); font-variant-numeric: tabular-nums; }
[data-plg="onethu.class-affairs"] .ca-tl-canvas { position: relative; flex: 1; height: 560px; min-width: 0; }
[data-plg="onethu.class-affairs"] .ca-tl-col { position: absolute; top: 0; height: 100%; border-left: 1px solid var(--border-soft, #e5e7eb); }
[data-plg="onethu.class-affairs"] .ca-tl-col:nth-of-type(1) { border-left: none; }
[data-plg="onethu.class-affairs"] .ca-tl-col.is-today { background: rgba(31,111,235,.05); }
[data-plg="onethu.class-affairs"] .ca-tl-line { position: absolute; left: 0; right: 0; border-top: 1px solid var(--border-soft, #eef1f5); }
[data-plg="onethu.class-affairs"] .ca-tl-line.is-hour { border-top-color: var(--border, #e5e7eb); }
[data-plg="onethu.class-affairs"] .ca-tl-now { position: absolute; z-index: 4; border-top: 2px solid var(--red, #e5484d); pointer-events: none; }
[data-plg="onethu.class-affairs"] .ca-tl-now-dot { position: absolute; left: -4px; top: -5px; width: 8px; height: 8px; border-radius: 50%; background: var(--red, #e5484d); }
[data-plg="onethu.class-affairs"] .ca-tl-block { position: absolute; z-index: 3; overflow: hidden; border-radius: 7px; padding: 4px 6px; background: #7c3aed; color: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.16); cursor: pointer; transition: transform .12s ease, box-shadow .12s ease; }
[data-plg="onethu.class-affairs"] .ca-tl-block:hover { transform: translateY(-1px); box-shadow: 0 3px 8px rgba(0,0,0,.2); }
[data-plg="onethu.class-affairs"] .ca-tl-block.is-event { background: #1fa487; }
[data-plg="onethu.class-affairs"] .ca-tl-block.is-meeting { background: #d97706; }
[data-plg="onethu.class-affairs"] .ca-tl-block.is-compact { padding: 1px 5px; }
[data-plg="onethu.class-affairs"] .ca-tl-block-title { font-size: 11.5px; font-weight: 700; line-height: 1.3; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
[data-plg="onethu.class-affairs"] .ca-tl-block-sub { font-size: 10.5px; line-height: 1.35; margin-top: 2px; opacity: .92; }
[data-plg="onethu.class-affairs"] .ca-tl-empty { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: var(--text-3, #6e7781); font-size: 13px; pointer-events: none; z-index: 2; }
[data-plg="onethu.class-affairs"] .ca-roles-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 12px; }
[data-plg="onethu.class-affairs"] .ca-roles-title { font-size: 18px; font-weight: 700; }
[data-plg="onethu.class-affairs"] .ca-avatar { border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; color: #fff; font-weight: 700; flex: none; }
[data-plg="onethu.class-affairs"] .ca-identity-card { display: flex; gap: 14px; align-items: flex-start; padding: 14px 16px; border: 1px solid var(--border-soft, #e5e7eb); border-radius: 14px; background: var(--ca-card-bg, var(--surface, #fff)); margin-bottom: 14px; flex-wrap: wrap; }
[data-plg="onethu.class-affairs"] .ca-identity-main { flex: 1; min-width: 220px; }
[data-plg="onethu.class-affairs"] .ca-identity-name { font-size: 17px; font-weight: 700; }
[data-plg="onethu.class-affairs"] .ca-identity-actions { display: flex; gap: 6px; align-items: center; padding-top: 4px; }
[data-plg="onethu.class-affairs"] .ca-role-row { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; margin-top: 5px; }
[data-plg="onethu.class-affairs"] .ca-role-tag { display: inline-block; font-size: 11px; line-height: 1.6; padding: 1px 8px; border-radius: 999px; border: 1px solid var(--border, #d0d7de); color: var(--text-2, #57606a); background: var(--surface-2, #f6f8fa); white-space: nowrap; }
[data-plg="onethu.class-affairs"] .ca-role-tag.role-counselor { border-color: #7c3aed; color: #6d28d9; background: rgba(124,58,237,.1); }
[data-plg="onethu.class-affairs"] .ca-role-tag.role-classLeader { border-color: #1f6feb; color: #1d4ed8; background: rgba(31,111,235,.1); }
[data-plg="onethu.class-affairs"] .ca-role-tag.role-leagueSecretary { border-color: #2563eb; color: #1d4ed8; background: rgba(37,99,235,.1); }
[data-plg="onethu.class-affairs"] .ca-role-tag.role-partyGroupLeader { border-color: #1f6feb; color: #1d4ed8; background: rgba(31,111,235,.1); }
[data-plg="onethu.class-affairs"] .ca-role-tag.role-committee { border-color: #0d9488; color: #0f766e; background: rgba(13,148,136,.1); }
[data-plg="onethu.class-affairs"] .ca-role-tag.cloud-admin { border-color: #0d9488; color: #0f766e; background: rgba(13,148,136,.1); }
[data-plg="onethu.class-affairs"] .ca-role-tag.cloud-owner { border-color: #b45309; color: #92400e; background: rgba(217,119,6,.12); }
[data-plg="onethu.class-affairs"] .ca-role-tag.role-member { border-color: var(--border, #d0d7de); color: var(--text-2, #57606a); background: var(--surface-2, #f6f8fa); }
[data-plg="onethu.class-affairs"] .ca-idline { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 8px; font-size: 12px; }
[data-plg="onethu.class-affairs"] .ca-idline code { font-family: var(--font-mono, monospace); word-break: break-all; }
[data-plg="onethu.class-affairs"] .ca-details { margin-top: 6px; font-size: 12.5px; }
[data-plg="onethu.class-affairs"] .ca-details summary { cursor: pointer; color: var(--primary, #1f6feb); user-select: none; }
[data-plg="onethu.class-affairs"] .ca-cap-grid { display: flex; gap: 4px; flex-wrap: wrap; margin-top: 5px; }
[data-plg="onethu.class-affairs"] .ca-guide-list { margin: 6px 0 0; padding-left: 18px; color: var(--text-2, #57606a); line-height: 1.6; }
[data-plg="onethu.class-affairs"] .ca-group-cols { display: grid; grid-template-columns: minmax(220px, 1fr) minmax(260px, 1.2fr); gap: 16px; align-items: start; }
[data-plg="onethu.class-affairs"] .ca-group-right h4 { margin: 0 0 4px; font-size: 13px; font-weight: 600; }
[data-plg="onethu.class-affairs"] .ca-group-right .ca-guide-list { margin-top: 2px; }
[data-plg="onethu.class-affairs"] .ca-roles-layout { display: flex; gap: 14px; align-items: flex-start; }
[data-plg="onethu.class-affairs"] .ca-roles-stack { display: flex; flex-direction: column; gap: 10px; }
[data-plg="onethu.class-affairs"] .ca-roles-bottom { display: flex; flex-direction: column; gap: 10px; }
[data-plg="onethu.class-affairs"] .ca-roles-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 10px; }
[data-plg="onethu.class-affairs"] .ca-roles-side { width: 300px; flex: none; display: flex; flex-direction: column; gap: 10px; position: sticky; top: 10px; max-height: calc(100vh - 110px); overflow-y: auto; padding-right: 2px; }
[data-plg="onethu.class-affairs"] .ca-side-card { border: 1px solid var(--border-soft, #e5e7eb); border-radius: 12px; background: var(--ca-card-bg, var(--surface, #fff)); padding: 12px; }
[data-plg="onethu.class-affairs"] .ca-side-card h3 { margin: 0 0 8px; font-size: 14px; font-weight: 650; }
[data-plg="onethu.class-affairs"] .ca-groupid { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; flex-wrap: wrap; }
[data-plg="onethu.class-affairs"] .ca-groupid strong { font-family: var(--font-mono, monospace); font-size: 16px; }
[data-plg="onethu.class-affairs"] .ca-role-card { border-top: 1px solid var(--border-soft, #eef1f5); padding: 8px 0; }
[data-plg="onethu.class-affairs"] .ca-role-card:first-of-type { border-top: none; padding-top: 0; }
[data-plg="onethu.class-affairs"] .ca-role-card-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
[data-plg="onethu.class-affairs"] .ca-matrix-wrap { overflow-x: auto; margin-top: 6px; }
[data-plg="onethu.class-affairs"] .ca-matrix { border-collapse: collapse; width: 100%; font-size: 11.5px; }
[data-plg="onethu.class-affairs"] .ca-matrix th, [data-plg="onethu.class-affairs"] .ca-matrix td { border: 1px solid var(--border-soft, #e5e7eb); padding: 4px 5px; text-align: left; white-space: nowrap; }
[data-plg="onethu.class-affairs"] .ca-matrix th { background: var(--surface-2, #f6f8fa); font-weight: 600; }
[data-plg="onethu.class-affairs"] .ca-matrix-cell { text-align: center; }
[data-plg="onethu.class-affairs"] .ca-member-toolbar { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
[data-plg="onethu.class-affairs"] .ca-inp { border: 1px solid var(--border, #d0d7de); border-radius: 8px; padding: 6px 10px; font-size: 12.5px; background: var(--ca-card-bg, var(--surface, #fff)); color: var(--text-1, #1f2328); min-width: 200px; }
[data-plg="onethu.class-affairs"] .ca-filter-chips { display: flex; gap: 5px; flex-wrap: wrap; }
[data-plg="onethu.class-affairs"] .ca-filter-chip { appearance: none; border: 1px solid var(--border, #d0d7de); background: var(--ca-card-bg, var(--surface, #fff)); color: var(--text-2, #57606a); border-radius: 999px; padding: 4px 10px; font-size: 12px; cursor: pointer; }
[data-plg="onethu.class-affairs"] .ca-filter-chip:hover { background: var(--hover, rgba(127,127,127,.1)); }
[data-plg="onethu.class-affairs"] .ca-filter-chip.is-active { background: var(--primary, #1f6feb); border-color: var(--primary, #1f6feb); color: var(--on-primary, #fff); }
[data-plg="onethu.class-affairs"] .ca-member-table { border: 1px solid var(--border-soft, #e5e7eb); border-radius: 12px; background: var(--ca-card-bg, var(--surface, #fff)); overflow: hidden; }
[data-plg="onethu.class-affairs"] .ca-member-row { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-bottom: 1px solid var(--border-soft, #eef1f5); font-size: 13px; }
[data-plg="onethu.class-affairs"] .ca-member-row:last-child { border-bottom: none; }
[data-plg="onethu.class-affairs"] .ca-member-thead { background: var(--surface-2, #f6f8fa); color: var(--text-2, #57606a); font-size: 12px; font-weight: 600; }
[data-plg="onethu.class-affairs"] .ca-m-col-name { flex: 1.2; min-width: 140px; display: flex; align-items: center; gap: 8px; overflow: hidden; }
[data-plg="onethu.class-affairs"] .ca-member-namewrap { display: flex; flex-direction: column; min-width: 0; }
[data-plg="onethu.class-affairs"] .ca-member-name { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
[data-plg="onethu.class-affairs"] .ca-member-sub { font-size: 10.5px; color: var(--text-3, #6e7781); font-family: var(--font-mono, monospace); }
[data-plg="onethu.class-affairs"] .ca-m-col-roles { flex: 1; min-width: 110px; display: flex; gap: 4px; flex-wrap: wrap; }
[data-plg="onethu.class-affairs"] .ca-m-col-acc { flex: 1.3; min-width: 150px; display: flex; align-items: center; gap: 5px; overflow: hidden; }
[data-plg="onethu.class-affairs"] .ca-acc-text { font-family: var(--font-mono, monospace); font-size: 11.5px; color: var(--text-2, #57606a); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; }
[data-plg="onethu.class-affairs"] .ca-m-col-ops { width: auto; min-width: 64px; flex: none; display: flex; justify-content: flex-end; gap: 4px; flex-wrap: wrap; }
@media (max-width: 860px) {
  [data-plg="onethu.class-affairs"] .ca-roles-layout { flex-direction: column; }
  [data-plg="onethu.class-affairs"] .ca-roles-side { width: 100%; position: static; max-height: none; overflow: visible; }
  [data-plg="onethu.class-affairs"] .ca-roles-bottom { grid-template-columns: 1fr; }
  [data-plg="onethu.class-affairs"] .ca-group-cols { grid-template-columns: 1fr; }
  [data-plg="onethu.class-affairs"] .ca-m-col-acc { display: none; }
  [data-plg="onethu.class-affairs"] .ca-member-thead .ca-m-col-acc { display: none; }
}
[data-plg="onethu.class-affairs"] :is(.ca-card, .ca-classcard, .ca-identity-card, .ca-side-card, .ca-member-table, .ca-setup, .ca-tl, .ca-cal-scroll, .ca-exp-side, .ca-exp-list, .ca-exp-preview, .ca-stat, .ca-repo, .ca-file-row) { border-color: var(--ca-card-border, var(--border-soft, #e5e7eb)); box-shadow: var(--ca-card-shadow, none); }
[data-plg="onethu.class-affairs"] .ca-card:hover { box-shadow: 0 2px 10px rgba(33, 33, 32, .08); }
[data-plg="onethu.class-affairs"] .ca-info-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 10px 16px; margin-top: 10px; }
[data-plg="onethu.class-affairs"] .ca-info-item { display: flex; flex-direction: column; gap: 2px; min-width: 0; padding: 8px 10px; border-radius: 9px; background: var(--hover, rgba(127,127,127,.05)); }
[data-plg="onethu.class-affairs"] .ca-info-k { font-size: 11.5px; color: var(--text-3, #6e7781); }
[data-plg="onethu.class-affairs"] .ca-info-v { font-size: 13.5px; font-weight: 600; color: var(--text-1, #212120); word-break: break-word; }
[data-plg="onethu.class-affairs"] details.ca-activity-more { border: 1px solid var(--ca-card-border, var(--border-soft, #e5e7eb)); border-radius: 12px; background: var(--ca-card-bg, #fff); padding: 10px 14px; box-shadow: var(--ca-card-shadow, none); }
[data-plg="onethu.class-affairs"] details.ca-activity-more > summary { display: flex; align-items: center; justify-content: space-between; gap: 10px; color: var(--text-1, #212120); font-size: 14px; font-weight: 650; }
[data-plg="onethu.class-affairs"] .ca-activity-more-body { display: flex; flex-direction: column; gap: 10px; margin-top: 10px; }
[data-plg="onethu.class-affairs"] .ca-info-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
[data-plg="onethu.class-affairs"] .ca-icon-btn { border: none; background: transparent; color: var(--text-3, #6e7781); cursor: pointer; padding: 1px 4px; border-radius: 5px; font-size: 12px; line-height: 1.2; }
[data-plg="onethu.class-affairs"] .ca-icon-btn:hover { background: var(--hover, rgba(127,127,127,.1)); color: var(--text-1, #212120); }
[data-plg="onethu.class-affairs"] .ca-info-item.is-editing { background: var(--surface, #fff); border: 1px solid var(--border, #d0d7de); }
[data-plg="onethu.class-affairs"] .ca-inline-edit { display: flex; flex-wrap: wrap; gap: 5px; align-items: center; margin-top: 5px; }
[data-plg="onethu.class-affairs"] .ca-inline-edit .ca-inp { min-width: 0; width: 100%; padding: 4px 7px; font-size: 12.5px; flex: 1 1 100%; }
[data-plg="onethu.class-affairs"] .ca-inline-edit input[type="date"], [data-plg="onethu.class-affairs"] .ca-inline-edit input[type="time"] { flex: 1 1 100%; width: 100%; }
[data-plg="onethu.class-affairs"] .ca-inline-chips { display: flex; flex-wrap: wrap; gap: 5px; width: 100%; }
[data-plg="onethu.class-affairs"] .ca-inline-check { display: inline-flex; align-items: center; gap: 4px; font-size: 12.5px; color: var(--text-2, #50504b); }
[data-plg="onethu.class-affairs"] .ca-inline-ops { display: flex; gap: 5px; align-items: center; margin-top: 2px; flex-wrap: wrap; }
[data-plg="onethu.class-affairs"] .ca-agenda-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 7px 0; border-bottom: 1px solid var(--border-soft, #eef1f5); }
[data-plg="onethu.class-affairs"] .ca-agenda-row:last-child { border-bottom: none; }
[data-plg="onethu.class-affairs"] .ca-agenda-check { display: flex; align-items: flex-start; gap: 8px; min-width: 0; flex: 1; font-size: 13.5px; cursor: pointer; }
[data-plg="onethu.class-affairs"] .ca-agenda-text { overflow-wrap: anywhere; }
[data-plg="onethu.class-affairs"] .ca-agenda-text.is-done { text-decoration: line-through; color: var(--text-3, #6e7781); }
[data-plg="onethu.class-affairs"] .ca-agenda-editing { border-bottom: none; }
[data-plg="onethu.class-affairs"] .ca-agenda-editing .ca-inp { flex: 1; min-width: 0; width: auto; }
[data-plg="onethu.class-affairs"] .ca-agenda-add { display: flex; gap: 6px; align-items: center; margin-top: 10px; padding-top: 10px; border-top: 1px dashed var(--border-soft, #e5e7eb); }
[data-plg="onethu.class-affairs"] .ca-agenda-add .ca-inp { flex: 1; min-width: 0; width: auto; }
[data-plg="onethu.class-affairs"] .ca-action-form { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-top: 8px; padding: 8px; border-radius: 8px; background: var(--hover, rgba(127,127,127,.05)); }
[data-plg="onethu.class-affairs"] .ca-action-form .ca-inp { width: auto; flex: 1 1 150px; min-width: 0; }
[data-plg="onethu.class-affairs"] .ca-textarea { width: 100%; min-height: 130px; padding: 8px 10px; border: 1px solid var(--border, #d0d7de); border-radius: 8px; background: var(--surface, #fff); color: var(--text-1, #212120); font: inherit; font-size: 13px; resize: vertical; }
[data-plg="onethu.class-affairs"] .ca-inline-full { display: flex; flex-direction: column; gap: 6px; margin-top: 6px; }
[data-plg="onethu.class-affairs"] .ca-picker-trigger { cursor: pointer; text-align: left; display: inline-flex; align-items: center; justify-content: space-between; gap: 6px; min-height: 30px; flex: 1 1 130px; width: auto; }
[data-plg="onethu.class-affairs"] .ca-picker-trigger.is-empty { color: var(--text-3, #6e7781); }
[data-plg="onethu.class-affairs"] .ca-picker-backdrop { position: fixed; inset: 0; z-index: 20000; background: rgba(16,16,15,.28); display: flex; align-items: center; justify-content: center; padding: 16px; }
[data-plg="onethu.class-affairs"] .ca-picker-panel { width: min(420px, 94vw); max-height: 86vh; overflow: auto; background: var(--surface, #fff); color: var(--text-1, #212120); border: 1px solid var(--border-soft, #e5e7eb); border-radius: 14px; box-shadow: 0 12px 40px rgba(0,0,0,.22); padding: 14px; }
[data-plg="onethu.class-affairs"] .ca-picker-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; font-size: 14px; }
[data-plg="onethu.class-affairs"] .ca-picker-panel .ca-sub { font-size: 12px; color: var(--text-3, #6e7781); margin: 6px 0 4px; }
[data-plg="onethu.class-affairs"] .ca-picker-terms { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 6px; }
[data-plg="onethu.class-affairs"] .ca-picker-weeks { display: grid; grid-template-columns: repeat(auto-fill, minmax(68px, 1fr)); gap: 5px; }
[data-plg="onethu.class-affairs"] .ca-picker-week { position: relative; border: 1px solid var(--border, #d0d7de); background: var(--surface, #fff); color: var(--text-2, #50504b); border-radius: 8px; padding: 6px 4px; font-size: 12px; cursor: pointer; }
[data-plg="onethu.class-affairs"] .ca-picker-week.is-now { border-color: var(--primary, #1f6feb); color: var(--primary, #1f6feb); font-weight: 600; }
[data-plg="onethu.class-affairs"] .ca-picker-week.is-active { background: var(--primary, #1f6feb); border-color: var(--primary, #1f6feb); color: #fff; }
[data-plg="onethu.class-affairs"] .ca-picker-badge { display: inline-block; font-size: 9px; line-height: 1.3; padding: 0 3px; margin-left: 3px; border-radius: 4px; background: rgba(217,119,6,.18); color: #b45309; }
[data-plg="onethu.class-affairs"] .ca-picker-week.is-active .ca-picker-badge { background: rgba(255,255,255,.22); color: #fff; }
[data-plg="onethu.class-affairs"] .ca-picker-days { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 5px; margin-top: 10px; }
[data-plg="onethu.class-affairs"] .ca-picker-day { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 7px 2px; border: 1px solid var(--border, #d0d7de); border-radius: 9px; background: var(--surface, #fff); color: var(--text-1, #212120); cursor: pointer; font-size: 11.5px; }
[data-plg="onethu.class-affairs"] .ca-picker-day.is-now { border-color: var(--primary, #1f6feb); }
[data-plg="onethu.class-affairs"] .ca-picker-day.is-active { background: var(--primary, #1f6feb); border-color: var(--primary, #1f6feb); color: #fff; }
[data-plg="onethu.class-affairs"] .ca-picker-day.is-holiday .ca-picker-date { color: #b45309; }
[data-plg="onethu.class-affairs"] .ca-picker-day.is-active.is-holiday .ca-picker-date { color: #fff; }
[data-plg="onethu.class-affairs"] .ca-picker-wd { font-size: 10.5px; opacity: .78; }
[data-plg="onethu.class-affairs"] .ca-picker-date { font-weight: 600; }
[data-plg="onethu.class-affairs"] .ca-picker-hours { display: grid; grid-template-columns: repeat(6, 1fr); gap: 5px; }
[data-plg="onethu.class-affairs"] .ca-picker-mins { display: grid; grid-template-columns: repeat(6, 1fr); gap: 5px; }
[data-plg="onethu.class-affairs"] .ca-picker-time-btn { border: 1px solid var(--border, #d0d7de); background: var(--surface, #fff); color: var(--text-1, #212120); border-radius: 8px; padding: 6px 0; font-size: 12.5px; cursor: pointer; }
[data-plg="onethu.class-affairs"] .ca-picker-time-btn:hover { background: var(--hover, rgba(127,127,127,.08)); }
[data-plg="onethu.class-affairs"] .ca-picker-time-btn.is-active { background: var(--primary, #1f6feb); border-color: var(--primary, #1f6feb); color: #fff; }
[data-plg="onethu.class-affairs"] .ca-picker-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--border-soft, #eef1f5); }
[data-plg="onethu.class-affairs"] .ca-album-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }
[data-plg="onethu.class-affairs"] .ca-album-tile { position: relative; display: block; width: 100%; aspect-ratio: 4 / 3; padding: 0; border: 1px solid var(--border-soft, #e5e7eb); border-radius: 10px; overflow: hidden; background: var(--surface-2, #f6f8fa); cursor: pointer; }
[data-plg="onethu.class-affairs"] .ca-album-thumb { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .15s ease; }
[data-plg="onethu.class-affairs"] .ca-album-tile:hover .ca-album-thumb { transform: scale(1.04); }
[data-plg="onethu.class-affairs"] .ca-album-caption { position: absolute; left: 0; right: 0; bottom: 0; padding: 12px 6px 4px; background: linear-gradient(transparent, rgba(0,0,0,.62)); color: #fff; font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-align: left; }
[data-plg="onethu.class-affairs"] .ca-album-ph { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-size: 12px; color: var(--text-3, #6e7781); }
[data-plg="onethu.class-affairs"] .ca-album-files { margin-top: 10px; }
[data-plg="onethu.class-affairs"] .ca-preview-backdrop { position: fixed; inset: 0; z-index: 21000; background: rgba(16,16,15,.58); display: flex; align-items: center; justify-content: center; padding: 24px; }
[data-plg="onethu.class-affairs"] .ca-preview-modal { width: min(960px, 94vw); max-height: 90vh; display: flex; flex-direction: column; overflow: hidden; border-radius: 14px; border: 1px solid var(--border-soft, #e5e7eb); background: var(--surface, #fff); color: var(--text-1, #212120); box-shadow: 0 16px 50px rgba(0,0,0,.35); }
[data-plg="onethu.class-affairs"] .ca-preview-modal.is-text { width: min(760px, 94vw); }
[data-plg="onethu.class-affairs"] .ca-preview-head { display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-bottom: 1px solid var(--border-soft, #eef1f5); font-size: 13.5px; }
[data-plg="onethu.class-affairs"] .ca-preview-head strong { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
[data-plg="onethu.class-affairs"] .ca-preview-actions { display: flex; align-items: center; gap: 6px; flex: none; }
[data-plg="onethu.class-affairs"] .ca-preview-count { flex: none; font-size: 12px; color: var(--text-3, #6e7781); }
[data-plg="onethu.class-affairs"] .ca-preview-stage { position: relative; flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; padding: 12px 46px; background: rgba(0,0,0,.88); overflow: auto; }
[data-plg="onethu.class-affairs"] .ca-preview-img { max-width: 100%; max-height: calc(90vh - 110px); object-fit: contain; display: block; border-radius: 4px; }
[data-plg="onethu.class-affairs"] .ca-preview-nav { position: absolute; top: 50%; transform: translateY(-50%); width: 34px; height: 34px; border-radius: 50%; border: none; background: rgba(255,255,255,.22); color: #fff; font-size: 24px; line-height: 1; cursor: pointer; display: flex; align-items: center; justify-content: center; }
[data-plg="onethu.class-affairs"] .ca-preview-nav:hover { background: rgba(255,255,255,.38); }
[data-plg="onethu.class-affairs"] .ca-preview-nav.prev { left: 8px; }
[data-plg="onethu.class-affairs"] .ca-preview-nav.next { right: 8px; }
[data-plg="onethu.class-affairs"] .ca-preview-text { margin: 0; padding: 14px 16px; overflow: auto; white-space: pre-wrap; word-break: break-word; font-size: 13px; line-height: 1.6; font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace); background: var(--surface, #fff); color: var(--text-1, #212120); max-height: calc(90vh - 70px); }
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
    busy: false,
    error: "",
    notice: "",
    data: null,
    lastSyncAt: 0,
    account: null,
    tab: "overview",
    repos: [],
    reposLoaded: false,
    reposLoading: false,
    reposError: "",
    materialsPath: "/",
    materialsEntries: [],
    materialsLoading: false,
    materialsError: "",
    materialsRootEntries: [],
    materialsRootLoaded: false,
    resourcesMode: "files",
    uploading: false,
    preview: null,
    albumOpen: null,
    albumEntries: [],
    albumLoading: false,
    albumError: "",
    albumPhotos: [],
    albumPhotosOpen: false,
    activityDetailId: null,
    calendarView: "week",
    calendarAnchor: "",
    calendarTermIdx: 0,
    memberSearch: "",
    memberRoleFilter: "all",
    groupIdProbeDone: false,
    inlineActivityEdit: null,
    meetingDetailId: "",
    meetingInlineEdit: null,
    meetingAgendaDraft: "",
    meetingAgendaEdit: null,
    meetingActionEdit: null,
    picker: null,
    albumPreview: null,
  };

  const safeGet = (key, fallback = null) => {
    try { const v = api.storage.get(key); return v == null ? fallback : v; } catch { return fallback; }
  };
  const safeSet = (key, value) => {
    try { api.storage.set(key, value); } catch { /* ignore */ }
  };
  const safeRemove = (key) => {
    try { api.storage.remove(key); } catch { /* ignore */ }
  };
  const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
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
  const pad = (n) => String(n).padStart(2, "0");
  const todayYmd = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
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
  const friendlyError = (e) => {
    const msg = String(e?.message ?? e ?? "未知错误");
    if (/token|云盘|cloud|授权/i.test(msg)) {
      return `${msg}（请确认已在 OneTHU 中配置清华云盘 API Token 并同意云盘访问）`;
    }
    return msg;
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
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) val = val.slice(1, -1);
      if (val === "true") meta[key] = true;
      else if (val === "false") meta[key] = false;
      else if (val.startsWith("[") && val.endsWith("]")) {
        meta[key] = val.slice(1, -1).split(",").map((x) => x.trim().replace(/^["']|["']$/g, "")).filter(Boolean);
      } else meta[key] = val;
    }
    return { meta, body };
  };
  const buildMarkdown = (meta, body) => {
    const lines = ["---"];
    for (const [k, v] of Object.entries(meta || {})) {
      let s;
      if (Array.isArray(v)) s = `[${v.map((x) => String(x).replace(/"/g, "'")).map((x) => `"${x}"`).join(", ")}]`;
      else if (typeof v === "boolean") s = String(v);
      else s = `"${String(v ?? "").replace(/"/g, "'").replace(/\n/g, " ")}"`;
      lines.push(`${k}: ${s}`);
    }
    lines.push("---", "", String(body ?? ""));
    return lines.join("\n");
  };
  const parseRoleDefs = (raw) => {
    const out = {};
    const src = raw && typeof raw === "object"
      ? (raw.roles && typeof raw.roles === "object" && !Array.isArray(raw.roles) ? raw.roles : raw)
      : {};
    for (const [key, def] of Object.entries(src)) {
      if (!def || typeof def !== "object" || Array.isArray(def)) continue;
      if (!("label" in def) && !("capabilities" in def)) continue;
      out[key] = { label: String(def.label || key), capabilities: Array.isArray(def.capabilities) ? def.capabilities.map(String) : [] };
    }
    return out;
  };
  const normalizeMember = (obj, fallbackId) => {
    if (!obj || typeof obj !== "object") return null;
    const roleList = Array.isArray(obj.roles) ? obj.roles : obj.role ? [obj.role] : [];
    const roles = roleList.map((r) => (typeof r === "string" ? r : String(r?.role || r?.id || ""))).map((r) => r.trim()).filter(Boolean).map((r) => (LEADER_ROLE_ALIASES.has(r) ? "classLeader" : r));
    const dedupRoles = [...new Set(roles)];
    return {
      id: String(obj.id || fallbackId || ""),
      displayName: String(obj.displayName || obj.name || ""),
      accountId: String(obj.accountId || ""),
      accountIds: Array.isArray(obj.accountIds) ? obj.accountIds.map(String) : [],
      roles: dedupRoles,
    };
  };
  const resolveMe = (account, members, roleDefs) => {
    const email = String(account?.email ?? "").trim();
    const matched = email ? members.find((m) => m.accountId === email || m.accountIds.includes(email)) : null;
    if (!matched) {
      return { memberId: "", displayName: String(account?.name ?? ""), roles: [], roleLabels: ["未登记成员"], capabilities: [], registered: false };
    }
    const roles = matched.roles.length ? matched.roles : (roleDefs.member ? ["member"] : []);
    const labels = roles.map((r) => roleDefs[r]?.label || r);
    const capabilities = [...new Set(roles.filter((r) => roleDefs[r]).flatMap((r) => roleDefs[r].capabilities))];
    return { memberId: matched.id, displayName: matched.displayName || String(account?.name ?? ""), roles, roleLabels: labels, capabilities, registered: true };
  };
  const normalizeBinding = (raw) => {
    if (!raw || typeof raw.repoId !== "string" || !raw.repoId.trim()) return null;
    return {
      repoId: raw.repoId.trim(),
      repoName: String(raw.repoName ?? ""),
      rootPath: normalizeRoot(raw.rootPath ?? "/"),
      groupId: raw.groupId != null && Number.isFinite(Number(raw.groupId)) ? Number(raw.groupId) : undefined,
    };
  };
  const loadBinding = () => { binding = normalizeBinding(safeGet(KEY_BINDING)); };
  const detectGroupIdForRepo = async (repoId) => {
    if (!repoId || typeof api.cloud?.groups !== "function" || typeof api.cloud?.groupLibraries !== "function") return undefined;
    try {
      const groups = await api.cloud.groups();
      for (const g of Array.isArray(groups) ? groups : []) {
        try {
          const libs = await api.cloud.groupLibraries(g.id);
          if (Array.isArray(libs) && libs.some((l) => String(l.repoId || l.repo_id || "") === repoId)) return g.id;
        } catch { /* 无权限查看该群组库则跳过 */ }
      }
    } catch { /* 群组接口不可用 */ }
    return undefined;
  };
  const can = (cap) => !!state.data?.me?.capabilities?.includes(cap);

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

  const loadCache = () => {
    if (!binding || state.data) return;
    const cached = safeGet(KEY_CACHE);
    if (!cached || cached.repoId !== binding.repoId || normalizeRoot(cached.rootPath) !== binding.rootPath) return;
    const data = cached.data;
    if (!data || typeof data !== "object") return;
    for (const k of ["announcements", "events", "tasks", "resources", "memories", "activities", "albums", "meetings", "surveys", "members", "terms", "groupMembers"]) {
      if (!Array.isArray(data[k])) data[k] = [];
    }
    state.data = data;
    state.lastSyncAt = Number(data.syncedAt ?? cached.savedAt ?? 0);
  };
  const saveCache = (data) => {
    if (!binding) return;
    const trim = (s, n = 1000) => String(s ?? "").slice(0, n);
    const compact = {
      classInfo: data.classInfo,
      classError: data.classError,
      issues: data.issues,
      announcements: data.announcements.map((a) => ({ ...a, body: trim(a.body) })),
      events: data.events,
      tasks: data.tasks,
      resources: data.resources,
      memories: data.memories.map((m) => ({ ...m, body: trim(m.body) })),
      activities: data.activities,
      albums: data.albums,
      meetings: data.meetings,
      surveys: data.surveys,
      terms: data.terms,
      me: data.me,
      accountName: data.accountName,
      memberCount: data.members.length,
      members: data.members,
      roles: data.roles,
      groupMembers: data.groupMembers,
      activityTemplates: data.activityTemplates,
      syncedAt: data.syncedAt,
      root: data.root,
    };
    safeSet(KEY_CACHE, { repoId: binding.repoId, rootPath: binding.rootPath, savedAt: Date.now(), data: compact });
  };

  const readCloudText = async (rel, maxBytes = 1024 * 1024) => {
    return await api.cloud.readText(binding.repoId, joinRoot(binding.rootPath, rel), maxBytes);
  };
  const listCloudDir = async (rel) => {
    try { return await api.cloud.list(binding.repoId, joinRoot(binding.rootPath, rel)); } catch { return []; }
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
      const dirs = ["announcements", "calendar/events", "tasks", "resources/index", "memory/entries", "meta/members", "activities", "meetings", "surveys", "calendar/terms", "albums"];
      const lists = await Promise.all(dirs.map((d) => listCloudDir(d)));
      const issues = [];
      let roleDefs = {};
      try {
        const rolesRaw = await api.cloud.readText(current.repoId, joinRoot(current.rootPath, "meta/roles.json"), 256 * 1024);
        roleDefs = parseRoleDefs(JSON.parse(rolesRaw));
      } catch { roleDefs = {}; }
      roleDefs = { ...DEFAULT_ROLES, ...roleDefs };
      // 三驾马车合并为单一角色 classLeader（班长/团支书/党课小组长），兼容旧的拆分角色
      {
        const leaderCaps = [...new Set([
          ...LEADER_CAPABILITIES,
          ...(roleDefs.classLeader?.capabilities || []),
          ...(roleDefs.leagueSecretary?.capabilities || []),
          ...(roleDefs.partyGroupLeader?.capabilities || []),
        ])];
        delete roleDefs.leagueSecretary;
        delete roleDefs.partyGroupLeader;
        roleDefs.classLeader = { ...DEFAULT_ROLES.classLeader, ...(roleDefs.classLeader || {}), label: DEFAULT_ROLES.classLeader.label, capabilities: [...leaderCaps] };
      }
      let activityTemplates = DEFAULT_ACTIVITY_TEMPLATES;
      try {
        const tplRaw = await api.cloud.readText(current.repoId, joinRoot(current.rootPath, "meta/activity-templates.json"), 256 * 1024);
        const parsedTpl = JSON.parse(tplRaw);
        if (Array.isArray(parsedTpl) && parsedTpl.length) {
          activityTemplates = parsedTpl.filter((t) => t && typeof t === "object" && t.id && t.label).map((t) => ({
            id: String(t.id), label: String(t.label), category: String(t.category || "活动"), description: String(t.description || ""),
            defaultStart: String(t.defaultStart || "14:00"), defaultEnd: String(t.defaultEnd || "16:00"), audienceRoles: String(t.audienceRoles || ""),
          }));
        }
      } catch { /* 使用内置默认模板 */ }
      let account = null;
      try {
        account = await api.cloud.account();
        state.account = account;
      } catch { account = null; }
      let groupMembers = [];
      const groupIdForMembers = current.groupId || binding?.groupId;
      if (groupIdForMembers && typeof api.cloud?.groupMembers === "function") {
        try { groupMembers = await api.cloud.groupMembers(groupIdForMembers); } catch { groupMembers = []; }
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
      const metaOfEntry = (e) => ({ file: e.name, fileId: e.id ?? "", permission: e.permission ?? "" });
      const [announcements, events, tasks, resources, memories, membersRaw, activities, meetings, surveys, termsRaw] = await Promise.all([
        mapLimit(lists[0].filter((e) => e.kind === "file" && /\.md$/i.test(e.name)), 6, async (e) => {
          const parsed = await readMarkdownFile("announcements", e);
          if (!parsed) return null;
          const meta = parsed.meta || {};
          return {
            ...metaOfEntry(e),
            id: String(meta.id || e.name.replace(/\.md$/i, "")),
            title: String(meta.title || e.name),
            date: String(meta.date || ""),
            author: String(meta.author || ""),
            tags: Array.isArray(meta.tags) ? meta.tags : [],
            pinned: meta.pinned === true,
            body: parsed.body || "",
          };
        }),
        mapLimit(lists[1].filter((e) => e.kind === "file" && /\.json$/i.test(e.name)), 6, async (e) => {
          const obj = await readJsonFile("calendar/events", e);
          if (!obj || obj.deleted === true) return null;
          return {
            ...metaOfEntry(e),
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
            activityId: obj.activityId ? String(obj.activityId) : "",
            revision: Number(obj.revision) || 0,
          };
        }),
        mapLimit(lists[2].filter((e) => e.kind === "file" && /\.json$/i.test(e.name)), 6, async (e) => {
          const obj = await readJsonFile("tasks", e);
          if (!obj || obj.deleted === true) return null;
          return {
            ...metaOfEntry(e),
            id: String(obj.id || e.name.replace(/\.json$/i, "")),
            title: String(obj.title || e.name),
            status: String(obj.status || "open"),
            due: String(obj.due || ""),
            assignees: Array.isArray(obj.assignees) ? obj.assignees.map(String) : [],
            description: String(obj.description || ""),
            createdBy: String(obj.createdBy || ""),
            source: obj.source && typeof obj.source === "object" ? obj.source : null,
            activityId: obj.activityId ? String(obj.activityId) : "",
            revision: Number(obj.revision) || 0,
          };
        }),
        mapLimit(lists[3].filter((e) => e.kind === "file" && /\.json$/i.test(e.name)), 6, async (e) => {
          const obj = await readJsonFile("resources/index", e);
          if (!obj || obj.deleted === true) return null;
          const storage = obj.storage && typeof obj.storage === "object" ? obj.storage : {};
          return {
            ...metaOfEntry(e),
            id: String(obj.id || e.name.replace(/\.json$/i, "")),
            title: String(obj.title || e.name),
            description: String(obj.description || ""),
            course: String(obj.course || ""),
            kind: String(obj.kind || ""),
            tags: Array.isArray(obj.tags) ? obj.tags.map(String) : [],
            library: String(storage.library || "materials"),
            path: String(storage.path || ""),
            uploader: String(obj.uploader || ""),
            createdAt: String(obj.createdAt || ""),
            activityId: obj.activityId ? String(obj.activityId) : "",
            revision: Number(obj.revision) || 0,
          };
        }),
        mapLimit(lists[4].filter((e) => e.kind === "file" && /\.md$/i.test(e.name)), 6, async (e) => {
          const parsed = await readMarkdownFile("memory/entries", e);
          if (!parsed) return null;
          const meta = parsed.meta || {};
          return {
            ...metaOfEntry(e),
            id: String(meta.id || e.name.replace(/\.md$/i, "")),
            title: String(meta.title || e.name),
            date: String(meta.date || ""),
            author: String(meta.author || ""),
            tags: Array.isArray(meta.tags) ? meta.tags : [],
            body: parsed.body || "",
            activityId: meta.activityId ? String(meta.activityId) : "",
          };
        }),
        mapLimit(lists[5].filter((e) => e.kind === "file" && /\.json$/i.test(e.name)), 6, async (e) => {
          const obj = await readJsonFile("meta/members", e);
          const m = normalizeMember(obj, e.name.replace(/\.json$/i, ""));
          return m ? { ...m, file: e.name, fileId: e.id ?? "" } : null;
        }),
        mapLimit(lists[6].filter((e) => e.kind === "file" && /\.json$/i.test(e.name)), 6, async (e) => {
          const obj = await readJsonFile("activities", e);
          if (!obj || obj.deleted === true) return null;
          return {
            ...metaOfEntry(e),
            id: String(obj.id || e.name.replace(/\.json$/i, "")),
            title: String(obj.title || e.name),
            date: String(obj.date || ""),
            status: String(obj.status || "planned"),
            typeId: String(obj.typeId || ""),
            typeLabel: String(obj.typeLabel || ""),
            category: String(obj.category || ""),
            location: String(obj.location || ""),
            start: String(obj.start || ""),
            end: String(obj.end || ""),
            allDay: obj.allDay === true,
            audience: obj.audience && typeof obj.audience === "object" ? obj.audience : null,
            albumFolder: String(obj.albumFolder || `albums/${obj.id || e.name.replace(/\.json$/i, "")}`),
            eventId: String(obj.eventId || ""),
            memoryIds: Array.isArray(obj.memoryIds) ? obj.memoryIds.map(String) : [],
            resourceIds: Array.isArray(obj.resourceIds) ? obj.resourceIds.map(String) : [],
            summary: String(obj.summary || ""),
            organizer: String(obj.organizer || ""),
            participants: String(obj.participants || ""),
            plan: String(obj.plan || ""),
            budget: String(obj.budget || ""),
            signupUrl: String(obj.signupUrl || ""),
            createdAt: String(obj.createdAt || ""),
            revision: Number(obj.revision) || 0,
          };
        }),
        mapLimit(lists[7].filter((e) => e.kind === "file" && /\.json$/i.test(e.name)), 6, async (e) => {
          const obj = await readJsonFile("meetings", e);
          if (!obj || obj.deleted === true) return null;
          return {
            ...metaOfEntry(e),
            id: String(obj.id || e.name.replace(/\.json$/i, "")),
            title: String(obj.title || e.name),
            date: String(obj.date || ""),
            attendees: Array.isArray(obj.attendees) ? obj.attendees.map(String) : [],
            agenda: Array.isArray(obj.agenda) ? obj.agenda : [],
            actionItems: Array.isArray(obj.actionItems) ? obj.actionItems : [],
            minutes: String(obj.minutes || ""),
            decisions: String(obj.decisions || ""),
            location: String(obj.location || ""),
            start: String(obj.start || ""),
            end: String(obj.end || ""),
            eventId: String(obj.eventId || ""),
            status: String(obj.status || "planned"),
            revision: Number(obj.revision) || 0,
          };
        }),
        mapLimit(lists[8].filter((e) => e.kind === "file" && /\.json$/i.test(e.name)), 6, async (e) => {
          const obj = await readJsonFile("surveys", e);
          if (!obj || obj.deleted === true) return null;
          return {
            ...metaOfEntry(e),
            id: String(obj.id || e.name.replace(/\.json$/i, "")),
            title: String(obj.title || e.name),
            url: String(obj.url || ""),
            deadline: String(obj.deadline || ""),
            eventId: String(obj.eventId || ""),
            activityId: String(obj.activityId || ""),
            description: String(obj.description || ""),
            status: String(obj.status || "open"),
            revision: Number(obj.revision) || 0,
          };
        }),
        mapLimit(lists[9].filter((e) => e.kind === "file" && /\.json$/i.test(e.name)), 6, async (e) => {
          const obj = await readJsonFile("calendar/terms", e);
          if (!obj || typeof obj !== "object") return null;
          return {
            termId: String(obj.termId || e.name.replace(/\.json$/i, "")),
            name: String(obj.name || obj.termId || e.name),
            firstWeekMonday: String(obj.firstWeekMonday || ""),
            totalWeeks: Math.max(1, Number(obj.totalWeeks) || 16),
            holidays: Array.isArray(obj.holidays) ? obj.holidays.map(String) : [],
            makeupDays: Array.isArray(obj.makeupDays) ? obj.makeupDays.map(String) : [],
            examWeeks: Array.isArray(obj.examWeeks) ? obj.examWeeks.map(Number) : [],
          };
        }),
      ]);
      const albumsRaw = await mapLimit((lists[10] || []).filter((e) => e.kind === "dir"), 6, async (dir) => {
        try {
          const raw = await readCloudText(`albums/${dir.name}/album.json`, 256 * 1024);
          const obj = JSON.parse(raw);
          if (!obj || typeof obj !== "object") return null;
          return {
            id: String(obj.id || dir.name), activityId: String(obj.activityId || ""),
            title: String(obj.title || dir.name), date: String(obj.date || ""),
            createdAt: String(obj.createdAt || ""), updatedAt: String(obj.updatedAt || ""),
            albumFolder: `albums/${dir.name}`, folder: `albums/${dir.name}`,
          };
        } catch { return null; }
      });
      if (gen !== generation || binding?.repoId !== current.repoId) return;
      const clean = (arr) => arr.filter((x) => x && typeof x === "object");
      const members = clean(membersRaw);
      const me = resolveMe(account, members, roleDefs);
      const albums = clean(albumsRaw);
      for (const act of clean(activities)) {
        const folder = albumFolderOf(act);
        if (!albums.some((al) => al.albumFolder === folder || al.folder === folder)) {
          albums.push({
            id: act.id, activityId: act.id, title: act.title, date: act.date || "",
            createdAt: act.createdAt || "", updatedAt: act.updatedAt || "",
            albumFolder: folder, folder,
          });
        }
      }
      albums.sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")) || String(b.title || "").localeCompare(String(a.title || ""), "zh-CN"));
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
        activities: clean(activities).sort((a, b) => String(b.date).localeCompare(String(a.date))),
        albums,
        meetings: clean(meetings).sort((a, b) => String(b.date).localeCompare(String(a.date))),
        surveys: clean(surveys).sort((a, b) => String(b.deadline).localeCompare(String(a.deadline))),
        terms: clean(termsRaw).sort((a, b) => String(a.firstWeekMonday).localeCompare(String(b.firstWeekMonday))),
        members,
        roles: roleDefs,
        groupMembers,
        activityTemplates,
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
      if (binding && !binding.groupId && !state.groupIdProbeDone) {
        state.groupIdProbeDone = true;
        void detectGroupIdForRepo(binding.repoId).then((gid) => {
          if (gid && binding && binding.repoId === current.repoId && !binding.groupId) {
            binding = { ...binding, groupId: gid };
            safeSet(KEY_BINDING, binding);
            render();
          }
        });
      }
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
    return new Date(Number(m[1] ?? 0), Number(m[2] ?? 1) - 1, Number(m[3] ?? 1)).getTime();
  };
  const localYmd = (ms) => {
    const d = new Date(ms);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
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
    const rec = ev.recurrence;
    if (!rec || !rec.rrule) {
      return baseStart <= toMs && baseEnd >= fromMs ? [{ startMs: baseStart, endMs: baseEnd }] : [];
    }
    const rule = parseRrule(rec.rrule);
    const freq = String(rule.FREQ || "").toUpperCase();
    const interval = Math.max(1, Number(rule.INTERVAL || 1) || 1);
    const maxCount = rule.COUNT ? Math.max(1, Number(rule.COUNT) || 1) : 500;
    let until = Infinity;
    if (rule.UNTIL) {
      const m = /^(\d{4})(\d{2})(\d{2})/.exec(rule.UNTIL);
      const t = m ? new Date(Number(m[1] ?? 0), Number(m[2] ?? 1) - 1, Number(m[3] ?? 1), 23, 59, 59).getTime() : Date.parse(rule.UNTIL);
      if (Number.isFinite(t)) until = t;
    }
    const WD = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };
    const byday = rule.BYDAY
      ? rule.BYDAY.split(",").map((x) => WD[x.trim().toUpperCase().slice(-2)] ?? WD[x.trim().toUpperCase()]).filter((x) => Number.isFinite(x))
      : null;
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
      try { cb(); } catch { /* ignore */ }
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
    // 活动自动识别为日程（不额外创建 calendar/events 文件）
    for (const act of d.activities || []) {
      if (act.status === "cancelled") continue;
      if (!eventVisibleTo({ audience: act.audience }, d.me)) continue;
      const startMs = Date.parse(act.start || (act.date ? `${act.date}T14:00:00+08:00` : ""));
      if (!Number.isFinite(startMs)) continue;
      const endMs = Date.parse(act.end || "") || startMs + 2 * 3600000;
      if (startMs > toMs || endMs < fromMs) continue;
      const noteParts = [act.typeLabel, act.plan, act.summary].filter(Boolean);
      out.push({
        uid: `activity:${act.id}`,
        title: `【活动】${act.title}`,
        start: new Date(startMs).toISOString(),
        end: new Date(endMs).toISOString(),
        allDay: act.allDay === true,
        location: act.location || undefined,
        note: noteParts.length ? noteParts.join(" · ").slice(0, 300) : undefined,
        color: "#7c3aed",
      });
    }
    // 班委会自动识别为日程（仅班委/班长/辅导员可见）
    const meetingAudience = { roles: ["classLeader", "committee", "counselor"], members: [], exclude: [] };
    for (const mtg of d.meetings || []) {
      if (mtg.status === "cancelled") continue;
      if (!eventVisibleTo({ audience: meetingAudience }, d.me)) continue;
      const startMs = Date.parse(mtg.start || (mtg.date ? `${mtg.date}T21:00:00+08:00` : ""));
      if (!Number.isFinite(startMs)) continue;
      const endMs = Date.parse(mtg.end || "") || startMs + 3600000;
      if (startMs > toMs || endMs < fromMs) continue;
      const noteParts = [mtg.decisions, mtg.minutes].filter(Boolean);
      out.push({
        uid: `meeting:${mtg.id}`,
        title: `【班委会】${mtg.title}`,
        start: new Date(startMs).toISOString(),
        end: new Date(endMs).toISOString(),
        allDay: false,
        location: mtg.location || undefined,
        note: noteParts.length ? noteParts.join(" · ").slice(0, 300) : undefined,
        color: "#d97706",
      });
    }
    return out;
  };

  /* ═════════ 写入与动作 ═════════ */
  const writeRecord = async (relDir, fileName, content) => {
    if (!binding) throw new Error("尚未绑定班级资料库");
    if (typeof api.cloud.mkdir !== "function" || typeof api.cloud.writeText !== "function") {
      throw new Error("当前 OneTHU 版本缺少云盘写入接口，请更新应用");
    }
    const parentDir = joinRoot(binding.rootPath, relDir);
    if (parentDir !== "/") await api.cloud.mkdir(binding.repoId, parentDir);
    await api.cloud.writeText(binding.repoId, parentDir, fileName, String(content));
  };
  const deleteRecord = async (relPath) => {
    if (!binding) throw new Error("尚未绑定班级资料库");
    if (typeof api.cloud.remove !== "function") throw new Error("当前 OneTHU 版本缺少云盘删除接口，请更新应用");
    await api.cloud.remove(binding.repoId, joinRoot(binding.rootPath, relPath), "file");
  };
  const ensureNoConflict = async (relPath, item) => {
    if (!item?.fileId || typeof api.cloud.stat !== "function") return true;
    try {
      const st = await api.cloud.stat(binding.repoId, joinRoot(binding.rootPath, relPath));
      if (st?.id && st.id !== item.fileId) {
        return await api.ui.confirm("云端文件已被其他设备修改，继续保存将覆盖云端版本。", { danger: true, title: "写入冲突", confirmText: "仍然覆盖" });
      }
    } catch { /* ignore */ }
    return true;
  };
  const ymdFromLocalDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseLocalYmd = (ymd) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(ymd || ""));
    return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
  };
  const addLocalDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const WEEKDAY_SHORT = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  const buildWeekCalendars = () => {
    const today = todayYmd();
    let terms = (state.data?.terms || []).slice();
    if (!terms.length) {
      const td = parseLocalYmd(today) || new Date();
      const monday = addLocalDays(td, -((td.getDay() + 6) % 7));
      terms = [{ termId: "default", name: "本学期", firstWeekMonday: ymdFromLocalDate(monday), totalWeeks: 16, holidays: [], makeupDays: [], examWeeks: [16] }];
    }
    const classTermId = state.data?.classInfo?.currentTermId;
    const ordered = terms.slice().sort((a, b) => {
      const ac = a.termId === classTermId ? 0 : 1;
      const bc = b.termId === classTermId ? 0 : 1;
      return ac - bc || String(a.firstWeekMonday).localeCompare(String(b.firstWeekMonday));
    });
    return ordered.map((term) => {
      const total = Math.max(1, Number(term.totalWeeks) || 16);
      const startD = parseLocalYmd(term.firstWeekMonday);
      const weeks = [];
      if (startD) {
        for (let w = 1; w <= total; w++) {
          const days = [];
          for (let di = 0; di < 7; di++) {
            const d = addLocalDays(startD, (w - 1) * 7 + di);
            const ymd = ymdFromLocalDate(d);
            days.push({
              ymd, label: `${d.getMonth() + 1}/${d.getDate()}`, weekday: WEEKDAY_SHORT[d.getDay()],
              today: ymd === today, holiday: (term.holidays || []).includes(ymd),
            });
          }
          weeks.push({ week: w, current: days.some((d) => d.today), exam: (term.examWeeks || []).includes(w), days });
        }
      }
      return { termId: term.termId, name: term.name || term.termId, weeks };
    }).filter((c) => c.weeks.length);
  };
  const pickerDateText = (v) => {
    if (!v) return "";
    const d = parseLocalYmd(v);
    return d ? `${v} ${WEEKDAY_SHORT[d.getDay()]}` : String(v);
  };
  const openDatePicker = (value, onPick) => {
    const calendars = buildWeekCalendars();
    const val = value || todayYmd();
    let termIdx = calendars.findIndex((c) => c.weeks.some((w) => w.days.some((d) => d.ymd === val)));
    if (termIdx < 0) termIdx = calendars.findIndex((c) => c.weeks.some((w) => w.current));
    if (termIdx < 0) termIdx = 0;
    const cal = calendars[termIdx];
    const week = cal?.weeks.find((w) => w.days.some((d) => d.ymd === val))?.week || cal?.weeks.find((w) => w.current)?.week || cal?.weeks[0]?.week || 1;
    state.picker = { kind: "date", value: val, onPick, calendars, termIdx, week };
    render();
  };
  const openTimePicker = (value, onPick) => {
    const v = /^\d{2}:\d{2}$/.test(String(value || "")) ? String(value) : "21:00";
    const [hh, mm] = v.split(":").map((x) => Number(x));
    state.picker = { kind: "time", value: v, onPick, hour: Number.isFinite(hh) ? hh : 21, minute: Number.isFinite(mm) ? mm : 0 };
    render();
  };
  const pickerTrigger = (kind, value, onPick) => {
    const shown = kind === "date" ? pickerDateText(value) : (value || "");
    return h("button", {
      type: "button",
      class: `ca-inp ca-picker-trigger${shown ? "" : " is-empty"}`,
      onclick: () => { if (kind === "date") openDatePicker(value, onPick); else openTimePicker(value, onPick); },
      text: `${shown || (kind === "date" ? "选择日期" : "选择时间")} ▾`,
    });
  };
  const renderPickerOverlay = () => {
    const pk = state.picker;
    if (!pk) return null;
    const close = () => { state.picker = null; render(); };
    const choose = (val) => { const cb = pk.onPick; state.picker = null; if (cb) cb(val); render(); };
    const header = h("div", { class: "ca-picker-head" },
      h("strong", { text: pk.kind === "date" ? "选择日期" : "选择时间" }),
      h("button", { type: "button", class: "ca-icon-btn", title: "关闭", onclick: close, text: "×" }),
    );
    let body;
    if (pk.kind === "date") {
      const cals = pk.calendars || [];
      const cal = cals[pk.termIdx] || cals[0];
      if (!cal) body = h("div", { class: "ca-sub", text: "当前没有学期周历，请在班级信息里设置学期" });
      else {
        const termTabs = cals.length > 1 ? h("div", { class: "ca-picker-terms" }, cals.map((c, i) => h("button", {
          type: "button", class: `ca-filter-chip${i === pk.termIdx ? " is-active" : ""}`,
          onclick: () => { state.picker.termIdx = i; const cc = cals[i]; state.picker.week = cc.weeks.find((w) => w.current)?.week || cc.weeks[0]?.week || 1; render(); },
          text: c.name || c.termId,
        }))) : null;
        const weeks = h("div", { class: "ca-picker-weeks" }, cal.weeks.map((w) => h("button", {
          type: "button",
          class: `ca-picker-week${w.week === pk.week ? " is-active" : ""}${w.current ? " is-now" : ""}`,
          onclick: () => { state.picker.week = w.week; render(); },
        }, h("span", { text: `第${w.week}周` }), w.exam ? h("span", { class: "ca-picker-badge", text: "考" }) : null)));
        const selWeek = cal.weeks.find((w) => w.week === pk.week) || cal.weeks[0];
        const days = h("div", { class: "ca-picker-days" }, selWeek.days.map((d) => h("button", {
          type: "button",
          class: `ca-picker-day${pk.value === d.ymd ? " is-active" : ""}${d.today ? " is-now" : ""}${d.holiday ? " is-holiday" : ""}`,
          onclick: () => choose(d.ymd),
        },
          h("span", { class: "ca-picker-wd", text: d.weekday }),
          h("span", { class: "ca-picker-date", text: d.label }),
          (d.today || d.holiday) ? h("span", { class: "ca-picker-badge", text: d.today ? "今" : "休" }) : null,
        )));
        body = h("div", {},
          termTabs,
          h("div", { class: "ca-sub", text: `${cal.name || ""} · 第${selWeek.week}周` }),
          weeks,
          days,
          h("div", { class: "ca-picker-foot" },
            h("button", { type: "button", class: "ca-btn ca-small", onclick: () => choose(todayYmd()), text: "今天" }),
            h("span", { class: "ca-sub", text: pickerDateText(pk.value) }),
          ),
        );
      }
    } else {
      const minuteSet = new Set(Array.from({ length: 12 }, (_, i) => i * 5));
      if (pk.minute % 5) minuteSet.add(pk.minute);
      const minutes = [...minuteSet].sort((a, b) => a - b);
      body = h("div", {},
        h("div", { class: "ca-sub", text: "小时" }),
        h("div", { class: "ca-picker-hours" }, Array.from({ length: 24 }, (_, hh) => h("button", {
          type: "button", class: `ca-picker-time-btn${pk.hour === hh ? " is-active" : ""}`,
          onclick: () => { state.picker.hour = hh; render(); }, text: pad(hh),
        }))),
        h("div", { class: "ca-sub", text: "分钟" }),
        h("div", { class: "ca-picker-mins" }, minutes.map((mm) => h("button", {
          type: "button", class: `ca-picker-time-btn${pk.minute === mm ? " is-active" : ""}`,
          onclick: () => choose(`${pad(pk.hour)}:${pad(mm)}`), text: pad(mm),
        }))),
        h("div", { class: "ca-picker-foot" },
          h("span", { class: "ca-sub", text: `已选 ${pad(pk.hour)}:${pad(pk.minute)}` }),
          h("button", { type: "button", class: "ca-btn ca-small ca-picker-ok", onclick: () => choose(`${pad(pk.hour)}:${pad(pk.minute)}`), text: "确定" }),
        ),
      );
    }
    return h("div", { class: "ca-picker-backdrop", onclick: (ev) => { if (ev.target === ev.currentTarget) close(); } },
      h("div", { class: "ca-picker-panel" }, header, body),
    );
  };
  const askForm = async (title, fields) => {
    if (typeof api.ui?.form !== "function") throw new Error("当前 OneTHU 版本缺少表单弹窗接口");
    const weeks = buildWeekCalendars();
    const enriched = (fields || []).map((f) => (f && f.kind === "date" ? { ...f, weeks } : f));
    const res = await api.ui.form(title, enriched);
    if (!res) return null;
    return res;
  };
  const confirmAsk = async (msg, opts) => {
    if (typeof api.ui?.confirm !== "function") return true;
    return await api.ui.confirm(msg, opts);
  };
  const run = async (fn) => {
    if (state.busy) return;
    state.busy = true;
    state.error = "";
    state.notice = "";
    try {
      await fn();
    } catch (e) {
      state.error = friendlyError(e);
    } finally {
      state.busy = false;
      render();
    }
  };
  const reload = async () => { await loadData(); };

  const initWorkspace = async () => {
    if (typeof api.cloud.createGroup !== "function" || typeof api.cloud.createRepo !== "function" || typeof api.cloud.shareToGroup !== "function") {
      throw new Error("当前 OneTHU 版本缺少群组/建库接口，请更新应用");
    }
    const suffix = newId().slice(0, 6);
    const f = await askForm("创建班级工作区", [
      { key: "className", label: "班级名称（如 自65）", required: true, default: "" },
      { key: "groupName", label: "云盘群组名（仅 ASCII 字母/数字/-）", required: true, default: `Class-${suffix}` },
      { key: "repoName", label: "班务资料库名（默认自动）", default: `OneTHU-Class-${suffix}` },
    ]);
    if (!f) return;
    const className = String(f.className || "").trim();
    const groupName = String(f.groupName || "").trim();
    const repoName = String(f.repoName || "").trim() || `OneTHU-Class-${suffix}`;
    if (!className) throw new Error("班级名称不能为空");
    if (!/^[A-Za-z0-9 .'\[\]_\-]+$/.test(groupName)) throw new Error("群组名仅允许 ASCII 字母、数字、空格、连字符、点、单引号、括号、下划线");
    const g = await api.cloud.createGroup(groupName);
    const repo = await api.cloud.createRepo(repoName);
    const repoId = repo.id || repo.repo_id || repo.repoId;
    if (!repoId) throw new Error("创建资料库未返回 repoId");
    await api.cloud.shareToGroup(repoId, g.id, "rw");
    const account = await api.cloud.account();
    const tempBinding = { repoId, repoName: repo.name || repoName, rootPath: "/", groupId: g.id };
    const prevBinding = binding;
    binding = tempBinding;
    try {
      for (const d of WORKSPACE_DIRS) await api.cloud.mkdir(repoId, `/${d}`);
      const now = new Date().toISOString();
      const memberId = newId();
      await writeRecord("meta", "roles.json", JSON.stringify({ schemaVersion: 1, roles: DEFAULT_ROLES }, null, 2));
      await writeRecord("meta", "activity-templates.json", JSON.stringify(DEFAULT_ACTIVITY_TEMPLATES, null, 2));
      await writeRecord("meta", "class.json", JSON.stringify({
        schemaVersion: 1, classId: newId(), name: className, grade: "", currentTermId: "",
        features: { calendar: true, resources: true, memory: true, activities: true, meetings: true, surveys: true },
        createdAt: now,
      }, null, 2));
      await writeRecord("meta/members", `${memberId}.json`, JSON.stringify({
        id: memberId, displayName: account.name || "管理员", accountId: account.email || "",
        roles: ["counselor", "classLeader"], publicFields: {}, joinedAt: now,
      }, null, 2));
      await writeRecord("", "README.md", `# ${className} 班务库\n\n由 OneTHU 班务插件创建于 ${now}。\n\n- 云盘群组 ID：${g.id}\n- 维护人：${account.name || account.email || ""}\n- 数据组织见 meta/class.json 与 docs/class-affairs-cloud-drive.md\n`);
      safeSet(KEY_BINDING, tempBinding);
      state.groupIdProbeDone = true;
      safeRemove(KEY_CACHE);
      state.tab = "overview";
      state.notice = `已创建班级工作区：群组「${groupName}」(ID ${g.id}) + 资料库「${binding.repoName}」。`;
    } catch (e) {
      binding = prevBinding;
      throw e;
    }
    await loadData();
  };

  const chooseRepo = async (repo) => {
    const gid = await detectGroupIdForRepo(repo.id);
    binding = { repoId: repo.id, repoName: repo.name, rootPath: "/", ...(gid ? { groupId: gid } : {}) };
    state.groupIdProbeDone = !!gid;
    safeSet(KEY_BINDING, binding);
    safeRemove(KEY_CACHE);
    state.data = null;
    state.error = "";
    state.notice = "";
    state.loading = false;
    state.tab = "overview";
    generation++;
    render();
    await loadData();
  };

  const resetBinding = () => {
    generation++;
    binding = null;
    state.groupIdProbeDone = false;
    safeRemove(KEY_BINDING);
    safeRemove(KEY_CACHE);
    state.data = null;
    state.lastSyncAt = 0;
    state.error = "";
    state.notice = "";
    state.loading = false;
    state.tab = "overview";
    render();
    void loadRepos();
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
      if (!state.account && typeof api.cloud.account === "function") {
        try { state.account = await api.cloud.account(); } catch { /* ignore */ }
      }
    } catch (e) {
      state.reposError = friendlyError(e);
    } finally {
      state.reposLoading = false;
      render();
    }
  };

  const setTab = (tab) => {
    state.tab = tab;
    state.error = "";
    state.notice = "";
    if (tab === "resources") void openMaterials(state.materialsPath);
    render();
  };

  const openMaterials = async (path) => {
    if (!binding) return;
    const rel = `materials${path === "/" ? "" : path}`;
    state.materialsLoading = true;
    state.materialsError = "";
    state.materialsPath = normalizeRoot(path);
    render();
    try {
      state.materialsEntries = await api.cloud.list(binding.repoId, joinRoot(binding.rootPath, rel));
      if (!state.materialsRootLoaded || state.materialsPath === "/") {
        try {
          state.materialsRootEntries = await api.cloud.list(binding.repoId, joinRoot(binding.rootPath, "materials"));
          state.materialsRootLoaded = true;
        } catch { state.materialsRootEntries = []; state.materialsRootLoaded = true; }
      }
    } catch (e) {
      state.materialsEntries = [];
      state.materialsError = friendlyError(e);
    } finally {
      state.materialsLoading = false;
      render();
    }
  };

  const copyText = async (text) => {
    try {
      await api.ui.clipboard.write(String(text));
      state.notice = "已复制到剪贴板";
    } catch (e) {
      state.notice = `复制失败：${friendlyError(e)}`;
    }
    render();
  };

  const setGroupId = async () => {
    const f = await askForm("设置云盘群组 ID", [
      { key: "groupId", label: "群组数字 ID（用于批量添加成员，可在建班向导/群组信息查看）", default: binding?.groupId != null ? String(binding.groupId) : "" },
    ]);
    if (!f) return;
    const num = Number(String(f.groupId || "").trim());
    if (!Number.isFinite(num) || num <= 0) throw new Error("群组 ID 必须是正整数");
    binding = { ...binding, groupId: num };
    safeSet(KEY_BINDING, binding);
    state.notice = `已保存群组 ID：${num}`;
    render();
  };

  const addMembers = async () => {
    if (!binding?.groupId) throw new Error("尚未设置云盘群组 ID，请先点击「设置群组 ID」");
    const f = await askForm("添加群组成员", [
      { key: "emails", label: "成员账号标识（每行一个，必须是从插件复制出的 @auth.local 内部标识）", kind: "textarea", required: true, placeholder: "xxxxx@auth.local" },
    ]);
    if (!f) return;
    const emails = String(f.emails || "").split(/[\s,，;；]+/).map((s) => s.trim()).filter(Boolean);
    if (!emails.length) throw new Error("没有可添加的账号标识");
    const res = await api.cloud.addGroupMembers(binding.groupId, emails);
    const ok = Array.isArray(res?.success) ? res.success.length : 0;
    const failed = Array.isArray(res?.failed) ? res.failed : [];
    state.notice = `添加完成：成功 ${ok} 个，失败 ${failed.length} 个${failed.length ? `（${failed.map((x) => `${x.email || ""}: ${x.error_msg || "失败"}`).join("；")}）` : ""}`;
    await reload();
  };

  /* ---------- 公告 ---------- */
  const editAnnouncement = async (item) => {
    if (!can("announcement.publish")) throw new Error("当前身份没有发布公告权限（announcement.publish）");
    const f = await askForm(item ? "编辑公告" : "发布公告", [
      { key: "title", label: "标题", required: true, default: item?.title || "" },
      { key: "date", label: "发布时间", kind: "date", default: item?.date?.slice(0, 10) || todayYmd() },
      { key: "tags", label: "标签", kind: "tags", placeholder: "输入标签后回车添加", default: (item?.tags || []).join(", ") },
      { key: "pinned", label: "是否置顶", kind: "select", options: [{ value: "false", label: "否" }, { value: "true", label: "是" }], default: item?.pinned ? "true" : "false" },
      { key: "body", label: "正文（Markdown）", kind: "textarea", rows: 16, default: item?.body || "" },
    ]);
    if (!f) return;
    const title = String(f.title || "").trim();
    if (!title) throw new Error("公告标题不能为空");
    const id = item?.id || newId();
    const fileName = item?.file || `ann-${id}.md`;
    const content = buildMarkdown({
      id, title, date: `${String(f.date || todayYmd()).slice(0, 10)}T00:00:00+08:00`,
      author: state.data?.me?.memberId || "", tags: String(f.tags || "").split(",").map((s) => s.trim()).filter(Boolean),
      pinned: String(f.pinned) === "true", attachments: [],
    }, String(f.body || ""));
    if (item && !(await ensureNoConflict(`announcements/${fileName}`, item))) return;
    await writeRecord("announcements", fileName, content);
    state.notice = item ? "公告已更新" : "公告已发布";
    await reload();
  };
  const removeAnnouncement = async (item) => {
    if (!can("announcement.publish")) throw new Error("当前身份没有管理公告权限");
    if (!(await confirmAsk(`删除公告「${item.title}」？`, { danger: true, title: "删除公告", confirmText: "删除" }))) return;
    await deleteRecord(`announcements/${item.file}`);
    state.notice = "公告已删除";
    await reload();
  };

  /* ---------- 日程 ---------- */
  const isoOf = (dateStr, hmStr) => {
    const d = /^\d{4}-\d{2}-\d{2}$/.test(dateStr) ? dateStr : todayYmd();
    const t = /^\d{1,2}:\d{2}$/.test(hmStr) ? hmStr.padStart(5, "0") : "19:00";
    return `${d}T${t}:00+08:00`;
  };
  const editEvent = async (item) => {
    if (!can("calendar.manage")) throw new Error("当前身份没有管理日程权限（calendar.manage）");
    const startDate = item?.start?.slice(0, 10) || todayYmd();
    const st = item?.start && item.start.includes("T") ? item.start.slice(11, 16) : "19:00";
    const et = item?.end && item.end.includes("T") ? item.end.slice(11, 16) : "20:30";
    const rolesText = (item?.audience?.roles || []).join(", ");
    const f = await askForm(item ? "编辑日程" : "新建日程", [
      { key: "title", label: "标题", required: true, default: item?.title || "" },
      { key: "date", label: "日期", kind: "date", required: true, default: startDate },
      { key: "start", label: "开始时间", kind: "time", default: st },
      { key: "end", label: "结束时间", kind: "time", default: et },
      { key: "allDay", label: "全天", kind: "select", options: [{ value: "false", label: "否" }, { value: "true", label: "是" }], default: item?.allDay ? "true" : "false" },
      { key: "location", label: "地点", default: item?.location || "" },
      { key: "category", label: "分类（班会/活动/考试/团日/班委会等）", default: item?.category || "" },
      { key: "audienceRoles", label: "可见/注入角色（留空=全班）", kind: "multi-select", options: Object.entries(state.data?.roles || DEFAULT_ROLES).map(([value, def]) => ({ value, label: def.label || value })), default: rolesText },
      { key: "rrule", label: "重复规则（可选，如 FREQ=WEEKLY;BYDAY=MO;COUNT=8）", default: item?.recurrence?.rrule || "" },
      { key: "description", label: "备注", kind: "textarea", default: item?.description || "" },
    ]);
    if (!f) return;
    const title = String(f.title || "").trim();
    const date = String(f.date || "").trim();
    if (!title) throw new Error("日程标题不能为空");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("日期格式应为 YYYY-MM-DD");
    const allDay = String(f.allDay) === "true";
    const start = allDay ? `${date}T00:00:00+08:00` : isoOf(date, String(f.start || "19:00"));
    const end = allDay ? `${date}T23:59:00+08:00` : isoOf(date, String(f.end || "20:30"));
    const roles = String(f.audienceRoles || "").split(/[,，\s]+/).map((s) => s.trim()).filter(Boolean);
    const rrule = String(f.rrule || "").trim();
    const id = item?.id || newId();
    const fileName = item?.file || `evt-${id}.json`;
    const obj = {
      id, uid: `onethu-class-${id}`, title, description: String(f.description || ""),
      start, end, allDay, timezone: "Asia/Shanghai", location: String(f.location || "").trim(),
      category: String(f.category || "").trim(), organizer: state.data?.me?.memberId || "",
      attendees: [], audience: roles.length ? { roles, members: [], exclude: [] } : null,
      recurrence: rrule ? { rrule } : null, reminders: [], source: { type: "manual" }, attachments: [],
      activityId: item?.activityId || "", createdAt: item?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(), author: state.data?.me?.memberId || "",
      revision: (Number(item?.revision) || 0) + 1, deleted: false,
    };
    if (item && !(await ensureNoConflict(`calendar/events/${fileName}`, item))) return;
    await writeRecord("calendar/events", fileName, JSON.stringify(obj, null, 2));
    state.notice = item ? "日程已更新" : "日程已创建";
    await reload();
  };
  const removeEvent = async (item) => {
    if (!can("calendar.manage")) throw new Error("当前身份没有管理日程权限");
    if (!(await confirmAsk(`删除日程「${item.title}」？`, { danger: true, title: "删除日程", confirmText: "删除" }))) return;
    await deleteRecord(`calendar/events/${item.file}`);
    state.notice = "日程已删除";
    await reload();
  };

  /* ---------- 任务 ---------- */
  const editTask = async (item, preset) => {
    if (!can("task.manage")) throw new Error("当前身份没有管理任务权限（task.manage）");
    const activityIdDefault = item?.activityId || preset?.activityId || "";
    const f = await askForm(item ? "编辑任务" : "新建任务", [
      { key: "title", label: "任务标题", required: true, default: item?.title || preset?.title || "" },
      { key: "due", label: "截止日期", kind: "date", default: item?.due || preset?.due || "" },
      { key: "assignees", label: "负责人", kind: "tags", placeholder: "输入成员姓名或 ID 后回车添加", default: (item?.assignees || []).join(", ") },
      { key: "status", label: "状态", kind: "select", options: [{ value: "open", label: "进行中" }, { value: "done", label: "已完成" }], default: item?.status === "done" ? "done" : "open" },
      { key: "activityId", label: "关联活动 ID（可选）", default: activityIdDefault },
      { key: "description", label: "说明", kind: "textarea", default: item?.description || "" },
    ]);
    if (!f) return;
    const title = String(f.title || "").trim();
    if (!title) throw new Error("任务标题不能为空");
    const id = item?.id || newId();
    const fileName = item?.file || `task-${id}.json`;
    const obj = {
      id, title, status: String(f.status || "open"), due: String(f.due || "").trim(),
      assignees: String(f.assignees || "").split(",").map((s) => s.trim()).filter(Boolean),
      description: String(f.description || ""), createdBy: item?.createdBy || state.data?.me?.memberId || "",
      source: item?.source || null, activityId: String(f.activityId || "").trim(),
      updatedAt: new Date().toISOString(), revision: (Number(item?.revision) || 0) + 1, attachments: [],
    };
    if (item && !(await ensureNoConflict(`tasks/${fileName}`, item))) return;
    await writeRecord("tasks", fileName, JSON.stringify(obj, null, 2));
    state.notice = item ? "任务已更新" : "任务已创建";
    await reload();
  };
  const removeTask = async (item) => {
    if (!can("task.manage")) throw new Error("当前身份没有管理任务权限");
    if (!(await confirmAsk(`删除任务「${item.title}」？`, { danger: true, title: "删除任务", confirmText: "删除" }))) return;
    await deleteRecord(`tasks/${item.file}`);
    state.notice = "任务已删除";
    await reload();
  };

  /* ---------- 资料 ---------- */
  const editResource = async (item) => {
    if (!can("resource.manage")) throw new Error("当前身份没有管理资料权限（resource.manage）");
    const f = await askForm(item ? "编辑资料索引" : "新增资料索引", [
      { key: "title", label: "资料标题", required: true, default: item?.title || "" },
      { key: "course", label: "课程/分类", default: item?.course || "" },
      { key: "kind", label: "类型（课件/真题/笔记/模板等）", default: item?.kind || "" },
      { key: "tags", label: "标签", kind: "tags", placeholder: "输入标签后回车添加", default: (item?.tags || []).join(", ") },
      { key: "library", label: "所在库（materials 或 data）", default: item?.library || "materials" },
      { key: "path", label: "文件路径（相对库根）", default: item?.path || "" },
      { key: "description", label: "说明", kind: "textarea", default: item?.description || "" },
    ]);
    if (!f) return;
    const title = String(f.title || "").trim();
    if (!title) throw new Error("资料标题不能为空");
    const id = item?.id || newId();
    const fileName = item?.file || `res-${id}.json`;
    const obj = {
      id, title, description: String(f.description || ""), course: String(f.course || ""),
      kind: String(f.kind || ""), tags: String(f.tags || "").split(",").map((s) => s.trim()).filter(Boolean),
      storage: { library: String(f.library || "materials").trim() || "materials", path: String(f.path || "").trim() },
      activityId: item?.activityId || "", uploader: item?.uploader || state.data?.me?.memberId || "",
      createdAt: item?.createdAt || new Date().toISOString(), revision: (Number(item?.revision) || 0) + 1,
    };
    if (item && !(await ensureNoConflict(`resources/index/${fileName}`, item))) return;
    await writeRecord("resources/index", fileName, JSON.stringify(obj, null, 2));
    state.notice = item ? "资料索引已更新" : "资料索引已添加";
    await reload();
  };
  const removeResource = async (item) => {
    if (!can("resource.manage")) throw new Error("当前身份没有管理资料权限");
    if (!(await confirmAsk(`删除资料索引「${item.title}」？（不会删除材料库原文件）`, { danger: true, title: "删除资料索引", confirmText: "删除" }))) return;
    await deleteRecord(`resources/index/${item.file}`);
    state.notice = "资料索引已删除";
    await reload();
  };
  const previewMaterial = async (entry) => {
    const path = normalizeRoot(`${state.materialsPath}/${entry.name}`);
    const isText = /\.(md|txt|json|csv|ya?ml|log|xml|html?|css|js|ts|py|java|c|cpp|h|tex)$/i.test(entry.name);
    const isImg = /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(entry.name);
    if (isImg && typeof api.cloud.readBase64 === "function") {
      state.preview = { name: entry.name, mode: "image", content: "", dataUrl: "" };
      render();
      try {
        const b64 = await api.cloud.readBase64(binding.repoId, joinRoot(binding.rootPath, `materials${path}`), 5 * 1024 * 1024);
        const ext = (entry.name.split(".").pop() || "png").toLowerCase();
        const mime = ext === "jpg" ? "jpeg" : ext;
        state.preview = { name: entry.name, mode: "image", content: "", dataUrl: `data:image/${mime};base64,${b64}` };
      } catch (e) {
        state.preview = { name: entry.name, mode: "text", content: `图片读取失败：${friendlyError(e)}` };
      }
      render();
      return;
    }
    if (!isText) {
      state.preview = { name: entry.name, mode: "text", content: `「${entry.name}」不是文本/图片预览类型，可点击下载后查看。` };
      render();
      return;
    }
    state.preview = { name: entry.name, mode: "text", content: "读取中…" };
    render();
    try {
      const content = await api.cloud.readText(binding.repoId, joinRoot(binding.rootPath, `materials${path}`), 256 * 1024);
      state.preview = { name: entry.name, mode: "text", content };
    } catch (e) {
      state.preview = { name: entry.name, mode: "text", content: `读取失败：${friendlyError(e)}` };
    }
    render();
  };
  const createMaterialFolder = async () => {
    if (!can("resource.manage")) throw new Error("当前身份没有管理资料权限（resource.manage）");
    const f = await askForm("新建文件夹", [{ key: "name", label: "文件夹名称", required: true, placeholder: "例如：高等数学" }]);
    if (!f) return;
    const name = String(f.name || "").trim();
    if (!name || name === "." || name === ".." || /[\\/]/.test(name)) throw new Error("文件夹名称无效");
    const path = normalizeRoot(`${state.materialsPath}/${name}`);
    await api.cloud.mkdir(binding.repoId, joinRoot(binding.rootPath, `materials${path}`));
    state.notice = `已创建文件夹：materials${path}`;
    await openMaterials(state.materialsPath);
  };
  const deleteMaterialEntry = async (entry) => {
    if (!can("resource.manage")) throw new Error("当前身份没有管理资料权限（resource.manage）");
    const kind = entry.kind === "dir" ? "dir" : "file";
    if (!(await confirmAsk(`删除${kind === "dir" ? "文件夹" : "文件"}「${entry.name}」${kind === "dir" ? "（将递归删除其中全部内容）" : ""}？`, { danger: true, title: "删除", confirmText: "删除" }))) return;
    const path = normalizeRoot(`${state.materialsPath}/${entry.name}`);
    await api.cloud.remove(binding.repoId, joinRoot(binding.rootPath, `materials${path}`), kind);
    if (state.preview?.name === entry.name) state.preview = null;
    state.notice = `已删除：${entry.name}`;
    await openMaterials(state.materialsPath);
  };
  const downloadMaterial = async (entry) => {
    const path = normalizeRoot(`${state.materialsPath}/${entry.name}`);
    try {
      const local = await api.cloud.download(binding.repoId, joinRoot(binding.rootPath, `materials${path}`));
      state.notice = `已下载到：${local}`;
    } catch (e) {
      state.error = friendlyError(e);
    }
    render();
  };
  const bytesToBase64 = (bytes) => {
    let binary = "";
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
    }
    return btoa(binary);
  };
  const uploadMaterials = async (fileList) => {
    if (!can("resource.manage")) { state.error = "当前身份没有上传资料权限（resource.manage）"; render(); return; }
    if (typeof api.cloud.uploadBytes !== "function") { state.error = "当前 OneTHU 版本缺少二进制上传接口，请更新应用"; render(); return; }
    const filesArr = Array.from(fileList || []);
    if (!filesArr.length) return;
    state.uploading = true;
    state.error = "";
    state.notice = "";
    render();
    const parentDir = joinRoot(binding.rootPath, `materials${state.materialsPath === "/" ? "" : state.materialsPath}`);
    const okNames = [];
    const failed = [];
    try {
      await api.cloud.mkdir(binding.repoId, parentDir);
      for (const file of filesArr) {
        try {
          if (file.size > 20 * 1024 * 1024) throw new Error("超过 20MB 上限");
          const buf = await file.arrayBuffer();
          const b64 = bytesToBase64(new Uint8Array(buf));
          await api.cloud.uploadBytes(binding.repoId, parentDir, file.name, b64, true);
          okNames.push(file.name);
        } catch (e) {
          failed.push(`${file.name}: ${friendlyError(e)}`);
        }
      }
      state.notice = `上传完成：成功 ${okNames.length} 个${failed.length ? `，失败 ${failed.length} 个（${failed.join("；")}）` : ""}`;
    } catch (e) {
      state.error = friendlyError(e);
    } finally {
      state.uploading = false;
      render();
    }
    if (okNames.length) await openMaterials(state.materialsPath);
  };

  const albumFolderOf = (activity) => activity?.albumFolder || `albums/${activity?.id || "unknown"}`;
  const isImageName = (name) => /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(String(name || ""));
  const fetchAlbumPhotos = async (activity, entries) => {
    const images = (entries || []).filter((e) => e.kind === "file" && isImageName(e.name)).slice(0, 40);
    const photos = [];
    for (const e of images) {
      try {
        const b64 = await api.cloud.readBase64(binding.repoId, joinRoot(binding.rootPath, `${albumFolderOf(activity)}/${e.name}`), 5 * 1024 * 1024);
        const ext = (e.name.split(".").pop() || "png").toLowerCase();
        const mime = ext === "jpg" ? "jpeg" : ext;
        photos.push({ name: e.name, dataUrl: `data:image/${mime};base64,${b64}` });
      } catch { /* 单张读取失败忽略 */ }
    }
    return photos;
  };
  const openAlbum = async (activity, opts = {}) => {
    if (!activity) return;
    state.albumOpen = activity.id;
    state.albumPhotos = [];
    state.albumPhotosOpen = false;
    state.albumPreview = null;
    state.albumLoading = true;
    state.albumError = "";
    if (!opts.stay) state.tab = "albums";
    render();
    try {
      const entries = (await api.cloud.list(binding.repoId, joinRoot(binding.rootPath, albumFolderOf(activity))))
        .filter((e) => e.name !== "album.json");
      state.albumEntries = entries;
      if (entries.some((e) => e.kind === "file" && isImageName(e.name)) && typeof api.cloud.readBase64 === "function") {
        state.albumPhotos = await fetchAlbumPhotos(activity, entries);
        state.albumPhotosOpen = true;
      }
    } catch (e) {
      state.albumEntries = [];
      state.albumError = friendlyError(e);
    } finally {
      state.albumLoading = false;
      render();
    }
  };
  const uploadAlbum = async (activity, fileList) => {
    if (!can("resource.manage") && !can("activity.manage")) { state.error = "当前身份没有上传相册权限"; render(); return; }
    if (typeof api.cloud.uploadBytes !== "function") { state.error = "当前 OneTHU 版本缺少二进制上传接口"; render(); return; }
    const filesArr = Array.from(fileList || []);
    if (!filesArr.length) return;
    state.uploading = true;
    state.error = "";
    render();
    const folder = albumFolderOf(activity);
    const parentDir = joinRoot(binding.rootPath, folder);
    const okNames = [];
    const failed = [];
    try {
      await api.cloud.mkdir(binding.repoId, parentDir);
      for (const file of filesArr) {
        try {
          if (file.size > 20 * 1024 * 1024) throw new Error("超过 20MB 上限");
          const buf = await file.arrayBuffer();
          await api.cloud.uploadBytes(binding.repoId, parentDir, file.name, bytesToBase64(new Uint8Array(buf)), true);
          okNames.push(file.name);
        } catch (e) { failed.push(`${file.name}: ${friendlyError(e)}`); }
      }
      state.notice = `相册上传完成：成功 ${okNames.length} 个${failed.length ? `，失败 ${failed.length} 个（${failed.join("；")}）` : ""}`;
    } catch (e) { state.error = friendlyError(e); }
    finally { state.uploading = false; render(); }
    if (state.albumOpen === activity.id) await openAlbum(activity, { stay: state.tab === "activities" });
  };
  const loadAlbumPhotos = async (activity) => {
    if (typeof api.cloud.readBase64 !== "function") { state.error = "当前 OneTHU 版本缺少图片读取接口"; render(); return; }
    state.albumPhotosOpen = true;
    state.albumLoading = true;
    render();
    try {
      const entries = await api.cloud.list(binding.repoId, joinRoot(binding.rootPath, albumFolderOf(activity)));
      state.albumPhotos = await fetchAlbumPhotos(activity, entries);
    } catch (e) { state.error = friendlyError(e); }
    finally { state.albumLoading = false; render(); }
  };

  const createAlbum = async () => {
    if (!can("activity.manage") && !can("resource.manage")) throw new Error("当前身份没有创建相册权限");
    const f = await askForm("新建相册", [
      { key: "title", label: "相册名称", required: true, placeholder: "例如：班级合影 / 秋季出游", default: "" },
      { key: "date", label: "日期", kind: "date", default: todayYmd() },
    ]);
    if (!f) return;
    const title = String(f.title || "").trim();
    if (!title) throw new Error("相册名称不能为空");
    const date = String(f.date || todayYmd()).slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("日期格式不正确");
    const id = newId();
    const now = new Date().toISOString();
    const album = { id, activityId: "", title, date, createdAt: now, updatedAt: now };
    await writeRecord(`albums/${id}`, "album.json", JSON.stringify(album, null, 2));
    state.notice = `已创建相册「${title}」，可上传照片`;
    await reload();
    const created = (state.data?.albums || []).find((a) => a.id === id) || { id, title, date, albumFolder: `albums/${id}` };
    await openAlbum(created);
  };
  const removeStandaloneAlbum = async (album) => {
    if (!can("activity.manage") && !can("resource.manage")) throw new Error("当前身份没有删除相册权限");
    if (album.activityId) throw new Error("活动相册随活动管理，不能单独删除");
    if (!(await confirmAsk(`删除相册「${album.title}」及其中的全部照片？`, { danger: true, title: "删除相册", confirmText: "删除" }))) return;
    await api.cloud.remove(binding.repoId, joinRoot(binding.rootPath, albumFolderOf(album)), "dir");
    if (state.albumOpen === album.id) { state.albumOpen = null; state.albumEntries = []; state.albumPhotos = []; state.albumPhotosOpen = false; state.albumPreview = null; }
    state.notice = `相册「${album.title}」已删除`;
    await reload();
  };

  /* ---------- 共同记忆 ---------- */
  const editMemory = async (item) => {
    if (!can("memory.publish")) throw new Error("当前身份没有发布共同记忆权限（memory.publish）");
    const f = await askForm(item ? "编辑记忆" : "发布共同记忆", [
      { key: "title", label: "标题", required: true, default: item?.title || "" },
      { key: "date", label: "日期", kind: "date", default: item?.date?.slice(0, 10) || todayYmd() },
      { key: "tags", label: "标签", kind: "tags", placeholder: "输入标签后回车添加", default: (item?.tags || []).join(", ") },
      { key: "activityId", label: "关联活动 ID（可选）", default: item?.activityId || "" },
      { key: "body", label: "正文（Markdown）", kind: "textarea", rows: 12, default: item?.body || "" },
    ]);
    if (!f) return;
    const title = String(f.title || "").trim();
    if (!title) throw new Error("记忆标题不能为空");
    const id = item?.id || newId();
    const fileName = item?.file || `mem-${id}.md`;
    const content = buildMarkdown({
      id, title, date: String(f.date || todayYmd()).slice(0, 10), tags: String(f.tags || "").split(",").map((s) => s.trim()).filter(Boolean),
      author: state.data?.me?.memberId || "", attachments: [], activityId: String(f.activityId || "").trim(),
    }, String(f.body || ""));
    if (item && !(await ensureNoConflict(`memory/entries/${fileName}`, item))) return;
    await writeRecord("memory/entries", fileName, content);
    state.notice = item ? "记忆已更新" : "共同记忆已发布";
    await reload();
  };
  const removeMemory = async (item) => {
    if (!can("memory.publish")) throw new Error("当前身份没有管理共同记忆权限");
    if (!(await confirmAsk(`删除记忆「${item.title}」？`, { danger: true, title: "删除记忆", confirmText: "删除" }))) return;
    await deleteRecord(`memory/entries/${item.file}`);
    state.notice = "记忆已删除";
    await reload();
  };

  /* ---------- 活动 ---------- */
  const findActivityTemplate = (typeId) => {
    const templates = state.data?.activityTemplates?.length ? state.data.activityTemplates : DEFAULT_ACTIVITY_TEMPLATES;
    return templates.find((t) => t.id === typeId) || templates[0] || { id: "other", label: "活动", category: "活动", description: "", defaultStart: "14:00", defaultEnd: "16:00", audienceRoles: "" };
  };
  const persistActivity = async (item, data) => {
    if (!can("activity.manage")) throw new Error("当前身份没有管理活动权限（activity.manage）");
    const templates = state.data?.activityTemplates?.length ? state.data.activityTemplates : DEFAULT_ACTIVITY_TEMPLATES;
    const template = templates.find((t) => t.id === data.typeId) || { id: data.typeId || "other", label: data.typeLabel || "活动", category: data.category || "活动" };
    const id = item?.id || newId();
    const fileName = item?.file || `act-${id}.json`;
    const now = new Date().toISOString();
    const meId = state.data?.me?.memberId || "";
    const date = String(data.date || todayYmd()).slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("日期格式应为 YYYY-MM-DD");
    const allDay = data.allDay === true;
    const start = allDay ? `${date}T00:00:00+08:00` : isoOf(date, String(data.start || template.defaultStart || "14:00"));
    const end = allDay ? `${date}T23:59:00+08:00` : isoOf(date, String(data.end || template.defaultEnd || "16:00"));
    const roles = Array.isArray(data.roles) ? data.roles : String(data.audienceRoles || "").split(/[,，\s]+/).map((x) => x.trim()).filter(Boolean);
    const eventId = item?.eventId || "";
    const albumFolder = item?.albumFolder || `albums/${id}`;
    await writeRecord(albumFolder, "album.json", JSON.stringify({
      id, activityId: id, title: data.title, eventId, date, location: data.location || "",
      typeLabel: template.label, createdAt: item?.createdAt || now, updatedAt: now,
    }, null, 2));
    const obj = {
      id, title: data.title, date, status: data.status || item?.status || "planned",
      typeId: template.id, typeLabel: template.label, category: template.category || "活动",
      location: data.location || "", start, end, allDay,
      audience: roles.length ? { roles, members: [], exclude: [] } : null,
      eventId, albumFolder,
      organizer: data.organizer || item?.organizer || "",
      participants: data.participants || item?.participants || "",
      plan: data.plan || item?.plan || "",
      budget: data.budget || item?.budget || "",
      signupUrl: data.signupUrl || item?.signupUrl || "",
      memoryIds: Array.isArray(data.memoryIds) ? data.memoryIds : (item?.memoryIds || []),
      resourceIds: Array.isArray(data.resourceIds) ? data.resourceIds : (item?.resourceIds || []),
      summary: data.summary || item?.summary || "",
      createdAt: item?.createdAt || now, updatedAt: now,
      revision: (Number(item?.revision) || 0) + 1, deleted: false,
    };
    if (item && !(await ensureNoConflict(`activities/${fileName}`, item))) return null;
    await writeRecord("activities", fileName, JSON.stringify(obj, null, 2));
    return obj;
  };

  /** 新建活动：只填活动类型 + 活动名称；其余在活动详情里补充 */
  const createActivity = async () => {
    if (!can("activity.manage")) throw new Error("当前身份没有管理活动权限（activity.manage）");
    const templates = state.data?.activityTemplates?.length ? state.data.activityTemplates : DEFAULT_ACTIVITY_TEMPLATES;
    const tplOptions = templates.map((t) => ({ value: t.id, label: `${t.label}${t.category ? `（${t.category}）` : ""}` }));
    const hintByValue = Object.fromEntries(templates.map((t) => [t.id, `${t.category ? `【${t.category}】` : ""}${t.description || "（无模板说明）"}`]));
    const autoFillByValue = Object.fromEntries(templates.map((t) => [t.id, { title: t.label }]));
    const defaultType = templates[0]?.id || "other";
    const defaultTpl = templates[0] || { label: "活动" };
    const f = await askForm("新建活动", [
      { key: "typeId", label: "活动类型", kind: "select", options: tplOptions, default: defaultType, hintByValue, autoFillByValue },
      { key: "title", label: "活动名称", required: true, default: defaultTpl.label },
    ]);
    if (!f) return;
    const tpl = findActivityTemplate(String(f.typeId || defaultType));
    const title = String(f.title || "").trim() || tpl.label;
    const created = await persistActivity(null, {
      typeId: tpl.id, typeLabel: tpl.label, category: tpl.category || "活动", title,
      date: todayYmd(), start: tpl.defaultStart || "14:00", end: tpl.defaultEnd || "16:00", allDay: false,
      location: "", organizer: state.data?.me?.displayName || "", status: "planned",
      audienceRoles: tpl.audienceRoles || "",
    });
    if (!created) return;
    state.activityDetailId = created.id;
    state.albumOpen = created.id;
    state.notice = `活动「${title}」已创建，将自动出现在 OneTHU 日程中，并已自动创建相册文件夹；可在详情中补充时间、地点、流程等信息。`;
    await reload();
  };

  /** 编辑活动基本信息（可从详情页或列表进入） */
  const editActivityBasic = async (item) => {
    if (!can("activity.manage")) throw new Error("当前身份没有管理活动权限（activity.manage）");
    const templates = state.data?.activityTemplates?.length ? state.data.activityTemplates : DEFAULT_ACTIVITY_TEMPLATES;
    const tplOptions = templates.map((t) => ({ value: t.id, label: `${t.label}${t.category ? `（${t.category}）` : ""}` }));
    const hintByValue = Object.fromEntries(templates.map((t) => [t.id, `${t.category ? `【${t.category}】` : ""}${t.description || ""}`]));
    const dateDefault = item?.date || item?.start?.slice(0, 10) || todayYmd();
    const st = item?.start && item.start.includes("T") ? item.start.slice(11, 16) : "14:00";
    const et = item?.end && item.end.includes("T") ? item.end.slice(11, 16) : "16:00";
    const rolesText = (item?.audience?.roles || []).join(", ");
    const f = await askForm("编辑活动基本信息", [
      { key: "typeId", label: "活动类型", kind: "select", options: tplOptions, default: item?.typeId || templates[0]?.id || "other", hintByValue },
      { key: "title", label: "活动名称", required: true, default: item?.title || "" },
      { key: "date", label: "活动日期", kind: "date", default: dateDefault },
      { key: "start", label: "开始时间", kind: "time", default: st },
      { key: "end", label: "结束时间", kind: "time", default: et },
      { key: "allDay", label: "全天", kind: "select", options: [{ value: "false", label: "否" }, { value: "true", label: "是" }], default: item?.allDay ? "true" : "false" },
      { key: "location", label: "地点", default: item?.location || "" },
      { key: "organizer", label: "负责人 / 组织者", default: item?.organizer || state.data?.me?.displayName || "" },
      { key: "status", label: "活动阶段", kind: "select", options: [{ value: "planned", label: "筹备中" }, { value: "signup", label: "报名中" }, { value: "held", label: "已举办" }, { value: "cancelled", label: "已取消" }], default: item?.status || "planned" },
      { key: "audienceRoles", label: "日程受众角色（留空=全班；活动会自动被 OneTHU 日程识别）", kind: "multi-select", options: Object.entries(state.data?.roles || DEFAULT_ROLES).map(([value, def]) => ({ value, label: def.label || value })), default: rolesText },
    ]);
    if (!f) return;
    const title = String(f.title || "").trim();
    if (!title) throw new Error("活动名称不能为空");
    const tpl = findActivityTemplate(String(f.typeId || item?.typeId));
    const saved = await persistActivity(item, {
      typeId: tpl.id, typeLabel: tpl.label, category: tpl.category || "活动", title,
      date: String(f.date || todayYmd()), start: String(f.start || "14:00"), end: String(f.end || "16:00"),
      allDay: String(f.allDay) === "true", location: String(f.location || "").trim(),
      organizer: String(f.organizer || "").trim(), status: String(f.status || "planned"),
      audienceRoles: String(f.audienceRoles || ""),
    });
    if (!saved) return;
    state.notice = "活动基本信息已更新，OneTHU 日程会自动同步显示";
    await reload();
  };

  const patchActivity = async (item, patch, notice) => {
    if (!can("activity.manage")) throw new Error("当前身份没有管理活动权限（activity.manage）");
    const obj = {
      id: item.id, title: item.title, date: item.date, status: item.status,
      typeId: item.typeId, typeLabel: item.typeLabel, category: item.category,
      location: item.location || "", start: item.start || "", end: item.end || "", allDay: item.allDay === true,
      audience: item.audience || null, eventId: item.eventId || "", albumFolder: item.albumFolder || `albums/${item.id}`,
      organizer: item.organizer || "", participants: item.participants || "", plan: item.plan || "",
      budget: item.budget || "", signupUrl: item.signupUrl || "", summary: item.summary || "",
      memoryIds: item.memoryIds || [], resourceIds: item.resourceIds || [],
      createdAt: item.createdAt || new Date().toISOString(), updatedAt: new Date().toISOString(),
      revision: (Number(item.revision) || 0) + 1, deleted: false,
      ...patch,
    };
    if (!(await ensureNoConflict(`activities/${item.file}`, item))) return;
    await writeRecord("activities", item.file, JSON.stringify(obj, null, 2));
    state.notice = notice || "活动详情已更新";
    await reload();
  };
  const editActivityPlan = async (item) => {
    const f = await askForm("补充活动流程 / 筹备方案", [{ key: "plan", label: "活动流程 / 筹备方案", kind: "textarea", default: item.plan || "" }]);
    if (!f) return;
    await patchActivity(item, { plan: String(f.plan || "") }, "活动流程 / 筹备方案已保存");
  };
  const editActivityParticipants = async (item) => {
    const f = await askForm("补充参与对象与报名", [
      { key: "participants", label: "参与对象 / 人员范围", default: item.participants || "" },
      { key: "signupUrl", label: "报名 / 问卷链接（可选）", default: item.signupUrl || "" },
    ]);
    if (!f) return;
    await patchActivity(item, { participants: String(f.participants || "").trim(), signupUrl: String(f.signupUrl || "").trim() }, "参与对象与报名信息已保存");
  };
  const editActivityBudget = async (item) => {
    const f = await askForm("补充预算 / 物资", [{ key: "budget", label: "预算 / 物资", kind: "textarea", default: item.budget || "" }]);
    if (!f) return;
    await patchActivity(item, { budget: String(f.budget || "") }, "预算 / 物资已保存");
  };
  const editActivitySummary = async (item) => {
    const f = await askForm("补充活动总结", [{ key: "summary", label: "活动总结", kind: "textarea", default: item.summary || "" }]);
    if (!f) return;
    await patchActivity(item, { summary: String(f.summary || "") }, "活动总结已保存");
  };
  const editActivityLinks = async (item) => {
    const memOptions = (state.data?.memories || []).map((m) => ({ value: m.id, label: m.title || m.id }));
    const resOptions = (state.data?.resources || []).map((r) => ({ value: r.id, label: r.title || r.id }));
    const f = await askForm("关联共同记忆 / 资料", [
      { key: "memoryIds", label: "关联共同记忆", kind: "multi-select", options: memOptions, default: (item.memoryIds || []).join(",") },
      { key: "resourceIds", label: "关联资料", kind: "multi-select", options: resOptions, default: (item.resourceIds || []).join(",") },
    ]);
    if (!f) return;
    await patchActivity(item, {
      memoryIds: String(f.memoryIds || "").split(",").map((s) => s.trim()).filter(Boolean),
      resourceIds: String(f.resourceIds || "").split(",").map((s) => s.trim()).filter(Boolean),
    }, "关联内容已保存");
  };
  const setActivityStatus = async (item, status) => {
    await patchActivity(item, { status }, `活动阶段已更新为：${status === "held" ? "已举办" : status === "signup" ? "报名中" : status === "cancelled" ? "已取消" : "筹备中"}`);
  };

  const removeActivity = async (item) => {
    if (!can("activity.manage")) throw new Error("当前身份没有管理活动权限");
    if (!(await confirmAsk(`删除活动「${item.title}」？（关联日程与相册文件夹会保留）`, { danger: true, title: "删除活动", confirmText: "删除" }))) return;
    await deleteRecord(`activities/${item.file}`);
    if (state.activityDetailId === item.id) state.activityDetailId = null;
    state.notice = "活动已删除（关联日程与相册保留）";
    await reload();
  };

  const openActivityDetail = (item) => {
    state.activityDetailId = item.id;
    state.tab = "activities";
    state.error = "";
    state.notice = "";
    void openAlbum(item, { stay: true });
  };

  const weekNumberForYmd = (dateStr) => {
    const terms = state.data?.terms || [];
    const classTermId = state.data?.classInfo?.currentTermId;
    const target = new Date(`${dateStr}T00:00:00`).getTime();
    if (!Number.isFinite(target)) return null;
    const covering = terms.find((t) => t.firstWeekMonday && target >= new Date(`${t.firstWeekMonday}T00:00:00`).getTime());
    const term = terms.find((t) => t.termId === classTermId && (!covering || t === covering)) || covering || terms.find((t) => t.termId === classTermId) || terms[0];
    if (!term?.firstWeekMonday) return null;
    const startMs = new Date(`${term.firstWeekMonday}T00:00:00`).getTime();
    const days = Math.floor((target - startMs) / 86400000);
    if (!Number.isFinite(days) || days < 0) return null;
    const week = Math.floor(days / 7) + 1;
    if (term.totalWeeks && week > Number(term.totalWeeks) + 4) return null;
    return week;
  };
  const autoMeetingTitle = (dateStr) => {
    const w = weekNumberForYmd(dateStr);
    return w ? `第${w}周班委会` : `${fmtDate(dateStr)} 班委会`;
  };
  const addMinutesToHm = (hm, mins) => {
    const parts = String(hm || "21:00").split(":").map((x) => Number(x));
    const base = (Number.isFinite(parts[0]) ? parts[0] : 21) * 60 + (Number.isFinite(parts[1]) ? parts[1] : 0);
    const total = ((base + mins) % 1440 + 1440) % 1440;
    return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
  };
  const editMeeting = async (item) => {
    if (!can("meeting.manage")) throw new Error("当前身份没有管理会议权限（meeting.manage）");
    if (item) { state.meetingDetailId = item.id; state.meetingInlineEdit = null; render(); return; }
    const dateDefault = todayYmd();
    const f = await askForm("新建班委会", [
      { key: "date", label: "日期", kind: "date", required: true, default: dateDefault },
      { key: "start", label: "开始时间", kind: "time", required: true, default: "21:00" },
      { key: "title", label: "会议名称", placeholder: `留空自动生成：${autoMeetingTitle(dateDefault)}`, hint: "只选时间即可；名称留空会按所选日期自动生成「第X周班委会」", default: "" },
    ]);
    if (!f) return;
    const date = String(f.date || todayYmd()).slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("日期格式不正确");
    const startHm = String(f.start || "21:00");
    const rawTitle = String(f.title || "").trim();
    const title = !rawTitle || /^第\d+周班委会$/.test(rawTitle) ? autoMeetingTitle(date) : rawTitle;
    const id = newId();
    const fileName = `mtg-${id}.json`;
    const now = new Date().toISOString();
    const obj = {
      id, title, termId: state.data?.classInfo?.currentTermId || "",
      date, start: isoOf(date, startHm), end: isoOf(date, addMinutesToHm(startHm, 60)),
      location: "", status: "planned", eventId: "", attendees: [],
      agenda: [], actionItems: [], decisions: "", minutes: "",
      createdAt: now, updatedAt: now, revision: 1,
    };
    await writeRecord("meetings", fileName, JSON.stringify(obj, null, 2));
    state.meetingDetailId = id;
    state.notice = "班委会已创建，将自动出现在班委成员的 OneTHU 日程中（仅班委/班长/辅导员可见）";
    await reload();
  };
  const patchMeeting = async (meeting, patch, notice) => {
    if (!can("meeting.manage")) throw new Error("当前身份没有管理会议权限（meeting.manage）");
    const obj = {
      id: meeting.id, title: meeting.title, termId: meeting.termId || state.data?.classInfo?.currentTermId || "",
      date: meeting.date, start: meeting.start || "", end: meeting.end || "", location: meeting.location || "",
      status: meeting.status || "planned", eventId: meeting.eventId || "",
      attendees: meeting.attendees || [], agenda: meeting.agenda || [], actionItems: meeting.actionItems || [],
      decisions: meeting.decisions || "", minutes: meeting.minutes || "",
      createdAt: meeting.createdAt || new Date().toISOString(), updatedAt: new Date().toISOString(),
      revision: (Number(meeting.revision) || 0) + 1,
      ...patch,
    };
    if (!(await ensureNoConflict(`meetings/${meeting.file}`, meeting))) return null;
    await writeRecord("meetings", meeting.file, JSON.stringify(obj, null, 2));
    if (notice) state.notice = notice;
    await reload();
    return obj;
  };
  const startMeetingInline = (m, key) => {
    const date = m.date || (m.start ? String(m.start).slice(0, 10) : todayYmd());
    const st = m.start && String(m.start).includes("T") ? String(m.start).slice(11, 16) : "21:00";
    const et = m.end && String(m.end).includes("T") ? String(m.end).slice(11, 16) : addMinutesToHm(st, 60);
    let draft = {};
    if (key === "title") draft = { title: m.title || "" };
    else if (key === "time") draft = { date, start: st, end: et };
    else if (key === "location") draft = { location: m.location || "" };
    else if (key === "status") draft = { status: m.status || "planned" };
    else if (key === "attendees") draft = { attendees: [...(m.attendees || [])] };
    else if (key === "decisions") draft = { decisions: m.decisions || "" };
    else if (key === "minutes") draft = { minutes: m.minutes || "" };
    else return;
    state.meetingInlineEdit = { id: m.id, key, draft };
    render();
  };
  const saveMeetingInline = async (m) => {
    const ed = state.meetingInlineEdit;
    if (!ed || ed.id !== m.id) return;
    const d = ed.draft || {};
    const patch = {};
    if (ed.key === "title") {
      const title = String(d.title || "").trim();
      if (!title) throw new Error("会议名称不能为空");
      patch.title = title;
    } else if (ed.key === "time") {
      const date = String(d.date || m.date || todayYmd());
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("日期格式不正确");
      const startHm = String(d.start || "21:00");
      patch.date = date; patch.start = isoOf(date, startHm); patch.end = isoOf(date, String(d.end || addMinutesToHm(startHm, 60)));
    } else if (ed.key === "location") patch.location = String(d.location || "").trim();
    else if (ed.key === "status") patch.status = String(d.status || "planned");
    else if (ed.key === "attendees") patch.attendees = [...(d.attendees || [])];
    else if (ed.key === "decisions") patch.decisions = String(d.decisions || "");
    else if (ed.key === "minutes") patch.minutes = String(d.minutes || "");
    else return;
    state.meetingInlineEdit = null;
    await patchMeeting(m, patch, "班委会信息已更新，OneTHU 日程会自动同步显示");
  };
  const addMeetingAgenda = async (m) => {
    const title = String(state.meetingAgendaDraft || "").trim();
    if (!title) return;
    state.meetingAgendaDraft = "";
    const agenda = [...(m.agenda || [])].map((x) => (typeof x === "string" ? { title: x, done: false } : { ...x }));
    agenda.push({ title, done: false });
    await patchMeeting(m, { agenda }, "议题已添加");
  };
  const saveMeetingAgendaEdit = async (m) => {
    const ed = state.meetingAgendaEdit;
    if (!ed || ed.id !== m.id) return;
    const title = String(ed.text || "").trim();
    if (!title) throw new Error("议题内容不能为空");
    const agenda = [...(m.agenda || [])].map((x, i) => {
      const item = typeof x === "string" ? { title: x, done: false } : { ...x };
      if (i === ed.idx) item.title = title;
      return item;
    });
    state.meetingAgendaEdit = null;
    await patchMeeting(m, { agenda }, "议题已更新");
  };
  const toggleMeetingAgenda = async (m, idx) => {
    const agenda = [...(m.agenda || [])].map((x, i) => {
      const item = typeof x === "string" ? { title: x, done: false } : { ...x };
      if (i === idx) item.done = !item.done;
      return item;
    });
    await patchMeeting(m, { agenda }, null);
  };
  const removeMeetingAgenda = async (m, idx) => {
    const agenda = [...(m.agenda || [])].filter((_, i) => i !== idx).map((x) => (typeof x === "string" ? { title: x, done: false } : { ...x }));
    await patchMeeting(m, { agenda }, "议题已删除");
  };
  const saveMeetingActionEdit = async (m) => {
    const ed = state.meetingActionEdit;
    if (!ed || ed.id !== m.id) return;
    const text = String(ed.text || "").trim();
    if (!text) throw new Error("行动项内容不能为空");
    const actionItems = [...(m.actionItems || [])].map((a) => ({ ...a }));
    const item = { text, assignee: String(ed.assignee || "").trim(), due: String(ed.due || "").trim(), taskId: null };
    if (ed.idx === null || ed.idx === undefined || ed.idx < 0) actionItems.push(item);
    else actionItems[ed.idx] = { ...(actionItems[ed.idx] || {}), ...item, taskId: actionItems[ed.idx]?.taskId || null };
    state.meetingActionEdit = null;
    await patchMeeting(m, { actionItems }, "行动项已保存");
  };
  const removeMeetingAction = async (m, idx) => {
    const actionItems = [...(m.actionItems || [])].filter((_, i) => i !== idx).map((a) => ({ ...a }));
    await patchMeeting(m, { actionItems }, "行动项已删除");
  };
  const removeMeeting = async (item) => {
    if (!can("meeting.manage")) throw new Error("当前身份没有管理会议权限");
    if (!(await confirmAsk(`删除会议「${item.title}」？`, { danger: true, title: "删除会议", confirmText: "删除" }))) return;
    await deleteRecord(`meetings/${item.file}`);
    state.notice = "班委会已删除";
    await reload();
  };
  const meetingActionsToTasks = async (meeting) => {
    if (!can("task.manage")) throw new Error("当前身份没有创建任务权限（task.manage）");
    const actions = Array.isArray(meeting.actionItems) ? meeting.actionItems : [];
    const pending = actions.filter((a) => a && a.text && !a.taskId);
    if (!pending.length) { state.notice = "没有未转换的行动项（或全部已转为任务）"; render(); return; }
    if (!(await confirmAsk(`将 ${pending.length} 个行动项转为班务任务？`, { title: "转为任务", confirmText: "转换" }))) return;
    const updated = actions.map((a) => ({ ...a }));
    for (let i = 0; i < updated.length; i++) {
      const a = updated[i];
      if (!a || !a.text || a.taskId) continue;
      const taskId = newId();
      const task = {
        id: taskId, title: a.text, status: "open", due: a.due || "", assignees: a.assignee ? [a.assignee] : [],
        description: `来自班委会议「${meeting.title}」`, createdBy: state.data?.me?.memberId || "",
        source: { type: "meeting", id: meeting.id }, updatedAt: new Date().toISOString(), revision: 1, attachments: [],
      };
      await writeRecord("tasks", `task-${taskId}.json`, JSON.stringify(task, null, 2));
      a.taskId = taskId;
    }
    await patchMeeting(meeting, { actionItems: updated }, "行动项已转为班务任务");
  };

  /* ---------- 问卷 ---------- */
  const editSurvey = async (item) => {
    if (!can("survey.manage")) throw new Error("当前身份没有管理问卷/报名链接权限（survey.manage）");
    const f = await askForm(item ? "编辑问卷链接" : "添加问卷/报名链接", [
      { key: "title", label: "标题", required: true, default: item?.title || "" },
      { key: "url", label: "问卷链接", required: true, default: item?.url || "" },
      { key: "deadline", label: "截止日期（可选）", kind: "date", default: item?.deadline?.slice(0, 10) || "" },
      { key: "eventId", label: "关联日程 ID（可选）", default: item?.eventId || "" },
      { key: "activityId", label: "关联活动 ID（可选）", default: item?.activityId || "" },
      { key: "description", label: "说明", kind: "textarea", default: item?.description || "" },
    ]);
    if (!f) return;
    const title = String(f.title || "").trim();
    const url = String(f.url || "").trim();
    if (!title) throw new Error("标题不能为空");
    if (!/^https?:\/\//i.test(url)) throw new Error("请填写 http(s) 链接");
    const id = item?.id || newId();
    const fileName = item?.file || `srv-${id}.json`;
    const obj = {
      id, title, url, deadline: String(f.deadline || "").trim(), eventId: String(f.eventId || "").trim(),
      activityId: String(f.activityId || "").trim(), description: String(f.description || ""),
      provider: "external", status: "open", revision: (Number(item?.revision) || 0) + 1,
    };
    if (item && !(await ensureNoConflict(`surveys/${fileName}`, item))) return;
    await writeRecord("surveys", fileName, JSON.stringify(obj, null, 2));
    state.notice = item ? "问卷链接已更新" : "问卷链接已添加";
    await reload();
  };
  const removeSurvey = async (item) => {
    if (!can("survey.manage")) throw new Error("当前身份没有管理问卷链接权限");
    if (!(await confirmAsk(`删除问卷链接「${item.title}」？`, { danger: true, title: "删除问卷链接", confirmText: "删除" }))) return;
    await deleteRecord(`surveys/${item.file}`);
    state.notice = "问卷链接已删除";
    await reload();
  };

  /* ---------- 成员/角色 ---------- */
  const editMember = async (item) => {
    if (!can("role.manage") && !can("member.manage")) throw new Error("当前身份没有成员/角色管理权限");
    const roleChoices = Object.keys(state.data?.roles || DEFAULT_ROLES);
    const f = await askForm(item ? "编辑成员角色" : "登记成员", [
      { key: "displayName", label: "显示名", default: item?.displayName || "" },
      { key: "accountId", label: "云盘内部账号标识（@auth.local；本人可在插件获取）", default: item?.accountId || "", required: !item },
      { key: "roles", label: "角色（可多选）", kind: "multi-select", options: roleChoices.map((k) => ({ value: k, label: state.data?.roles?.[k]?.label || k })), default: (item?.roles || ["member"]).join(",") },
    ]);
    if (!f) return;
    const id = item?.id || newId();
    const fileName = item?.file || `${id}.json`;
    const accountId = String(f.accountId || "").trim();
    const roles = String(f.roles || "").split(",").map((s) => s.trim()).filter(Boolean);
    const obj = {
      id, displayName: String(f.displayName || "").trim(), accountId,
      roles, publicFields: item?.publicFields || {}, joinedAt: item?.joinedAt || new Date().toISOString(),
    };
    if (!accountId && item?.accountIds) obj.accountIds = item.accountIds;
    if (item && !(await ensureNoConflict(`meta/members/${fileName}`, item))) return;
    await writeRecord("meta/members", fileName, JSON.stringify(obj, null, 2));
    state.notice = item ? "成员信息已更新" : "成员已登记";
    await reload();
  };

  const editSelfProfile = async () => {
    const me = state.data?.me;
    const member = me?.registered ? state.data.members.find((m) => m.id === me.memberId) : null;
    if (!member) throw new Error("当前账号尚未登记为班级成员");
    const f = await askForm("编辑我的资料", [
      { key: "displayName", label: "显示名", required: true, default: member.displayName || "" },
    ]);
    if (!f) return;
    const obj = {
      id: member.id,
      displayName: String(f.displayName || "").trim() || member.displayName,
      accountId: member.accountId || "", roles: member.roles || [],
      publicFields: member.publicFields || {}, joinedAt: member.joinedAt || new Date().toISOString(),
    };
    if (member.accountIds) obj.accountIds = member.accountIds;
    if (!(await ensureNoConflict(`meta/members/${member.file}`, member))) return;
    await writeRecord("meta/members", member.file, JSON.stringify(obj, null, 2));
    state.notice = "我的资料已更新";
    await reload();
  };

  /* ═════════ 渲染 ═════════ */
  const btn = (label, onclick, opts = {}) => h("button", {
    class: `ca-btn${opts.primary ? " ca-primary" : ""}${opts.small ? " ca-small" : ""}${opts.danger ? " ca-danger" : ""}`,
    disabled: opts.disabled || state.busy,
    onclick: onclick,
    text: label,
  });

  const canManageClass = () => can("class.manage") || can("role.manage");
  const fileToDataUrl = (file) => new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result || ""));
    fr.onerror = () => reject(fr.error || new Error("读取图片失败"));
    fr.readAsDataURL(file);
  });
  const resizeImageFile = async (file, maxW, maxH, quality = 0.82) => {
    const raw = await fileToDataUrl(file);
    if (!/^image\//i.test(file.type || "")) throw new Error("请选择图片文件");
    const img = await new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => reject(new Error("图片加载失败"));
      im.src = raw;
    });
    const scale = Math.min(1, maxW / img.width, maxH / img.height);
    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx2d = canvas.getContext && canvas.getContext("2d");
    if (!ctx2d) return raw;
    ctx2d.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL("image/jpeg", quality);
  };
  const writeClassInfo = async (patch) => {
    const current = (state.data?.classInfo && typeof state.data.classInfo === "object") ? state.data.classInfo : {};
    const next = { ...current, ...patch, schemaVersion: current.schemaVersion || 1 };
    await writeRecord("meta", "class.json", JSON.stringify(next, null, 2));
  };
  const editClassProfile = async () => {
    if (!canManageClass()) throw new Error("当前身份没有编辑班级信息权限（class.manage / role.manage）");
    const info = state.data?.classInfo || {};
    const f = await askForm("编辑班级信息", [
      { key: "name", label: "班级名称", required: true, default: info.name || "" },
      { key: "grade", label: "年级（如 2026级）", default: info.grade || "" },
      { key: "currentTermId", label: "当前学期（如 2026-2027-1）", default: info.currentTermId || "" },
      { key: "advisor", label: "辅导员 / 班主任", default: info.advisor || "" },
      { key: "slogan", label: "班级口号 / 标语", default: info.slogan || "" },
      { key: "description", label: "班级简介", kind: "textarea", default: info.description || "" },
      { key: "bannerUrl", label: "Banner 图片 URL（可选）", default: info.bannerUrl && !String(info.bannerUrl).startsWith("data:") ? String(info.bannerUrl) : "" },
      { key: "emblemUrl", label: "班徽图片 URL（可选）", default: info.emblemUrl && !String(info.emblemUrl).startsWith("data:") ? String(info.emblemUrl) : "" },
    ]);
    if (!f) return;
    const name = String(f.name || "").trim();
    if (!name) throw new Error("班级名称不能为空");
    const patch = {
      name, grade: String(f.grade || "").trim(), currentTermId: String(f.currentTermId || "").trim(),
      advisor: String(f.advisor || "").trim(), slogan: String(f.slogan || "").trim(),
      description: String(f.description || "").trim(),
    };
    if (String(f.bannerUrl || "").trim()) patch.bannerUrl = String(f.bannerUrl).trim();
    else if (info.bannerUrl && !String(info.bannerUrl).startsWith("data:")) patch.bannerUrl = "";
    if (String(f.emblemUrl || "").trim()) patch.emblemUrl = String(f.emblemUrl).trim();
    else if (info.emblemUrl && !String(info.emblemUrl).startsWith("data:")) patch.emblemUrl = "";
    await writeClassInfo(patch);
    state.notice = "班级信息已更新";
    await reload();
  };
  const uploadClassImage = async (kind, file) => {
    if (!canManageClass()) { state.error = "当前身份没有编辑班级图片权限"; render(); return; }
    if (!file) return;
    state.uploading = true; state.error = ""; render();
    try {
      const dataUrl = kind === "banner" ? await resizeImageFile(file, 1200, 420, 0.8) : await resizeImageFile(file, 256, 256, 0.85);
      if (dataUrl.length > 900000) throw new Error("图片过大，压缩后仍超过限制，请换小一点的图片");
      await writeClassInfo(kind === "banner" ? { bannerUrl: dataUrl } : { emblemUrl: dataUrl });
      state.notice = kind === "banner" ? "班级 Banner 已更新" : "班徽已更新";
      await reload();
    } catch (e) { state.error = friendlyError(e); }
    finally { state.uploading = false; render(); }
  };
  const renderClassCard = () => {
    const info = state.data?.classInfo || {};
    const banner = info.bannerUrl || "";
    const emblem = info.emblemUrl || "";
    const manageable = canManageClass();
    const subParts = [
      info.grade ? `${info.grade}级` : "",
      info.currentTermId ? `学期 ${info.currentTermId}` : "",
      info.advisor ? `辅导员/班主任：${info.advisor}` : "",
    ].filter(Boolean);
    return h("section", { class: "ca-classcard" },
      banner
        ? h("div", { class: "ca-classbanner", style: `background-image:url("${String(banner).replace(/"/g, "%22")}")` })
        : h("div", { class: "ca-classbanner ca-classbanner-fallback" }),
      h("div", { class: "ca-classcard-body" },
        emblem
          ? h("img", { class: "ca-classemblem", src: emblem, alt: "班徽" })
          : h("div", { class: "ca-classemblem ca-emblem-fallback", text: String(info.name || "班").slice(0, 1) }),
        h("div", { class: "ca-classinfo" },
          h("div", { class: "ca-classname", text: String(info.name || "未命名班级") }),
          subParts.length ? h("div", { class: "ca-classsub", text: subParts.join(" · ") }) : null,
          info.slogan ? h("div", { class: "ca-classslogan", text: `「${info.slogan}」` }) : null,
          info.description ? h("div", { class: "ca-classdesc", text: info.description }) : null,
        ),
        h("div", { class: "ca-classactions" },
          manageable ? btn("编辑班级信息", () => void run(editClassProfile), { small: true }) : null,
          manageable ? h("label", { class: "ca-btn ca-small", style: "cursor:pointer" },
            state.uploading ? "上传中…" : "换 Banner",
            h("input", { type: "file", accept: "image/*", style: "display:none", disabled: state.uploading, onchange: (ev) => { const f = ev.target?.files?.[0]; if (f) void uploadClassImage("banner", f); ev.target.value = ""; } }),
          ) : null,
          manageable ? h("label", { class: "ca-btn ca-small", style: "cursor:pointer" },
            state.uploading ? "上传中…" : "换班徽",
            h("input", { type: "file", accept: "image/*", style: "display:none", disabled: state.uploading, onchange: (ev) => { const f = ev.target?.files?.[0]; if (f) void uploadClassImage("emblem", f); ev.target.value = ""; } }),
          ) : null,
        ),
      ),
    );
  };

  const idBox = () => {
    const acct = state.account;
    return h("div", { class: "ca-idbox" },
      h("span", { text: "我的云盘账号标识：" }),
      h("code", { text: acct?.email || "（尚未获取，需先在 OneTHU 配置云盘 Token）" }),
      acct?.email ? btn("复制", () => void copyText(acct.email), { small: true }) : null,
    );
  };

  const renderSetup = () => {
    const children = [
      h("h2", { text: "绑定班级工作区" }),
      h("p", { text: "选择班级的清华云盘资料库（建议使用群组共享资料库）。若还没有班级工作区，可由辅导员/班长一键创建群组 + 资料库 + 初始目录。" }),
      idBox(),
      h("div", { class: "ca-row" },
        btn("创建班级工作区", () => void run(initWorkspace), { primary: true }),
        btn("刷新资料库列表", () => void loadRepos(), { disabled: state.reposLoading }),
      ),
      h("p", { text: "加入已有班级：把上面的「云盘账号标识」发给班委，由班委在「成员与角色」中加入群组；加入后在下方选择对应资料库即可。" }),
    ];
    if (state.reposError) children.push(h("div", { class: "ca-banner ca-error", text: state.reposError }));
    if (state.reposLoading && !state.repos.length) children.push(h("div", { class: "ca-loading", text: "正在获取云盘资料库列表…" }));
    else if (!state.repos.length && !state.reposError) children.push(h("div", { class: "ca-empty", text: "当前云盘账号没有可见的资料库。请确认已配置云盘 Token 并加入班级群组。" }));
    else {
      const typeLabel = (r) => (r.repoType === "group" ? "群组" : r.repoType === "shared" ? "共享" : r.repoType === "mine" ? "个人" : r.repoType || "");
      const rows = state.repos.map((r) => {
        const parts = [typeLabel(r), r.ownerName || r.owner || "", r.permission ? `权限 ${r.permission}` : "", fmtSize(r.size)].filter(Boolean);
        return h("button", { class: "ca-repo", onclick: () => void chooseRepo(r) },
          h("div", {}, h("div", { class: "ca-repo-name", text: r.name || r.id }), h("div", { class: "ca-repo-sub", text: parts.join(" · ") || r.id })),
          h("span", { class: "ca-tag", text: "绑定 →" }),
        );
      });
      children.push(h("div", { class: "ca-repos" }, rows));
    }
    return h("div", { class: "ca-setup" }, children);
  };

  const section = (title, items, renderItem, opts = {}) => {
    return h("section", { class: "ca-section" },
      h("div", { class: "ca-section-head" },
        h("h2", {}, title, h("span", { class: "ca-count", text: String(items.length) })),
        opts.action || null,
      ),
      items.length ? h("div", { class: "ca-cards" }, items.map(renderItem)) : h("div", { class: "ca-empty", text: opts.empty || "暂无内容" }),
    );
  };

  const renderOverview = () => {
    const d = state.data;
    const now = Date.now();
    const upcoming = d.events.filter((ev) => {
      const ts = new Date(ev.start).getTime();
      return Number.isFinite(ts) && ts >= now - 24 * 3600 * 1000;
    }).slice(0, 6);
    const pinned = d.announcements.slice(0, 4);
    const openTasks = d.tasks.filter((t) => !/done|closed|completed/i.test(t.status)).slice(0, 6);
    const recentMemories = d.memories.slice(0, 4);
    return h("div", {},
      renderClassCard(),
      h("div", { class: "ca-stats" },
        [["公告", d.announcements.length], ["日程", d.events.length], ["任务", d.tasks.length], ["资料", d.resources.length], ["记忆", d.memories.length], ["活动", d.activities.length], ["会议", d.meetings.length], ["问卷", d.surveys.length]]
          .map(([label, num]) => h("div", { class: "ca-stat" }, h("div", { class: "ca-stat-num", text: String(num) }), h("div", { class: "ca-stat-label", text: label }))),
      ),
      section("近期日程", upcoming, (ev) => h("article", { class: "ca-card" },
        h("div", { class: "ca-card-head" },
          h("h3", { class: "ca-card-title", text: ev.title }),
          ev.category ? h("span", { class: "ca-tag", text: ev.category }) : null,
          ev.audience?.roles?.length ? h("span", { class: "ca-tag", text: `仅 ${ev.audience.roles.join("/")}` }) : null,
        ),
        h("div", { class: "ca-sub", text: [ev.allDay ? fmtDate(ev.start) : fmtDateTime(ev.start), ev.location].filter(Boolean).join(" · ") }),
      ), { empty: "暂无近期日程", action: can("calendar.manage") ? btn("新建日程", () => void run(() => editEvent(null)), { small: true, primary: true }) : null }),
      section("最新公告", pinned, (a) => h("article", { class: "ca-card" },
        h("div", { class: "ca-card-head" },
          h("h3", { class: "ca-card-title", text: a.title }),
          a.pinned ? h("span", { class: "ca-tag ca-pin", text: "置顶" }) : null,
          ...(a.tags || []).map((t) => h("span", { class: "ca-tag", text: `#${t}` })),
        ),
        h("div", { class: "ca-sub", text: [fmtDateTime(a.date), a.author].filter(Boolean).join(" · ") }),
        a.body ? h("div", { class: "ca-body", text: excerpt(a.body, 180) }) : null,
      ), { empty: "暂无公告", action: can("announcement.publish") ? btn("发布公告", () => void run(() => editAnnouncement(null)), { small: true, primary: true }) : null }),
      section("未完成任务", openTasks, (t) => h("article", { class: "ca-card" },
        h("div", { class: "ca-card-head" },
          h("h3", { class: "ca-card-title", text: t.title }),
          t.due ? h("span", { class: "ca-tag ca-due", text: `截止 ${fmtDate(t.due)}` }) : null,
        ),
        t.assignees?.length ? h("div", { class: "ca-sub", text: `负责人：${t.assignees.join("、")}` }) : null,
      ), { empty: "暂无未完成任务" }),
      section("最近记忆", recentMemories, (m) => h("article", { class: "ca-card" },
        h("div", { class: "ca-card-head" }, h("h3", { class: "ca-card-title", text: m.title }), ...(m.tags || []).map((t) => h("span", { class: "ca-tag", text: `#${t}` }))),
        h("div", { class: "ca-sub", text: [fmtDate(m.date), m.author].filter(Boolean).join(" · ") }),
        m.body ? h("div", { class: "ca-body", text: excerpt(m.body, 160) }) : null,
      ), { empty: "暂无共同记忆" }),
      h("div", { class: "ca-foot", text: `上次同步：${fmtDateTime(new Date(d.syncedAt).toISOString())}${state.loading ? "（正在刷新…）" : ""}` }),
    );
  };

  const renderAnnouncements = () => section("公告", state.data.announcements, (a) => h("article", { class: "ca-card" },
    h("div", { class: "ca-card-head" },
      h("h3", { class: "ca-card-title", text: a.title }),
      a.pinned ? h("span", { class: "ca-tag ca-pin", text: "置顶" }) : null,
      ...(a.tags || []).map((t) => h("span", { class: "ca-tag", text: `#${t}` })),
      h("div", { class: "ca-card-actions" },
        can("announcement.publish") ? btn("编辑", () => void run(() => editAnnouncement(a)), { small: true }) : null,
        can("announcement.publish") ? btn("删除", () => void run(() => removeAnnouncement(a)), { small: true, danger: true }) : null,
      ),
    ),
    h("div", { class: "ca-sub", text: [fmtDateTime(a.date), a.author].filter(Boolean).join(" · ") }),
    a.body ? h("div", { class: "ca-body", text: a.body }) : null,
  ), { empty: "暂无公告", action: can("announcement.publish") ? btn("发布公告", () => void run(() => editAnnouncement(null)), { primary: true }) : null });

  const ymdOfDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseDateYmd = (ymd) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(ymd || ""));
    return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date();
  };
  const addDaysDate = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const mondayOfDate = (d) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); return addDaysDate(x, -((x.getDay() + 6) % 7)); };
  const WEEKDAY_NAMES = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
  const collectScheduleItems = () => {
    const d = state.data;
    const items = [];
    for (const ev of d.events || []) {
      items.push({
        kind: "event", key: `event:${ev.id}`, title: ev.title, start: ev.start, end: ev.end, allDay: ev.allDay,
        location: ev.location, category: ev.category, audience: ev.audience, description: ev.description, raw: ev,
      });
    }
    for (const a of d.activities || []) {
      if (a.status === "cancelled") continue;
      if (!eventVisibleTo({ audience: a.audience }, d.me)) continue;
      items.push({
        kind: "activity", key: `activity:${a.id}`, title: a.title,
        start: a.start || (a.date ? `${a.date}T14:00:00+08:00` : ""),
        end: a.end || (a.date ? `${a.date}T16:00:00+08:00` : ""),
        allDay: a.allDay === true, location: a.location, category: a.typeLabel || a.category,
        audience: a.audience, description: a.summary || a.plan, raw: a,
      });
    }
    for (const m of d.meetings || []) {
      if (!can("meeting.manage")) continue;
      if (m.status === "cancelled") continue;
      items.push({
        kind: "meeting", key: `meeting:${m.id}`, title: m.title,
        start: m.start || (m.date ? `${m.date}T21:00:00+08:00` : ""),
        end: m.end || (m.date ? `${m.date}T22:00:00+08:00` : ""),
        allDay: false, location: m.location, category: "班委会",
        audience: { roles: ["classLeader", "committee", "counselor"] },
        description: [m.decisions, m.minutes].filter(Boolean).join("\n"), raw: m,
      });
    }
    return items.filter((it) => Number.isFinite(Date.parse(it.start || ""))).sort((a, b) => String(a.start).localeCompare(String(b.start)));
  };
  const scheduleItemTime = (it) => {
    if (it.allDay) return "全天";
    const d = new Date(it.start);
    return Number.isNaN(d.getTime()) ? "" : `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };
  const openScheduleItem = (it) => {
    if (it.kind === "activity") openActivityDetail(it.raw);
    else if (it.kind === "meeting") setTab("meetings");
    else if (it.kind === "event") {
      if (can("calendar.manage")) void run(() => editEvent(it.raw));
      else { state.notice = "当前身份只读该日程"; render(); }
    }
  };
  const scheduleItemEl = (it, compact) => h("button", {
    class: `ca-cal-item is-${it.kind}`, title: `${it.title}${it.location ? " @" + it.location : ""}`,
    onclick: (ev) => { ev?.stopPropagation?.(); openScheduleItem(it); },
  },
    compact ? null : h("span", { class: "ca-cal-item-time", text: `${scheduleItemTime(it)}${it.location ? ` · ${it.location}` : ""}` }),
    h("span", { text: compact ? `${scheduleItemTime(it)} ${it.title}` : it.title }),
  );
  const groupItemsByDay = (items) => {
    const map = new Map();
    for (const it of items) {
      const start = new Date(it.start);
      const end = it.end ? new Date(it.end) : start;
      let cur = new Date(start.getFullYear(), start.getMonth(), start.getDate());
      const last = new Date((Number.isFinite(end.getTime()) ? end : start).getFullYear(), (Number.isFinite(end.getTime()) ? end : start).getMonth(), (Number.isFinite(end.getTime()) ? end : start).getDate());
      let guard = 0;
      while (cur <= last && guard++ < 31) {
        const ymd = ymdOfDate(cur);
        if (!map.has(ymd)) map.set(ymd, []);
        map.get(ymd).push(it);
        cur = addDaysDate(cur, 1);
      }
    }
    for (const arr of map.values()) arr.sort((a, b) => String(a.start).localeCompare(String(b.start)));
    return map;
  };
  const minutesToHm = (m) => `${pad(Math.floor(m / 60))}:${pad(Math.round(m % 60))}`;
  const renderWeekTimeline = (items, weekDays, todayStr) => {
    const AXIS_START = 8 * 60;
    const AXIS_END = 24 * 60;
    const AXIS_TOTAL = AXIS_END - AXIS_START;
    const yPct = (min) => ((min - AXIS_START) / AXIS_TOTAL) * 100;
    const byDay = groupItemsByDay(items);
    const hasAllDay = items.some((it) => it.allDay);
    const allDayRow = hasAllDay ? h("div", { class: "ca-tl-allday" },
      h("div", { class: "ca-tl-allday-label", text: "全天" }),
      h("div", { class: "ca-tl-allday-cols" }, weekDays.map((day) => {
        const ymd = ymdOfDate(day);
        const chips = (byDay.get(ymd) || []).filter((it) => it.allDay);
        return h("div", { class: "ca-tl-allday-cell" }, chips.map((it) => h("button", {
          class: `ca-tl-allday-chip is-${it.kind}`,
          title: it.title,
          onclick: (ev) => { ev?.stopPropagation?.(); openScheduleItem(it); },
          text: it.kind === "meeting" ? `【班委会】${it.title}` : it.title,
        })));
      })),
    ) : null;
    const timedBlocks = [];
    weekDays.forEach((day, dayIdx) => {
      const dayStart = new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime();
      const dayEnd = dayStart + 86400000;
      const segs = [];
      for (const it of items) {
        if (it.allDay) continue;
        const s = new Date(it.start).getTime();
        if (!Number.isFinite(s)) continue;
        const eRaw = it.end ? new Date(it.end).getTime() : NaN;
        const e = Number.isFinite(eRaw) && eRaw > s ? eRaw : s + 45 * 60000;
        if (e <= dayStart || s >= dayEnd) continue;
        const cs = Math.max(s, dayStart), ce = Math.min(e, dayEnd);
        let begin = (cs - dayStart) / 60000;
        let end = (ce - dayStart) / 60000;
        if (end <= begin) end = begin + 30;
        if (end <= AXIS_START || begin >= AXIS_END) continue;
        const b = Math.max(begin, AXIS_START);
        const en = Math.min(end, AXIS_END);
        segs.push({ it, begin: b, end: en, lane: 0, lanes: 1 });
      }
      segs.sort((a, b) => a.begin - b.begin || b.end - a.end);
      const laneEnds = [];
      for (const seg of segs) {
        let lane = laneEnds.findIndex((t) => t <= seg.begin);
        if (lane < 0) { lane = laneEnds.length; laneEnds.push(0); }
        laneEnds[lane] = seg.end;
        seg.lane = lane;
      }
      const lanes = Math.max(1, laneEnds.length);
      for (const seg of segs) timedBlocks.push({ ...seg, dayIdx, lanes });
    });
    const dayHead = h("div", { class: "ca-tl-dayhead" },
      h("div", { class: "ca-tl-gutter-head" }),
      h("div", { class: "ca-tl-day-strip" }, weekDays.map((day, i) => {
        const ymd = ymdOfDate(day);
        return h("div", { class: `ca-tl-day-cell${ymd === todayStr ? " is-today" : ""}` },
          h("span", { text: WEEKDAY_NAMES[i] }),
          h("small", { text: `${day.getMonth() + 1}/${day.getDate()}` }),
        );
      })),
    );
    const hours = [];
    for (let m = AXIS_START; m <= AXIS_END; m += 120) hours.push(m);
    const halfHours = [];
    for (let m = AXIS_START; m <= AXIS_END; m += 30) halfHours.push(m);
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const todayIdx = weekDays.findIndex((d) => ymdOfDate(d) === ymdOfDate(now));
    const cols = weekDays.map((day, i) => {
      const ymd = ymdOfDate(day);
      return h("div", { class: `ca-tl-col${ymd === todayStr ? " is-today" : ""}`, style: `left:${(i * 100) / 7}%;width:${100 / 7}%` });
    });
    const lines = halfHours.map((m) => h("div", { class: `ca-tl-line${m % 60 === 0 ? " is-hour" : ""}`, style: `top:${yPct(m)}%` }));
    const nowLine = todayIdx >= 0 && nowMin >= AXIS_START && nowMin <= AXIS_END
      ? h("div", { class: "ca-tl-now", style: `left:${(todayIdx * 100) / 7}%;width:${100 / 7}%;top:${yPct(nowMin)}%` }, h("span", { class: "ca-tl-now-dot" }))
      : null;
    const blocks = timedBlocks.map((seg) => {
      const dayW = 100 / 7;
      const left = seg.dayIdx * dayW + seg.lane * (dayW / seg.lanes);
      const width = dayW / seg.lanes;
      const correct = Math.min(yPct(seg.end), 100);
      const topPct = Math.min(yPct(seg.begin), 100);
      const heightPct = Math.max(correct - topPct, 1.4);
      const compact = heightPct < 4.2;
      return h("div", {
        class: `ca-tl-block is-${seg.it.kind}${compact ? " is-compact" : ""}`,
        title: `${seg.it.title}（${minutesToHm(seg.begin)}–${minutesToHm(seg.end)}）${seg.it.location ? " @" + seg.it.location : ""}`,
        style: `left:calc(${left}% + 2px);width:calc(${width}% - 4px);top:calc(${topPct}% + 1px);height:calc(${Math.max(heightPct - 0.3, 1.2)}% - 2px)`,
        onclick: (ev) => { ev?.stopPropagation?.(); openScheduleItem(seg.it); },
      },
        h("div", { class: "ca-tl-block-title", text: seg.it.title }),
        compact ? null : h("div", { class: "ca-tl-block-sub", text: `${minutesToHm(seg.begin)}–${minutesToHm(seg.end)}` }),
      );
    });
    return h("div", { class: "ca-tl" },
      allDayRow,
      h("div", { class: "ca-tl-scroll" },
        h("div", { class: "ca-tl-inner" },
          dayHead,
          h("div", { class: "ca-tl-main" },
            h("div", { class: "ca-tl-gutter" }, hours.map((m) => h("div", { class: "ca-tl-gutter-label", style: `top:calc(${yPct(m)}% - 7px)`, text: minutesToHm(m) }))),
            h("div", { class: "ca-tl-canvas" }, ...cols, ...lines, nowLine, ...blocks,
              items.length === 0 ? h("div", { class: "ca-tl-empty", text: "本周暂无班级日程，点击「新建独立日程」或新建活动" }) : null,
            ),
          ),
        ),
      ),
    );
  };

  const renderCalendar = () => {
    if (!state.calendarView) state.calendarView = "week";
    if (!state.calendarAnchor) state.calendarAnchor = todayYmd();
    const items = collectScheduleItems();
    const byDay = groupItemsByDay(items);
    const todayStr = todayYmd();
    const terms = state.data?.terms || [];
    const currentTermId = state.data?.classInfo?.currentTermId || "";
    if (state.calendarTermIdx >= terms.length) state.calendarTermIdx = Math.max(0, terms.findIndex((t) => t.termId === currentTermId));
    const activeTerm = terms[state.calendarTermIdx] || null;
    const setView = (v) => { state.calendarView = v; render(); };
    const shiftPeriod = (dir) => {
      if (state.calendarView === "week") {
        state.calendarAnchor = ymdOfDate(addDaysDate(parseDateYmd(state.calendarAnchor), 7 * dir));
      } else if (terms.length > 1) {
        state.calendarTermIdx = Math.max(0, Math.min(terms.length - 1, state.calendarTermIdx + dir));
      }
      render();
    };
    const goToday = () => { state.calendarAnchor = todayYmd(); const idx = terms.findIndex((t) => t.termId === currentTermId); if (idx >= 0) state.calendarTermIdx = idx; render(); };
    let rangeLabel = "";
    let gridEl;
    if (state.calendarView === "week") {
      const anchorDate = parseDateYmd(state.calendarAnchor);
      const weekStart = mondayOfDate(anchorDate);
      const weekDays = Array.from({ length: 7 }, (_, i) => addDaysDate(weekStart, i));
      rangeLabel = `${ymdOfDate(weekStart)} ~ ${ymdOfDate(addDaysDate(weekStart, 6))}`;
      gridEl = renderWeekTimeline(items, weekDays, todayStr);
    } else {
      const term = activeTerm;
      let startDate, totalWeeks;
      if (term && term.firstWeekMonday && /^\d{4}-\d{2}-\d{2}$/.test(term.firstWeekMonday)) {
        startDate = parseDateYmd(term.firstWeekMonday);
        totalWeeks = Math.max(1, Math.min(30, Number(term.totalWeeks) || 16));
      } else {
        startDate = mondayOfDate(parseDateYmd(todayStr));
        totalWeeks = 16;
      }
      const holidays = new Set(term?.holidays || []);
      const examWeeks = new Set(term?.examWeeks || []);
      rangeLabel = term ? `${term.name || term.termId}（${term.firstWeekMonday || ymdOfDate(startDate)} 起 ${totalWeeks} 周）` : `本学期（${ymdOfDate(startDate)} 起 ${totalWeeks} 周）`;
      const cells = [
        h("div", { class: "ca-cal-shead", text: "" }),
        ...WEEKDAY_NAMES.map((w) => h("div", { class: "ca-cal-shead", text: w })),
      ];
      for (let w = 0; w < totalWeeks; w++) {
        cells.push(h("div", { class: "ca-cal-weeklabel" }, `第${w + 1}周`, examWeeks.has(w + 1) ? h("span", { class: "ca-tag", text: "考" }) : null));
        for (let dIdx = 0; dIdx < 7; dIdx++) {
          const day = addDaysDate(startDate, w * 7 + dIdx);
          const ymd = ymdOfDate(day);
          const dayItems = byDay.get(ymd) || [];
          const isToday = ymd === todayStr;
          const isHol = holidays.has(ymd);
          const shown = dayItems.slice(0, 4);
          cells.push(h("div", { class: `ca-cal-cell${isToday ? " is-today" : ""}${isHol ? " is-holiday" : ""}` },
            h("div", { class: "ca-cal-cellnum" }, String(day.getDate()), isHol ? h("span", { class: "ca-tag", text: "休" }) : null),
            ...shown.map((it) => scheduleItemEl(it, true)),
            dayItems.length > shown.length ? h("span", { class: "ca-cal-more", text: `+${dayItems.length - shown.length} 更多` }) : null,
          ));
        }
      }
      gridEl = h("div", { class: "ca-cal-scroll" }, h("div", { class: "ca-cal-semester" }, cells));
    }
    const termSelect = terms.length > 1 ? h("select", {
      class: "ca-cal-termselect",
      onchange: (ev) => { state.calendarTermIdx = Number(ev.target.value) || 0; render(); },
    }, terms.map((t, i) => h("option", { value: String(i), selected: i === state.calendarTermIdx }, t.name || t.termId))) : null;
    return h("div", {},
      h("div", { class: "ca-cal-toolbar" },
        h("div", { class: "ca-cal-views" },
          h("button", { class: state.calendarView === "week" ? "is-active" : "", onclick: () => setView("week"), text: "周视图" }),
          h("button", { class: state.calendarView === "semester" ? "is-active" : "", onclick: () => setView("semester"), text: "学期视图" }),
        ),
        btn("‹ 上一" + (state.calendarView === "week" ? "周" : "学期"), () => shiftPeriod(-1), { small: true }),
        btn("今天 / 当前学期", goToday, { small: true }),
        btn("下一" + (state.calendarView === "week" ? "周" : "学期") + " ›", () => shiftPeriod(1), { small: true }),
        h("span", { class: "ca-cal-range", text: rangeLabel }),
        termSelect,
        can("calendar.manage") ? btn("新建独立日程", () => void run(() => editEvent(null)), { small: true, primary: true }) : null,
      ),
      h("div", { class: "ca-banner", text: "活动、班委会会自动识别为班级日程（按角色可见），并同步到 OneTHU 日程页的「班级日程」来源。点击日程可查看详情。" }),
      can("calendar.manage") ? null : h("div", { class: "ca-banner", text: "当前身份只读：你的角色没有 calendar.manage 权限。" }),
      gridEl,
      renderTasks(),
    );
  };
  const monthDay = (d) => `${d.getMonth() + 1}/${d.getDate()}`;

  const renderTasks = () => section("任务", state.data.tasks, (t) => {
    const done = /done|closed|completed/i.test(t.status);
    return h("article", { class: `ca-card${done ? " ca-muted" : ""}` },
      h("div", { class: "ca-card-head" },
        h("h3", { class: "ca-card-title", text: t.title }),
        h("span", { class: "ca-tag", text: done ? "已完成" : t.status === "open" ? "进行中" : t.status }),
        t.due ? h("span", { class: "ca-tag ca-due", text: `截止 ${fmtDate(t.due)}` }) : null,
        h("div", { class: "ca-card-actions" },
          can("task.manage") ? btn("编辑", () => void run(() => editTask(t)), { small: true }) : null,
          can("task.manage") ? btn("删除", () => void run(() => removeTask(t)), { small: true, danger: true }) : null,
        ),
      ),
      t.assignees?.length ? h("div", { class: "ca-sub", text: `负责人：${t.assignees.join("、")}` }) : null,
      t.description ? h("div", { class: "ca-body", text: excerpt(t.description, 200) }) : null,
    );
  }, { empty: "暂无班务任务", action: can("task.manage") ? btn("新建任务", () => void run(() => editTask(null)), { primary: true }) : null });

  const renderResourceIndex = () => {
    const d = state.data;
    return h("div", {},
      h("div", { class: "ca-row" },
        btn("← 文件管理", () => { state.resourcesMode = "files"; render(); }, { small: true }),
        h("span", { class: "ca-sub", text: "资料索引：给资料添加课程/类型/标签说明" }),
      ),
      section("资料索引", d.resources, (r) => h("article", { class: "ca-card" },
        h("div", { class: "ca-card-head" },
          h("h3", { class: "ca-card-title", text: r.title }),
          r.course ? h("span", { class: "ca-tag", text: r.course }) : null,
          r.kind ? h("span", { class: "ca-tag", text: r.kind }) : null,
          ...(r.tags || []).map((t) => h("span", { class: "ca-tag", text: `#${t}` })),
          h("div", { class: "ca-card-actions" },
            can("resource.manage") ? btn("编辑", () => void run(() => editResource(r)), { small: true }) : null,
            can("resource.manage") ? btn("删除", () => void run(() => removeResource(r)), { small: true, danger: true }) : null,
          ),
        ),
        r.description ? h("div", { class: "ca-body", text: excerpt(r.description, 160) }) : null,
        r.path ? h("div", { class: "ca-sub", text: `位置：${r.library}:${r.path}` }) : null,
      ), { empty: "暂无资料索引", action: can("resource.manage") ? btn("新增资料索引", () => void run(() => editResource(null)), { primary: true }) : null }),
    );
  };

  const fileIconOf = (entry) => {
    if (entry.kind === "dir") return "📁";
    const name = String(entry.name || "");
    if (isImageName(name)) return "🖼";
    if (/\.(pdf)$/i.test(name)) return "📕";
    if (/\.(docx?|odt|rtf)$/i.test(name)) return "📘";
    if (/\.(xlsx?|csv|ods)$/i.test(name)) return "📗";
    if (/\.(pptx?|key)$/i.test(name)) return "📙";
    if (/\.(zip|rar|7z|tar|gz)$/i.test(name)) return "🗜";
    if (/\.(mp4|mkv|mov|avi|webm)$/i.test(name)) return "🎬";
    if (/\.(mp3|wav|flac|m4a|ogg)$/i.test(name)) return "🎵";
    if (/\.(md|txt|json|ya?ml)$/i.test(name)) return "📝";
    return "📄";
  };

  const renderAlbumGallery = (activity, files) => {
    const images = files.filter((e) => e.kind === "file" && isImageName(e.name));
    const others = files.filter((e) => !(e.kind === "file" && isImageName(e.name)));
    const photoMap = new Map((state.albumPhotos || []).map((p) => [p.name, p]));
    if (!images.length && !others.length) return h("div", { class: "ca-empty", text: "相册还没有照片，可点击「上传照片」添加。" });
    return h("div", {},
      images.length ? h("div", { class: "ca-album-grid" }, images.map((e) => {
        const p = photoMap.get(e.name);
        return h("button", {
          type: "button", class: "ca-album-tile", title: e.name,
          onclick: () => { state.albumPreview = { activityId: activity.id, name: e.name }; render(); },
        },
          p ? h("img", { class: "ca-album-thumb", src: p.dataUrl, alt: e.name, loading: "lazy" }) : h("div", { class: "ca-album-ph", text: "加载中…" }),
          h("span", { class: "ca-album-caption", text: e.name }),
        );
      })) : null,
      images.length && state.albumPhotosOpen && !state.albumPhotos.length && !state.albumLoading ? h("div", { class: "ca-sub", text: "图片读取失败或格式不支持，可下载原文件查看" }) : null,
      others.length ? h("div", { class: "ca-album-files" }, others.map((e) => h("div", { class: "ca-file-row", key: e.name },
        h("span", { class: "ca-file-btn", text: `📄 ${e.name}${e.size ? `（${fmtSize(e.size)}）` : ""}` }),
        btn("下载", () => void downloadAlbumFile(activity, e), { small: true }),
      ))) : null,
    );
  };
  const renderAlbumPreviewOverlay = () => {
    const pv = state.albumPreview;
    if (!pv) return null;
    const photos = state.albumPhotos || [];
    const idx = photos.findIndex((p) => p.name === pv.name);
    if (idx < 0) return null;
    const p = photos[idx];
    const close = () => { state.albumPreview = null; render(); };
    const go = (delta) => {
      if (photos.length < 2) return;
      const ni = (idx + delta + photos.length) % photos.length;
      state.albumPreview = { ...pv, name: photos[ni].name };
      render();
    };
    const activity = (state.data?.activities || []).find((a) => a.id === pv.activityId) || (state.data?.albums || []).find((a) => a.id === pv.activityId);
    return h("div", { class: "ca-preview-backdrop", onclick: (ev) => { if (ev.target === ev.currentTarget) close(); } },
      h("div", { class: "ca-preview-modal" },
        h("div", { class: "ca-preview-head" },
          h("strong", { text: p.name, title: p.name }),
          h("span", { class: "ca-preview-count", text: `${idx + 1} / ${photos.length}` }),
          h("div", { class: "ca-preview-actions" },
            activity ? btn("下载原图", () => void downloadAlbumFile(activity, { name: p.name }), { small: true }) : null,
            btn("关闭", close, { small: true }),
          ),
        ),
        h("div", { class: "ca-preview-stage" },
          photos.length > 1 ? h("button", { type: "button", class: "ca-preview-nav prev", title: "上一张", onclick: () => go(-1), text: "‹" }) : null,
          h("img", { class: "ca-preview-img", src: p.dataUrl, alt: p.name }),
          photos.length > 1 ? h("button", { type: "button", class: "ca-preview-nav next", title: "下一张", onclick: () => go(1), text: "›" }) : null,
        ),
      ),
    );
  };
  const renderResourcePreviewOverlay = () => {
    const pv = state.preview;
    if (!pv) return null;
    const close = () => { state.preview = null; render(); };
    const isImg = pv.mode === "image";
    return h("div", { class: "ca-preview-backdrop", onclick: (ev) => { if (ev.target === ev.currentTarget) close(); } },
      h("div", { class: `ca-preview-modal${isImg ? "" : " is-text"}` },
        h("div", { class: "ca-preview-head" },
          h("strong", { text: pv.name || "预览", title: pv.name || "" }),
          h("div", { class: "ca-preview-actions" }, btn("关闭", close, { small: true })),
        ),
        isImg
          ? h("div", { class: "ca-preview-stage" },
              pv.dataUrl ? h("img", { class: "ca-preview-img", src: pv.dataUrl, alt: pv.name }) : h("div", { class: "ca-loading", text: "图片读取中…" })
            )
          : h("pre", { class: "ca-preview-text", text: pv.content || "" }),
      ),
    );
  };
  const renderResources = () => {
    if (state.resourcesMode === "index") return renderResourceIndex();
    const path = state.materialsPath || "/";
    const parentPath = path === "/" ? null : normalizeRoot(path.split("/").slice(0, -1).join("/") || "/");
    const segments = path === "/" ? [] : path.split("/").filter(Boolean);
    const entries = [...state.materialsEntries].sort((a, b) => {
      const da = a.kind === "dir" ? 0 : 1, db = b.kind === "dir" ? 0 : 1;
      return da - db || String(a.name).localeCompare(String(b.name), "zh-CN");
    });
    const rootDirs = (state.materialsRootEntries || []).filter((e) => e.kind === "dir");
    const side = h("aside", { class: "ca-exp-side" },
      h("div", { class: "ca-exp-side-title", text: "位置" }),
      h("button", { class: `ca-exp-place${path === "/" ? " is-active" : ""}`, onclick: () => void openMaterials("/") }, "🏠 materials"),
      ...rootDirs.map((d) => h("button", {
        class: `ca-exp-place${path === `/${d.name}` ? " is-active" : ""}`,
        title: d.name,
        onclick: () => void openMaterials(normalizeRoot(`/${d.name}`)),
      }, `📁 ${d.name}`)),
    );
    const crumbs = h("div", { class: "ca-exp-crumbs" },
      h("button", { class: "ca-exp-crumb", onclick: () => void openMaterials("/"), text: "materials" }),
      ...segments.map((seg, i) => {
        const segPath = "/" + segments.slice(0, i + 1).join("/");
        return h("span", { class: "ca-exp-crumb-wrap" },
          h("span", { class: "ca-exp-crumb-sep", text: "›" }),
          h("button", { class: "ca-exp-crumb", onclick: () => void openMaterials(segPath), text: seg }),
        );
      }),
    );
    const toolbar = h("div", { class: "ca-cal-toolbar" },
      btn("← 返回", () => { if (parentPath != null) void openMaterials(parentPath); }, { small: true, disabled: parentPath == null }),
      btn("↑ 上一级", () => { if (parentPath != null) void openMaterials(parentPath); }, { small: true, disabled: parentPath == null }),
      btn("刷新", () => void openMaterials(path), { small: true }),
      can("resource.manage") ? h("label", { class: "ca-btn ca-small ca-primary", style: "cursor:pointer" },
        state.uploading ? "上传中…" : "上传文件",
        h("input", {
          type: "file", multiple: true, style: "display:none", disabled: state.uploading,
          onchange: (ev) => { const fs = ev.target?.files; if (fs && fs.length) void uploadMaterials(fs); ev.target.value = ""; },
        }),
      ) : null,
      can("resource.manage") ? btn("新建文件夹", () => void run(createMaterialFolder), { small: true }) : null,
      h("span", { style: "flex:1" }),
      btn("资料索引", () => { state.resourcesMode = "index"; render(); }, { small: true }),
    );
    const headerRow = h("div", { class: "ca-exp-row ca-exp-header" },
      h("span", { class: "ca-exp-col-name", text: "名称" }),
      h("span", { class: "ca-exp-col-size", text: "大小" }),
      h("span", { class: "ca-exp-col-time", text: "修改时间" }),
      h("span", { class: "ca-exp-col-type", text: "类型" }),
      h("span", { class: "ca-exp-col-ops", text: "操作" }),
    );
    const rows = entries.map((e) => {
      const mtime = e.mtime ? fmtDateTime(new Date(e.mtime * 1000).toISOString()) : "—";
      const typeText = e.kind === "dir" ? "文件夹" : ((String(e.name).split(".").pop() || "文件").toUpperCase().slice(0, 6) || "文件");
      return h("div", {
        class: "ca-exp-row",
        onclick: () => {
          if (e.kind === "dir") void openMaterials(normalizeRoot(`${path}/${e.name}`));
          else void previewMaterial(e);
        },
      },
        h("span", { class: "ca-exp-col-name" }, h("span", { class: "ca-exp-icon", text: fileIconOf(e) }), h("span", { class: "ca-exp-name-text", text: e.name, title: e.name })),
        h("span", { class: "ca-exp-col-size", text: e.kind === "dir" ? "—" : (fmtSize(e.size) || "0 B") }),
        h("span", { class: "ca-exp-col-time", text: mtime }),
        h("span", { class: "ca-exp-col-type", text: typeText }),
        h("span", { class: "ca-exp-col-ops" },
          e.kind === "file" ? btn("下载", () => void downloadMaterial(e), { small: true }) : null,
          can("resource.manage") ? btn("删除", () => void run(() => deleteMaterialEntry(e)), { small: true, danger: true }) : null,
        ),
      );
    });
    return h("div", { class: "ca-explorer" },
      side,
      h("div", { class: "ca-exp-main" },
        toolbar,
        crumbs,
        state.materialsError ? h("div", { class: "ca-banner ca-warn", text: state.materialsError }) : null,
        h("div", { class: "ca-exp-body" },
          h("div", { class: "ca-exp-list" },
            headerRow,
            state.materialsLoading ? h("div", { class: "ca-loading", text: "读取目录中…" }) : null,
            !state.materialsLoading && rows.length === 0 ? h("div", { class: "ca-empty", text: "此文件夹为空，可点击「上传文件」或「新建文件夹」" }) : null,
            ...rows,
          ),
        ),
      ),
    );
  };

  const renderMemory = () => section("共同记忆", state.data.memories, (m) => h("article", { class: "ca-card" },
    h("div", { class: "ca-card-head" },
      h("h3", { class: "ca-card-title", text: m.title }),
      ...(m.tags || []).map((t) => h("span", { class: "ca-tag", text: `#${t}` })),
      h("div", { class: "ca-card-actions" },
        can("memory.publish") ? btn("编辑", () => void run(() => editMemory(m)), { small: true }) : null,
        can("memory.publish") ? btn("删除", () => void run(() => removeMemory(m)), { small: true, danger: true }) : null,
      ),
    ),
    h("div", { class: "ca-sub", text: [fmtDate(m.date), m.author].filter(Boolean).join(" · ") }),
    m.body ? h("div", { class: "ca-body", text: m.body }) : null,
  ), { empty: "暂无共同记忆", action: can("memory.publish") ? btn("发布记忆", () => void run(() => editMemory(null)), { primary: true }) : null });

  const activityInlineBase = (a) => {
    const date = a.date || (a.start ? String(a.start).slice(0, 10) : todayYmd());
    const allDay = a.allDay === true;
    const start = allDay ? "00:00" : (a.start && String(a.start).includes("T") ? String(a.start).slice(11, 16) : "14:00");
    const end = allDay ? "23:59" : (a.end && String(a.end).includes("T") ? String(a.end).slice(11, 16) : "16:00");
    return {
      typeId: a.typeId, title: a.title, date, start, end, allDay,
      location: a.location || "", organizer: a.organizer || "", status: a.status || "planned",
      audienceRoles: (a.audience?.roles || []).join(","),
      participants: a.participants || "", plan: a.plan || "", budget: a.budget || "",
      signupUrl: a.signupUrl || "", summary: a.summary || "",
      memoryIds: a.memoryIds || [], resourceIds: a.resourceIds || [],
    };
  };
  const startActivityInlineEdit = (a, key) => {
    const base = activityInlineBase(a);
    let draft;
    if (key === "title") draft = { title: base.title || "" };
    else if (key === "typeId") draft = { typeId: base.typeId || (state.data?.activityTemplates?.[0]?.id || "other") };
    else if (key === "time") draft = { date: base.date, start: base.start, end: base.end, allDay: base.allDay };
    else if (key === "location") draft = { location: base.location };
    else if (key === "organizer") draft = { organizer: base.organizer };
    else if (key === "status") draft = { status: base.status };
    else if (key === "audienceRoles") draft = { audienceRoles: [...(a.audience?.roles || [])] };
    else return;
    state.inlineActivityEdit = { id: a.id, key, draft };
    render();
  };
  const saveActivityInlineEdit = async (a) => {
    const ed = state.inlineActivityEdit;
    if (!ed || ed.id !== a.id) return;
    const base = activityInlineBase(a);
    const d = ed.draft || {};
    const patch = {};
    if (ed.key === "title") {
      const title = String(d.title || "").trim();
      if (!title) throw new Error("活动名称不能为空");
      patch.title = title;
    } else if (ed.key === "typeId") {
      const tpl = findActivityTemplate(String(d.typeId || base.typeId));
      patch.typeId = tpl.id; patch.typeLabel = tpl.label; patch.category = tpl.category || "活动";
    } else if (ed.key === "time") {
      const date = String(d.date || base.date || todayYmd());
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("日期格式不正确");
      patch.date = date; patch.start = String(d.start || base.start || "14:00"); patch.end = String(d.end || base.end || "16:00"); patch.allDay = Boolean(d.allDay);
    } else if (ed.key === "location") patch.location = String(d.location || "").trim();
    else if (ed.key === "organizer") patch.organizer = String(d.organizer || "").trim();
    else if (ed.key === "status") patch.status = String(d.status || "planned");
    else if (ed.key === "audienceRoles") patch.audienceRoles = (d.audienceRoles || []).join(",");
    else return;
    const saved = await persistActivity(a, { ...base, ...patch });
    if (!saved) return;
    state.inlineActivityEdit = null;
    state.notice = "基本信息已更新，OneTHU 日程会自动同步显示";
    await reload();
  };

  const renderActivityDetail = (a) => {
    const ev = state.data.events.find((x) => x.id === a.eventId);
    const linkedTasks = state.data.tasks.filter((t) => t.activityId === a.id);
    const mems = (a.memoryIds || []).map((id) => state.data.memories.find((m) => m.id === id)).filter(Boolean);
    const res = (a.resourceIds || []).map((id) => state.data.resources.find((r) => r.id === id)).filter(Boolean);
    const statusLabel = a.status === "held" ? "已举办" : a.status === "signup" ? "报名中" : a.status === "cancelled" ? "已取消" : "筹备中";
    const detailCard = (label, value, placeholder, action) => h("article", { class: "ca-card" },
      h("div", { class: "ca-card-head" },
        h("h3", { class: "ca-card-title", text: label }),
        h("div", { class: "ca-card-actions" }, action || null),
      ),
      value ? h("div", { class: "ca-body", text: value }) : h("div", { class: "ca-sub", text: placeholder }),
    );
    const isAlbumOpen = state.albumOpen === a.id;
    const albumFiles = isAlbumOpen ? state.albumEntries : [];
    return h("div", {},
      h("div", { class: "ca-row" },
        btn("← 返回活动列表", () => { state.activityDetailId = null; if (state.albumOpen === a.id) { state.albumOpen = null; state.albumEntries = []; state.albumPhotos = []; state.albumPhotosOpen = false; state.albumPreview = null; } render(); }, { small: true }),
      ),
      h("article", { class: "ca-card" },
        h("div", { class: "ca-card-head" },
          h("h3", { class: "ca-card-title", text: a.title }),
          a.typeLabel ? h("span", { class: "ca-tag ca-pin", text: a.typeLabel }) : null,
          a.category && a.category !== a.typeLabel ? h("span", { class: "ca-tag", text: a.category }) : null,
          h("span", { class: "ca-tag", text: statusLabel }),
          h("div", { class: "ca-card-actions" },
            can("activity.manage") ? btn("删除", () => void run(() => removeActivity(a)), { small: true, danger: true }) : null,
          ),
        ),
        h("div", { class: "ca-sub", text: [fmtDate(a.date), a.allDay ? "全天" : `${a.start?.slice(11, 16) || ""}–${a.end?.slice(11, 16) || ""}`, a.location, a.organizer ? `负责人：${a.organizer}` : ""].filter(Boolean).join(" · ") }),
        can("activity.manage") ? h("div", { class: "ca-row" },
          a.status !== "signup" ? btn("标记报名中", () => void run(() => setActivityStatus(a, "signup")), { small: true }) : null,
          a.status !== "held" ? btn("标记已举办", () => void run(() => setActivityStatus(a, "held")), { small: true, primary: true }) : null,
          a.status !== "planned" ? btn("改回筹备中", () => void run(() => setActivityStatus(a, "planned")), { small: true }) : null,
          a.status !== "cancelled" ? btn("取消活动", () => void run(() => setActivityStatus(a, "cancelled")), { small: true, danger: true }) : null,
        ) : null,
      ),
      (() => {
        const canEdit = can("activity.manage");
        const ed = state.inlineActivityEdit && state.inlineActivityEdit.id === a.id ? state.inlineActivityEdit : null;
        const roleDefs = state.data?.roles || DEFAULT_ROLES;
        const roleLabels = (a.audience?.roles || []).map((r) => roleDefs[r]?.label || r);
        const templates = state.data?.activityTemplates?.length ? state.data.activityTemplates : DEFAULT_ACTIVITY_TEMPLATES;
        const timeText = a.start ? (a.allDay ? fmtDate(a.start) : `${fmtDateTime(a.start)} – ${fmtDateTime(a.end)}`) : (a.date ? fmtDate(a.date) : "—");
        const basicItems = [
          { key: "title", label: "活动名称", value: a.title || "—" },
          { key: "typeId", label: "活动类型", value: a.typeLabel || a.category || "—" },
          { key: "time", label: "活动时间", value: timeText },
          { key: "location", label: "地点", value: a.location || "—" },
          { key: "organizer", label: "负责人", value: a.organizer || "—" },
          { key: "status", label: "当前阶段", value: statusLabel },
          { key: "audienceRoles", label: "日程受众", value: roleLabels.length ? roleLabels.join("、") : "全班" },
          { key: "albumFolder", label: "相册目录", value: albumFolderOf(a), readonly: true },
          { key: "schedule", label: "日程识别", value: "自动同步到 OneTHU 日程", readonly: true },
        ];
        const updateDraft = (patch) => { if (state.inlineActivityEdit) state.inlineActivityEdit.draft = { ...state.inlineActivityEdit.draft, ...patch }; };
        const renderInlineEditor = (key) => {
          const d = ed?.draft || {};
          const ops = h("div", { class: "ca-inline-ops" },
            btn("保存", () => void run(() => saveActivityInlineEdit(a)), { small: true, primary: true }),
            btn("取消", () => { state.inlineActivityEdit = null; render(); }, { small: true }),
          );
          if (key === "title") return h("div", { class: "ca-inline-edit" },
            h("input", { class: "ca-inp", autofocus: "autofocus", value: d.title || "", oninput: (ev) => updateDraft({ title: ev.target.value }), onkeydown: (ev) => { if (ev.key === "Enter") void run(() => saveActivityInlineEdit(a)); if (ev.key === "Escape") { state.inlineActivityEdit = null; render(); } } }),
            ops);
          if (key === "typeId") return h("div", { class: "ca-inline-edit" },
            h("select", { class: "ca-inp", onchange: (ev) => { updateDraft({ typeId: ev.target.value }); render(); } },
              templates.map((t) => h("option", { value: t.id, selected: String(d.typeId) === String(t.id), text: `${t.label}${t.category ? `（${t.category}）` : ""}` })),
            ),
            ops);
          if (key === "time") return h("div", { class: "ca-inline-edit" },
            pickerTrigger("date", d.date || "", (v) => updateDraft({ date: v })),
            pickerTrigger("time", d.start || "", (v) => updateDraft({ start: v })),
            h("span", { class: "ca-sub", text: "至" }),
            pickerTrigger("time", d.end || "", (v) => updateDraft({ end: v })),
            h("label", { class: "ca-inline-check" }, h("input", { type: "checkbox", checked: Boolean(d.allDay), onchange: (ev) => { updateDraft({ allDay: ev.target.checked }); render(); } }), "全天"),
            ops);
          if (key === "location") return h("div", { class: "ca-inline-edit" },
            h("input", { class: "ca-inp", autofocus: "autofocus", placeholder: "地点", value: d.location || "", oninput: (ev) => updateDraft({ location: ev.target.value }), onkeydown: (ev) => { if (ev.key === "Enter") void run(() => saveActivityInlineEdit(a)); if (ev.key === "Escape") { state.inlineActivityEdit = null; render(); } } }),
            ops);
          if (key === "organizer") return h("div", { class: "ca-inline-edit" },
            h("input", { class: "ca-inp", autofocus: "autofocus", placeholder: "负责人", value: d.organizer || "", oninput: (ev) => updateDraft({ organizer: ev.target.value }), onkeydown: (ev) => { if (ev.key === "Enter") void run(() => saveActivityInlineEdit(a)); if (ev.key === "Escape") { state.inlineActivityEdit = null; render(); } } }),
            ops);
          if (key === "status") return h("div", { class: "ca-inline-edit" },
            h("select", { class: "ca-inp", onchange: (ev) => { updateDraft({ status: ev.target.value }); render(); } },
              [["planned", "筹备中"], ["signup", "报名中"], ["held", "已举办"], ["cancelled", "已取消"]].map(([v, l]) => h("option", { value: v, selected: String(d.status) === v, text: l })),
            ),
            ops);
          if (key === "audienceRoles") return h("div", { class: "ca-inline-edit" },
            h("div", { class: "ca-inline-chips" }, Object.entries(roleDefs).map(([rk, rv]) => {
              const active = (d.audienceRoles || []).includes(rk);
              return h("button", {
                type: "button", class: `ca-filter-chip${active ? " is-active" : ""}`,
                onclick: () => {
                  const cur = d.audienceRoles || [];
                  updateDraft({ audienceRoles: active ? cur.filter((x) => x !== rk) : [...cur, rk] });
                  render();
                },
                text: rv.label || rk,
              });
            })),
            h("div", { class: "ca-sub", text: "不选任何角色 = 全班可见" }),
            ops);
          return null;
        };
        return h("article", { class: "ca-card ca-basic-info" },
          h("div", { class: "ca-card-head" },
            h("h3", { class: "ca-card-title", text: "基本信息" }),
            !canEdit ? null : h("span", { class: "ca-sub", text: "点击条目旁的小铅笔即可编辑" }),
          ),
          h("div", { class: "ca-info-grid" }, basicItems.map((item) => {
            const editing = ed && ed.key === item.key;
            return h("div", { class: `ca-info-item${editing ? " is-editing" : ""}` },
              h("div", { class: "ca-info-head" },
                h("span", { class: "ca-info-k", text: item.label }),
                (canEdit && !item.readonly) ? h("button", {
                  class: "ca-icon-btn", type: "button", title: `编辑${item.label}`, "aria-label": `编辑${item.label}`,
                  onclick: () => startActivityInlineEdit(a, item.key),
                  text: "✎",
                }) : null,
              ),
              editing ? renderInlineEditor(item.key) : h("span", { class: "ca-info-v", text: String(item.value || "—") }),
            );
          })),
        );
      })(),      (() => {
        const detailItems = [
          { key: "plan", label: "流程 / 筹备方案", value: a.plan, placeholder: "待补充：活动流程、分工或筹备方案", action: can("activity.manage") ? btn("补充/编辑", () => void run(() => editActivityPlan(a)), { small: true }) : null },
          { key: "participants", label: "参与对象与报名", value: [a.participants, a.signupUrl].filter(Boolean).join("\n"), placeholder: "待补充：参与对象与报名/问卷链接", action: can("activity.manage") ? btn("补充/编辑", () => void run(() => editActivityParticipants(a)), { small: true }) : null },
          { key: "budget", label: "预算 / 物资", value: a.budget, placeholder: "待补充：预算、物资与支出", action: can("activity.manage") ? btn("补充/编辑", () => void run(() => editActivityBudget(a)), { small: true }) : null },
          { key: "summary", label: "活动总结", value: a.summary, placeholder: "待补充：活动结束后再写总结", action: can("activity.manage") ? btn("补充/编辑", () => void run(() => editActivitySummary(a)), { small: true }) : null },
          { key: "links", label: "关联记忆 / 资料", value: [mems.length ? `记忆：${mems.map((m) => m.title).join("、")}` : "", res.length ? `资料：${res.map((r) => r.title).join("、")}` : ""].filter(Boolean).join("\n"), placeholder: "尚未关联共同记忆或资料", action: can("activity.manage") ? btn("补充/编辑", () => void run(() => editActivityLinks(a)), { small: true }) : null },
        ];
        const filledCount = detailItems.filter((x) => String(x.value || "").trim()).length;
        return h("details", { class: "ca-details ca-activity-more" },
          h("summary", {},
            h("span", { text: "更多详情（流程 / 报名 / 预算 / 总结 / 关联）" }),
            h("span", { class: "ca-tag", text: `已填 ${filledCount}/${detailItems.length}` }),
          ),
          h("div", { class: "ca-activity-more-body" },
            detailItems.map((x) => detailCard(x.label, x.value, x.placeholder, x.action)),
          ),
        );
      })(),
      section("日程（自动识别）", (a.start || a.date) ? [a] : [], () => h("article", { class: "ca-card" },
        h("div", { class: "ca-card-head" },
          h("h3", { class: "ca-card-title", text: `【活动】${a.title}` }),
          a.typeLabel ? h("span", { class: "ca-tag", text: a.typeLabel }) : null,
          a.audience?.roles?.length ? h("span", { class: "ca-tag ca-pin", text: `受众：${a.audience.roles.join("/")}` }) : null,
          h("div", { class: "ca-card-actions" }, btn("查看日程页", () => setTab("calendar"), { small: true })),
        ),
        h("div", { class: "ca-sub", text: [a.allDay ? fmtDate(a.start) : `${fmtDateTime(a.start)} – ${fmtDateTime(a.end)}`, a.location].filter(Boolean).join(" · ") }),
        h("div", { class: "ca-sub", text: "此活动由 OneTHU 日程自动识别显示，无需单独创建日程；修改基本信息会自动同步。" }),
      ), { empty: "尚未设置活动日期时间，可在「编辑基本信息」中补充" }),
      section("筹备任务", linkedTasks, (t) => {
        const done = /done|closed|completed/i.test(t.status);
        return h("article", { class: `ca-card${done ? " ca-muted" : ""}` },
          h("div", { class: "ca-card-head" },
            h("h3", { class: "ca-card-title", text: t.title }),
            h("span", { class: "ca-tag", text: done ? "已完成" : "进行中" }),
            t.due ? h("span", { class: "ca-tag ca-due", text: `截止 ${fmtDate(t.due)}` }) : null,
            h("div", { class: "ca-card-actions" },
              can("task.manage") ? btn("编辑", () => void run(() => editTask(t)), { small: true }) : null,
              can("task.manage") ? btn("删除", () => void run(() => removeTask(t)), { small: true, danger: true }) : null,
            ),
          ),
          t.assignees?.length ? h("div", { class: "ca-sub", text: `负责人：${t.assignees.join("、")}` }) : null,
        );
      }, { empty: "暂无筹备任务", action: can("task.manage") ? btn("新增筹备任务", () => void run(() => editTask(null, { activityId: a.id, title: `筹备：${a.title}` })), { primary: true }) : null }),
      h("section", { class: "ca-section" },
        h("div", { class: "ca-section-head" },
          h("h2", {}, "活动相册", h("span", { class: "ca-count", text: String(albumFiles.length) })),
          h("div", { class: "ca-actions" },
            btn(isAlbumOpen ? "刷新相册" : "打开相册", () => void openAlbum(a, { stay: true }), { small: true }),
            (can("activity.manage") || can("resource.manage")) ? h("label", { class: "ca-btn ca-small", style: "cursor:pointer" },
              state.uploading ? "上传中…" : "上传照片",
              h("input", { type: "file", accept: "image/*", multiple: true, style: "display:none", disabled: state.uploading, onchange: (ev) => { const fs = ev.target?.files; if (fs && fs.length) void uploadAlbum(a, fs); ev.target.value = ""; } }),
            ) : null,
          ),
        ),
        h("div", { class: "ca-sub", text: `文件夹：${albumFolderOf(a)}/` }),
        isAlbumOpen ? h("div", {},
          state.albumLoading ? h("div", { class: "ca-loading", text: "读取相册中…" }) : null,
          state.albumError ? h("div", { class: "ca-banner ca-warn", text: state.albumError }) : null,
          !state.albumLoading && !state.albumError ? renderAlbumGallery(a, albumFiles) : null,
        ) : h("div", { class: "ca-sub", text: "点击「打开相册」查看或上传活动照片。" }),
      ),
    );
  };

  const renderActivities = () => {
    const d = state.data;
    const detail = state.activityDetailId ? d.activities.find((a) => a.id === state.activityDetailId) : null;
    if (detail) return renderActivityDetail(detail);
    if (state.activityDetailId && !state.loading) state.activityDetailId = null;
    const activitySection = section("班级活动", d.activities, (a) => {
      const statusLabel = a.status === "held" ? "已举办" : a.status === "signup" ? "报名中" : a.status === "cancelled" ? "已取消" : "筹备中";
      const linkedTasks = state.data.tasks.filter((t) => t.activityId === a.id);
      return h("article", { class: "ca-card", style: "cursor:pointer", onclick: () => openActivityDetail(a) },
        h("div", { class: "ca-card-head" },
          h("h3", { class: "ca-card-title", text: a.title }),
          a.typeLabel ? h("span", { class: "ca-tag ca-pin", text: a.typeLabel }) : null,
          h("span", { class: "ca-tag", text: statusLabel }),
          h("span", { class: "ca-tag", text: fmtDate(a.date) }),
          h("div", { class: "ca-card-actions" },
            btn("详情", () => openActivityDetail(a), { small: true, primary: true }),
            btn("相册", () => { state.activityDetailId = a.id; void openAlbum(a, { stay: true }); }, { small: true }),
            can("activity.manage") ? btn("删除", () => void run(() => removeActivity(a)), { small: true, danger: true }) : null,
          ),
        ),
        h("div", { class: "ca-sub", text: [a.location, a.organizer ? `负责人：${a.organizer}` : "", a.start ? `日程：${fmtDateTime(a.start)}` : "日期待补充"].filter(Boolean).join(" · ") }),
        a.plan ? h("div", { class: "ca-body", text: `流程 / 方案：${excerpt(a.plan, 140)}` }) : null,
        a.summary ? h("div", { class: "ca-body", text: excerpt(a.summary, 140) }) : null,
        h("div", { class: "ca-sub", text: [`筹备任务 ${linkedTasks.length} 项`, `相册 ${albumFolderOf(a)}/`].join(" · ") }),
      );
    }, { empty: "暂无班级活动", action: can("activity.manage") ? btn("新建活动", () => void run(createActivity), { primary: true }) : null });
    return h("div", {}, activitySection, renderSurveys());
  };

  const renderAlbums = () => {
    const albums = state.data.albums || [];
    const canCreate = can("activity.manage") || can("resource.manage");
    const albumSection = section("班级相册", albums, (a) => {
      const isOpen = state.albumOpen === a.id;
      const files = isOpen ? state.albumEntries : [];
      const linked = !!a.activityId;
      return h("article", { class: "ca-card" },
        h("div", { class: "ca-card-head" },
          h("h3", { class: "ca-card-title", text: a.title }),
          linked ? h("span", { class: "ca-tag ca-pin", text: "活动相册" }) : h("span", { class: "ca-tag", text: "独立相册" }),
          a.date ? h("span", { class: "ca-tag", text: fmtDate(a.date) }) : null,
          h("div", { class: "ca-card-actions" },
            btn(isOpen ? "刷新相册" : "打开相册", () => void openAlbum(a, { stay: true }), { small: true }),
            canCreate ? h("label", { class: "ca-btn ca-small", style: "cursor:pointer" },
              state.uploading ? "上传中…" : "上传照片",
              h("input", {
                type: "file", accept: "image/*", multiple: true, style: "display:none", disabled: state.uploading,
                onchange: (ev) => { const fs = ev.target?.files; if (fs && fs.length) void uploadAlbum(a, fs); ev.target.value = ""; },
              }),
            ) : null,
            (!linked && canCreate) ? btn("删除相册", () => void run(() => removeStandaloneAlbum(a)), { small: true, danger: true }) : null,
          ),
        ),
        h("div", { class: "ca-sub", text: `相册文件夹：${albumFolderOf(a)}/` }),
        isOpen ? h("div", { class: "ca-section" },
          state.albumLoading ? h("div", { class: "ca-loading", text: "读取相册中…" }) : null,
          state.albumError ? h("div", { class: "ca-banner ca-warn", text: state.albumError }) : null,
          !state.albumLoading && !state.albumError ? renderAlbumGallery(a, files) : null,
        ) : null,
      );
    }, {
      empty: "暂无相册：活动相册会随活动自动创建，也可以点击「新建相册」创建独立相册",
      action: canCreate ? btn("新建相册", () => void run(createAlbum), { primary: true }) : null,
    });
    return h("div", {}, albumSection, renderMemory());
  };

  const downloadAlbumFile = async (activity, entry) => {
    try {
      const local = await api.cloud.download(binding.repoId, joinRoot(binding.rootPath, `${albumFolderOf(activity)}/${entry.name}`));
      state.notice = `已下载到：${local}`;
    } catch (e) { state.error = friendlyError(e); }
    render();
  };

  const renderMeetingDetail = (m) => {
    const canManage = can("meeting.manage");
    const statusLabel = m.status === "held" ? "已召开" : m.status === "cancelled" ? "已取消" : "筹备中";
    const ed = state.meetingInlineEdit && state.meetingInlineEdit.id === m.id ? state.meetingInlineEdit : null;
    const d = ed?.draft || {};
    const updateDraft = (patch) => { if (state.meetingInlineEdit) state.meetingInlineEdit.draft = { ...state.meetingInlineEdit.draft, ...patch }; };
    const ops = h("div", { class: "ca-inline-ops" },
      btn("保存", () => void run(() => saveMeetingInline(m)), { small: true, primary: true }),
      btn("取消", () => { state.meetingInlineEdit = null; render(); }, { small: true }),
    );
    const date = m.date || (m.start ? String(m.start).slice(0, 10) : todayYmd());
    const st = m.start && String(m.start).includes("T") ? String(m.start).slice(11, 16) : "21:00";
    const et = m.end && String(m.end).includes("T") ? String(m.end).slice(11, 16) : addMinutesToHm(st, 60);
    const timeText = m.start ? `${fmtDateTime(m.start)}${m.end ? " – " + (String(m.end).slice(0, 10) === String(m.start).slice(0, 10) ? String(m.end).slice(11, 16) : fmtDateTime(m.end)) : ""}` : fmtDate(m.date);
    const basicItems = [
      { key: "title", label: "会议名称", value: m.title || "—" },
      { key: "time", label: "时间", value: timeText },
      { key: "location", label: "地点", value: m.location || "—" },
      { key: "status", label: "状态", value: statusLabel },
      { key: "attendees", label: "参会人", value: m.attendees?.length ? m.attendees.join("、") : "未填写" },
      { key: "schedule", label: "日程识别", value: "自动同步到 OneTHU 班委日程（仅班委可见）", readonly: true },
    ];
    const renderBasicEditor = (key) => {
      if (key === "title") return h("div", { class: "ca-inline-edit" },
        h("input", { class: "ca-inp", autofocus: "autofocus", value: d.title || "", oninput: (ev) => updateDraft({ title: ev.target.value }), onkeydown: (ev) => { if (ev.key === "Enter") void run(() => saveMeetingInline(m)); if (ev.key === "Escape") { state.meetingInlineEdit = null; render(); } } }),
        ops);
      if (key === "time") return h("div", { class: "ca-inline-edit" },
        pickerTrigger("date", d.date || "", (v) => updateDraft({ date: v })),
        pickerTrigger("time", d.start || "", (v) => updateDraft({ start: v })),
        h("span", { class: "ca-sub", text: "至" }),
        pickerTrigger("time", d.end || "", (v) => updateDraft({ end: v })),
        ops);
      if (key === "location") return h("div", { class: "ca-inline-edit" },
        h("input", { class: "ca-inp", autofocus: "autofocus", placeholder: "地点", value: d.location || "", oninput: (ev) => updateDraft({ location: ev.target.value }), onkeydown: (ev) => { if (ev.key === "Enter") void run(() => saveMeetingInline(m)); if (ev.key === "Escape") { state.meetingInlineEdit = null; render(); } } }),
        ops);
      if (key === "status") return h("div", { class: "ca-inline-edit" },
        h("select", { class: "ca-inp", onchange: (ev) => { updateDraft({ status: ev.target.value }); render(); } },
          [["planned", "筹备中"], ["held", "已召开"], ["cancelled", "已取消"]].map(([v, l]) => h("option", { value: v, selected: String(d.status) === v, text: l })),
        ), ops);
      if (key === "attendees") return h("div", { class: "ca-inline-edit" },
        h("div", { class: "ca-inline-chips" }, (state.data?.members || []).map((mem) => {
          const name = mem.displayName || mem.id;
          const active = (d.attendees || []).includes(name);
          return h("button", {
            type: "button", class: `ca-filter-chip${active ? " is-active" : ""}`,
            onclick: () => {
              const cur = d.attendees || [];
              updateDraft({ attendees: active ? cur.filter((x) => x !== name) : [...cur, name] });
              render();
            },
            text: name,
          });
        })),
        ops);
      return null;
    };
    const agenda = (m.agenda || []).map((x, i) => ({ title: typeof x === "string" ? x : String(x?.title || ""), done: x?.done === true, idx: i }));
    const agendaEdit = state.meetingAgendaEdit && state.meetingAgendaEdit.id === m.id ? state.meetingAgendaEdit : null;
    const actions = (m.actionItems || []).map((a, i) => ({ text: a.text || "", assignee: a.assignee || "", due: a.due || "", taskId: a.taskId || null, idx: i }));
    const actionEdit = state.meetingActionEdit && state.meetingActionEdit.id === m.id ? state.meetingActionEdit : null;
    const actionForm = actionEdit ? h("div", { class: "ca-action-form" },
      h("input", { class: "ca-inp", autofocus: "autofocus", placeholder: "行动项内容", value: actionEdit.text || "", oninput: (ev) => { state.meetingActionEdit.text = ev.target.value; } }),
      h("input", { class: "ca-inp", placeholder: "负责人", value: actionEdit.assignee || "", oninput: (ev) => { state.meetingActionEdit.assignee = ev.target.value; } }),
      pickerTrigger("date", actionEdit.due || "", (v) => { state.meetingActionEdit.due = v; }),
      h("div", { class: "ca-inline-ops" },
        btn("保存", () => void run(() => saveMeetingActionEdit(m)), { small: true, primary: true }),
        btn("取消", () => { state.meetingActionEdit = null; render(); }, { small: true }),
      ),
    ) : null;
    const textSection = (key, label, value, placeholder) => {
      const editing = ed && ed.key === key;
      return h("article", { class: "ca-card" },
        h("div", { class: "ca-card-head" },
          h("h3", { class: "ca-card-title", text: label }),
          canManage ? h("div", { class: "ca-card-actions" }, editing ? null : btn("编辑", () => startMeetingInline(m, key), { small: true })) : null,
        ),
        editing ? h("div", { class: "ca-inline-full" },
          h("textarea", { class: "ca-textarea", rows: 6, value: d[key] || "", oninput: (ev) => updateDraft({ [key]: ev.target.value }) }),
          ops,
        ) : value ? h("div", { class: "ca-body", text: value }) : h("div", { class: "ca-sub", text: placeholder }),
      );
    };
    return h("div", {},
      h("div", { class: "ca-row" },
        btn("← 返回班委会列表", () => { state.meetingDetailId = ""; state.meetingInlineEdit = null; state.meetingAgendaEdit = null; state.meetingActionEdit = null; render(); }, { small: true }),
      ),
      h("article", { class: "ca-card" },
        h("div", { class: "ca-card-head" },
          h("h3", { class: "ca-card-title", text: m.title }),
          h("span", { class: "ca-tag", text: statusLabel }),
          h("div", { class: "ca-card-actions" },
            canManage ? btn("删除", () => void run(() => removeMeeting(m)), { small: true, danger: true }) : null,
          ),
        ),
        h("div", { class: "ca-sub", text: [fmtDateTime(m.start), m.location ? `地点：${m.location}` : ""].filter(Boolean).join(" · ") }),
        h("div", { class: "ca-sub", text: "自动出现在班委成员的 OneTHU 日程中（仅班委/班长/辅导员可见）" }),
      ),
      h("article", { class: "ca-card" },
        h("div", { class: "ca-card-head" },
          h("h3", { class: "ca-card-title", text: "基本信息" }),
          canManage ? h("span", { class: "ca-sub", text: "点击条目旁的小铅笔即可编辑" }) : null,
        ),
        h("div", { class: "ca-info-grid" }, basicItems.map((item) => {
          const editing = ed && ed.key === item.key;
          return h("div", { class: "ca-info-item" },
            h("div", { class: "ca-info-head" },
              h("span", { class: "ca-info-k", text: item.label }),
              (canManage && !item.readonly) ? h("button", { class: "ca-icon-btn", type: "button", title: `编辑${item.label}`, "aria-label": `编辑${item.label}`, onclick: () => startMeetingInline(m, item.key), text: "✎" }) : null,
            ),
            editing ? renderBasicEditor(item.key) : h("span", { class: "ca-info-v", text: String(item.value || "—") }),
          );
        })),
      ),
      h("article", { class: "ca-card ca-meeting-agenda" },
        h("div", { class: "ca-card-head" },
          h("h3", { class: "ca-card-title", text: "议题" }),
          h("span", { class: "ca-count", text: String(agenda.length) }),
        ),
        agenda.length ? agenda.map((it) => {
          const editing = agendaEdit && agendaEdit.idx === it.idx;
          if (editing) return h("div", { class: "ca-agenda-row ca-agenda-editing" },
            h("input", { class: "ca-inp", autofocus: "autofocus", value: agendaEdit.text || "", oninput: (ev) => { state.meetingAgendaEdit.text = ev.target.value; }, onkeydown: (ev) => { if (ev.key === "Enter") void run(() => saveMeetingAgendaEdit(m)); if (ev.key === "Escape") { state.meetingAgendaEdit = null; render(); } } }),
            h("div", { class: "ca-inline-ops" },
              btn("保存", () => void run(() => saveMeetingAgendaEdit(m)), { small: true, primary: true }),
              btn("取消", () => { state.meetingAgendaEdit = null; render(); }, { small: true }),
            ),
          );
          return h("div", { class: "ca-agenda-row" },
            h("label", { class: "ca-agenda-check" },
              h("input", { type: "checkbox", checked: it.done, disabled: !canManage, onchange: () => { if (canManage) void run(() => toggleMeetingAgenda(m, it.idx)); } }),
              h("span", { class: `ca-agenda-text${it.done ? " is-done" : ""}`, text: it.title }),
            ),
            canManage ? h("div", { class: "ca-card-actions" },
              h("button", { class: "ca-icon-btn", type: "button", title: "编辑议题", onclick: () => { state.meetingAgendaEdit = { id: m.id, idx: it.idx, text: it.title }; render(); }, text: "✎" }),
              h("button", { class: "ca-icon-btn", type: "button", title: "删除议题", onclick: () => void run(() => removeMeetingAgenda(m, it.idx)), text: "×" }),
            ) : null,
          );
        }) : h("div", { class: "ca-sub", text: "还没有议题，添加第一条议题吧" }),
        canManage ? h("div", { class: "ca-agenda-add" },
          h("input", { class: "ca-inp", placeholder: "输入议题后按回车添加", value: state.meetingAgendaDraft || "", oninput: (ev) => { state.meetingAgendaDraft = ev.target.value; }, onkeydown: (ev) => { if (ev.key === "Enter") { ev.preventDefault(); void run(() => addMeetingAgenda(m)); } } }),
          btn("添加议题", () => void run(() => addMeetingAgenda(m)), { small: true, primary: true }),
        ) : null,
      ),
      h("details", { class: "ca-details ca-activity-more" },
        h("summary", {},
          h("span", { text: "更多内容（行动项 / 决议 / 纪要）" }),
          h("span", { class: "ca-tag", text: `行动项 ${actions.length}` }),
        ),
        h("div", { class: "ca-activity-more-body" },
          h("article", { class: "ca-card" },
            h("div", { class: "ca-card-head" },
              h("h3", { class: "ca-card-title", text: "行动项" }),
              canManage ? h("div", { class: "ca-card-actions" }, btn(actionEdit ? "取消" : "新增行动项", () => { if (actionEdit) state.meetingActionEdit = null; else state.meetingActionEdit = { id: m.id, idx: null, text: "", assignee: "", due: "" }; render(); }, { small: true })) : null,
            ),
            actions.length ? actions.map((a) => h("div", { class: "ca-agenda-row" },
              h("span", { class: "ca-agenda-text", text: `${a.text}${a.assignee ? `（${a.assignee}${a.due ? ` · ${a.due}` : ""}）` : a.due ? `（截止 ${a.due}）` : ""}${a.taskId ? " [已转任务]" : ""}` }),
              canManage ? h("div", { class: "ca-card-actions" },
                h("button", { class: "ca-icon-btn", type: "button", title: "编辑行动项", onclick: () => { state.meetingActionEdit = { id: m.id, idx: a.idx, text: a.text, assignee: a.assignee, due: a.due }; render(); }, text: "✎" }),
                h("button", { class: "ca-icon-btn", type: "button", title: "删除行动项", onclick: () => void run(() => removeMeetingAction(m, a.idx)), text: "×" }),
              ) : null,
            )) : h("div", { class: "ca-sub", text: "暂无行动项" }),
            actionForm,
            actions.some((a) => a.text && !a.taskId) && can("task.manage")
              ? h("div", { class: "ca-row" }, btn("行动项转任务", () => void run(() => meetingActionsToTasks(m)), { small: true, primary: true }))
              : null,
          ),
          textSection("decisions", "决议", m.decisions, "待补充：会议形成的决议或需要落实的事项"),
          textSection("minutes", "会议纪要", m.minutes, "待补充：会议纪要（Markdown）"),
        ),
      ),
    );
  };

  const renderMeetings = () => {
    const detail = state.meetingDetailId ? (state.data.meetings || []).find((x) => x.id === state.meetingDetailId) : null;
    if (detail) return renderMeetingDetail(detail);
    return section("班委会", state.data.meetings, (m) => {
      const statusLabel = m.status === "held" ? "已召开" : m.status === "cancelled" ? "已取消" : "筹备中";
      const agenda = (m.agenda || []).map((x) => ({ title: typeof x === "string" ? x : x.title, done: x?.done === true }));
      return h("article", { class: "ca-card" },
        h("div", { class: "ca-card-head" },
          h("h3", { class: "ca-card-title", text: m.title }),
          h("span", { class: "ca-tag", text: fmtDate(m.date) }),
          h("span", { class: "ca-tag", text: statusLabel }),
          h("div", { class: "ca-card-actions" },
            btn("详情", () => { state.meetingDetailId = m.id; state.meetingInlineEdit = null; state.meetingAgendaDraft = ""; state.meetingAgendaEdit = null; state.meetingActionEdit = null; render(); }, { small: true, primary: true }),
            can("meeting.manage") ? btn("删除", () => void run(() => removeMeeting(m)), { small: true, danger: true }) : null,
          ),
        ),
        h("div", { class: "ca-sub", text: [m.start ? fmtDateTime(m.start) : fmtDate(m.date), m.location].filter(Boolean).join(" · ") }),
        h("div", { class: "ca-sub", text: "自动出现在班委成员的 OneTHU 日程中（仅班委/班长/辅导员可见）" }),
        agenda.length ? h("div", { class: "ca-body", text: `议题：\n${agenda.slice(0, 5).map((x, i) => `${i + 1}. ${x.title}${x.done ? "（已完成）" : ""}`).join("\n")}${agenda.length > 5 ? `\n… 共 ${agenda.length} 项` : ""}` }) : h("div", { class: "ca-sub", text: "暂无议题" }),
      );
    }, { empty: "暂无班委会", action: can("meeting.manage") ? btn("新建班委会", () => void run(() => editMeeting(null)), { primary: true }) : null });
  };

  const renderSurveys = () => section("问卷 / 报名链接", state.data.surveys, (s) => h("article", { class: "ca-card" },
    h("div", { class: "ca-card-head" },
      h("h3", { class: "ca-card-title", text: s.title }),
      s.deadline ? h("span", { class: "ca-tag ca-due", text: `截止 ${fmtDate(s.deadline)}` }) : null,
      h("div", { class: "ca-card-actions" },
        btn("复制链接", () => void copyText(s.url), { small: true }),
        can("survey.manage") ? btn("编辑", () => void run(() => editSurvey(s)), { small: true }) : null,
        can("survey.manage") ? btn("删除", () => void run(() => removeSurvey(s)), { small: true, danger: true }) : null,
      ),
    ),
    h("div", { class: "ca-body" }, h("a", { class: "ca-link", href: s.url, target: "_blank", rel: "noreferrer", text: s.url })),
    s.description ? h("div", { class: "ca-body", text: s.description }) : null,
  ), { empty: "暂无问卷/报名链接", action: can("survey.manage") ? btn("添加问卷链接", () => void run(() => editSurvey(null)), { primary: true }) : null });

  const renderRoles = () => {
    const d = state.data;
    const roleDefs = d.roles || DEFAULT_ROLES;
    const roleKeys = Object.keys(roleDefs);
    const me = d.me || {};
    const selfMember = me.registered ? d.members.find((m) => m.id === me.memberId) : null;
    const canManage = can("role.manage") || can("member.manage");
    const groupMembers = Array.isArray(d.groupMembers) ? d.groupMembers : [];
    const gmByEmail = new Map(groupMembers.map((g) => [String(g.email || "").toLowerCase(), g]));
    const myGm = state.account?.email ? gmByEmail.get(String(state.account.email).toLowerCase()) : null;
    const isCloudAdminRole = (g) => !!g && (g.role === "Owner" || g.role === "Admin" || g.isAdmin === true);
    const canManageCloudAdmin = !!binding?.groupId && isCloudAdminRole(myGm);
    const canSetCloudAdmin = canManageCloudAdmin && typeof api.cloud?.setGroupAdmin === "function";
    const cloudBadge = (g) => {
      if (!g) return null;
      if (g.role === "Owner") return h("span", { class: "ca-role-tag cloud-owner", text: "云盘 Owner" });
      if (g.role === "Admin" || g.isAdmin === true) return h("span", { class: "ca-role-tag cloud-admin", text: "云盘管理员" });
      return null;
    };
    const toggleCloudAdmin = async (m, nextAdmin) => {
      if (!canManageCloudAdmin) throw new Error("只有云盘群组 Owner/管理员可以设置云盘管理员");
      if (!m.accountId) throw new Error("该成员尚未填写云盘账号标识");
      const gm = gmByEmail.get(String(m.accountId).toLowerCase());
      if (!gm) throw new Error("该成员还不在云盘群组中，请先添加群组成员");
      if (gm.role === "Owner") throw new Error("群组 Owner 不能通过此操作修改");
      if (typeof api.cloud?.setGroupAdmin !== "function") throw new Error("当前 OneTHU 版本缺少设置群组管理员接口，请更新宿主");
      if (!(await confirmAsk(`将「${m.displayName || m.id}」${nextAdmin ? "设为" : "取消"}云盘群组管理员？`, { title: "云盘群组管理员", confirmText: nextAdmin ? "设为管理员" : "取消管理员", danger: !nextAdmin }))) return;
      await api.cloud.setGroupAdmin(binding.groupId, m.accountId, nextAdmin);
      state.notice = `已${nextAdmin ? "设为" : "取消"}云盘管理员：${m.displayName || m.id}`;
      await reload();
    };
    const avatarOf = (name, size = 38) => {
      const text = String(name || "?").trim().slice(0, 1) || "?";
      let hsh = 0; for (let i = 0; i < String(name || "").length; i++) hsh = (hsh * 31 + String(name).charCodeAt(i)) >>> 0;
      const hue = hsh % 360;
      return h("span", { class: "ca-avatar", style: `width:${size}px;height:${size}px;font-size:${Math.round(size * 0.42)}px;background:hsl(${hue} 55% 52%)`, text });
    };
    const roleBadge = (r) => h("span", { class: `ca-role-tag role-${r}`, text: roleDefs[r]?.label || r });
    const counts = Object.fromEntries(roleKeys.map((k) => [k, d.members.filter((m) => (m.roles || []).includes(k)).length]));
    const filter = state.memberRoleFilter || "all";
    const query = String(state.memberSearch || "").trim().toLowerCase();
    const filtered = d.members.filter((m) => {
      if (filter !== "all" && !(m.roles || []).includes(filter)) return false;
      if (!query) return true;
      return [m.displayName, m.id, m.accountId].some((x) => String(x || "").toLowerCase().includes(query));
    });
    const compactLayout = filtered.length <= 7;
    const caps = [...new Set(roleKeys.flatMap((k) => roleDefs[k].capabilities || []))];
    const capText = (c) => CAP_LABELS[c] || c;
    const myCaps = me.capabilities || [];

    const header = h("div", { class: "ca-roles-head" },
      h("div", {},
        h("div", { class: "ca-roles-title", text: "成员与角色" }),
        h("div", { class: "ca-sub", text: `共 ${d.members.length} 名登记成员 · 云盘群组 ${binding?.groupId ? `ID ${binding.groupId}` : "未设置"}` }),
      ),
      h("div", { class: "ca-actions" },
        canManage ? btn("登记成员", () => void run(() => editMember(null)), { primary: true }) : null,
        can("member.manage") ? btn("添加群组成员", () => void run(addMembers)) : null,
      ),
    );
    const identityCard = h("section", { class: "ca-identity-card" },
      avatarOf(me.displayName || d.accountName || "我", 52),
      h("div", { class: "ca-identity-main" },
        h("div", { class: "ca-identity-name", text: me.registered ? (me.displayName || me.memberId || "当前成员") : (me.displayName || d.accountName || "未登记成员") }),
        h("div", { class: "ca-role-row" },
          me.registered && (me.roles || []).length
            ? me.roles.map(roleBadge)
            : h("span", { class: "ca-role-tag role-member", text: "未登记成员" }),
          cloudBadge(myGm),
          myCaps.length ? h("span", { class: "ca-tag", text: `${myCaps.length} 项管理能力` }) : h("span", { class: "ca-tag", text: "只读" }),
        ),
        h("details", { class: "ca-details" },
          h("summary", { text: "查看我的权限" }),
          myCaps.length
            ? h("div", { class: "ca-cap-grid" }, myCaps.map((c) => h("span", { class: "ca-tag ca-pin", text: capText(c) })))
            : h("div", { class: "ca-sub", text: "当前角色为只读，无管理能力。" }),
        ),
        h("div", { class: "ca-idline" },
          h("span", { class: "ca-sub", text: "我的云盘账号标识：" }),
          h("code", { text: state.account?.email || "（尚未获取，需先在 OneTHU 配置云盘 Token）" }),
          state.account?.email ? btn("复制", () => void copyText(state.account.email), { small: true }) : null,
        ),
      ),
      selfMember ? h("div", { class: "ca-identity-actions" }, btn("编辑我的资料", () => void run(editSelfProfile), { small: true })) : null,
    );

    const joinSteps = h("ol", { class: "ca-guide-list" },
      h("li", { text: "同学在「班级」未绑定页复制自己的云盘账号标识（@auth.local）。" }),
      h("li", { text: "把标识发给辅导员/班长。" }),
      h("li", { text: "管理员点击「添加群组成员」，粘贴标识列表（每行一个或逗号分隔）。" }),
      h("li", { text: "加入后同学刷新插件，在资料库列表选择班级资料库即可。" }),
    );
    const groupIdRow = h("div", { class: "ca-groupid" },
      h("span", { class: "ca-sub", text: "云盘群组 ID" }),
      h("strong", { text: binding?.groupId ? String(binding.groupId) : "未设置" }),
      binding?.groupId ? btn("复制", () => void copyText(String(binding.groupId)), { small: true }) : null,
    );
    const groupButtons = h("div", { class: "ca-row" },
      btn("设置群组 ID", () => void run(setGroupId), { small: true }),
      can("member.manage") ? btn("添加群组成员", () => void run(addMembers), { small: true, primary: true }) : null,
    );
    const cloudAdmins = groupMembers.filter((g) => isCloudAdminRole(g));
    const groupAdminInfo = groupMembers.length ? h("div", { class: "ca-sub", title: "来自清华云盘群组成员列表（isAdmin/role）" },
      textCloudAdmins(),
    ) : null;
    function textCloudAdmins() {
      const labels = cloudAdmins.map((g) => `${g.name || g.email}${g.role === "Owner" ? "（Owner）" : ""}`);
      return `云盘管理员：${labels.join("、") || "—"}${groupMembers.length && !canManageCloudAdmin ? "（当前账号无群组管理权限）" : ""}`;
    }
    const groupCard = h("section", { class: `ca-side-card${compactLayout ? " ca-group-wide" : ""}` },
      h("h3", { text: "群组与邀请" }),
      compactLayout
        ? h("div", { class: "ca-group-cols" },
            h("div", { class: "ca-group-left" }, groupIdRow, groupButtons, groupAdminInfo),
            h("div", { class: "ca-group-right" },
              h("h4", { text: "加入班级说明" }),
              joinSteps,
            ),
          )
        : h("div", {},
            groupIdRow,
            groupButtons,
            groupAdminInfo,
            h("details", { class: "ca-details" },
              h("summary", { text: "加入班级说明" }),
              joinSteps,
            ),
          ),
    );

    const unbindLibrary = async () => {
      if (!(await confirmAsk("解除当前班级资料库绑定？本机将回到资料库选择页，不会删除云盘数据。", { danger: true, title: "解除绑定", confirmText: "解除绑定" }))) return;
      resetBinding();
    };
    const bindingCard = h("section", { class: "ca-side-card" },
      h("h3", { text: "资料库绑定" }),
      h("div", { class: "ca-sub", text: `资料库：${binding?.repoName || binding?.repoId || "未绑定"}` }),
      h("div", { class: "ca-sub", text: `路径：${binding?.rootPath || "/"}${binding?.groupId ? ` · 群组 ID：${binding.groupId}` : ""}` }),
      h("div", { class: "ca-row", style: "margin-top:8px" },
        btn("切换资料库", () => void run(async () => { resetBinding(); }), { small: true }),
        btn("解除绑定", () => void run(unbindLibrary), { small: true, danger: true }),
      ),
    );
    const roleCards = h("section", { class: "ca-side-card" },
      h("h3", { text: "角色说明" }),
      h("div", { class: "ca-sub", text: "三驾马车（班长 / 团支书 / 党课小组长）合并为同一角色，权限一致" }),
      roleKeys.map((k) => h("div", { class: "ca-role-card" },
        h("div", { class: "ca-role-card-head" },
          h("span", { class: "ca-role-row" }, roleBadge(k)),
          h("span", { class: "ca-sub", text: `${counts[k] || 0} 人` }),
        ),
        (roleDefs[k].capabilities || []).length
          ? h("div", { class: "ca-cap-grid" }, roleDefs[k].capabilities.map((c) => h("span", { class: "ca-tag", text: capText(c) })))
          : h("div", { class: "ca-sub", text: "只读，无管理能力" }),
      )),
      caps.length ? h("details", { class: "ca-details" },
        h("summary", { text: "权限矩阵（角色 × 能力）" }),
        h("div", { class: "ca-matrix-wrap" },
          h("table", { class: "ca-matrix" },
            h("thead", {}, h("tr", {}, h("th", { text: "能力" }), roleKeys.map((k) => h("th", { text: roleDefs[k].label })))),
            h("tbody", {}, caps.map((c) => h("tr", {},
              h("td", { text: capText(c) }),
              roleKeys.map((k) => h("td", { class: "ca-matrix-cell", text: (roleDefs[k].capabilities || []).includes(c) ? "✓" : "—" })),
            ))),
          ),
        ),
      ) : null,
    );

    const toolbar = h("div", { class: "ca-member-toolbar" },
      h("input", {
        class: "ca-inp", type: "search", placeholder: "搜索姓名 / 成员 ID / 账号标识（回车筛选）",
        value: state.memberSearch || "",
        onchange: (ev) => { state.memberSearch = String(ev.target.value || ""); render(); },
      }),
      h("div", { class: "ca-filter-chips" },
        h("button", { class: `ca-filter-chip${filter === "all" ? " is-active" : ""}`, onclick: () => { state.memberRoleFilter = "all"; render(); }, text: `全部 ${d.members.length}` }),
        ...roleKeys.map((k) => h("button", {
          class: `ca-filter-chip${filter === k ? " is-active" : ""}`,
          onclick: () => { state.memberRoleFilter = k; render(); },
          text: `${roleDefs[k].label} ${counts[k] || 0}`,
        })),
      ),
    );

    const table = h("div", { class: "ca-member-table" },
      h("div", { class: "ca-member-row ca-member-thead" },
        h("span", { class: "ca-m-col-name", text: "成员" }),
        h("span", { class: "ca-m-col-roles", text: "角色" }),
        h("span", { class: "ca-m-col-acc", text: "云盘账号标识" }),
        h("span", { class: "ca-m-col-ops", text: "操作" }),
      ),
      ...(filtered.length ? filtered.map((m) => {
        const gm = m.accountId ? gmByEmail.get(String(m.accountId).toLowerCase()) : null;
        const gmIsAdmin = !!gm && (gm.role === "Admin" || gm.isAdmin === true);
        return h("div", { class: "ca-member-row" },
          h("span", { class: "ca-m-col-name" },
            avatarOf(m.displayName || m.id, 34),
            h("span", { class: "ca-member-namewrap" },
              h("span", { class: "ca-member-name", text: m.displayName || m.id }),
              h("span", { class: "ca-member-sub", text: `ID：${m.id}` }),
            ),
          ),
          h("span", { class: "ca-m-col-roles" },
            (m.roles || []).length ? (m.roles || []).map(roleBadge) : h("span", { class: "ca-role-tag role-member", text: "同学" }),
            cloudBadge(gm),
            groupMembers.length && m.accountId && !gm ? h("span", { class: "ca-role-tag", text: "未入群" }) : null,
          ),
          h("span", { class: "ca-m-col-acc" },
            h("code", { class: "ca-acc-text", title: m.accountId || "", text: m.accountId || "（未填写）" }),
            m.accountId ? btn("复制", () => void copyText(m.accountId), { small: true }) : null,
          ),
          h("span", { class: "ca-m-col-ops" },
            canManage ? btn("编辑", () => void run(() => editMember(m)), { small: true }) : null,
            (canSetCloudAdmin && gm && gm.role !== "Owner") ? btn(gmIsAdmin ? "取消云盘管理员" : "设为云盘管理员", () => void run(() => toggleCloudAdmin(m, !gmIsAdmin)), { small: true, danger: gmIsAdmin }) : null,
          ),
        );
      }) : [h("div", { class: "ca-empty", text: d.members.length ? "没有符合筛选条件的成员" : "还没有登记成员，点击「登记成员」或「添加群组成员」开始" })]),
    );

    const mainCol = h("div", { class: "ca-roles-main" }, toolbar, table);
    return h("div", { class: "ca-roles-page" },
      header,
      me.registered ? null : h("div", { class: "ca-banner ca-warn", text: "当前账号尚未登记为班级成员，请联系管理员登记或编辑你的云盘账号标识。" }),
      identityCard,
      compactLayout
        ? h("div", { class: "ca-roles-stack" },
            mainCol,
            h("div", { class: "ca-roles-bottom" }, groupCard, bindingCard, roleCards),
          )
        : h("div", { class: "ca-roles-layout" },
            mainCol,
            h("aside", { class: "ca-roles-side" }, groupCard, bindingCard, roleCards),
          ),
    );
  };

  const renderMain = () => {
    const d = state.data;
    if (!d) return state.loading ? h("div", { class: "ca-loading", text: "正在从云盘同步班务数据…" }) : h("div", { class: "ca-empty", text: "尚无数据，点击「刷新」开始同步。" });
    const tabs = [
      ["overview", "总览"], ["announcements", "公告"], ["activities", "活动"], ["calendar", "日程"],
      ...(can("meeting.manage") ? [["meetings", "班委会"]] : []),
      ["albums", "相册"], ["resources", "资料库"], ["roles", "成员与角色"],
    ];
    if (!tabs.some(([id]) => id === state.tab)) state.tab = "overview";
    const nav = h("div", { class: "ca-nav" },
      h("div", { class: "ca-nav-tabs" }, tabs.map(([id, label]) => h("button", {
        class: `ca-nav-btn${state.tab === id ? " is-active" : ""}`,
        onclick: () => setTab(id),
        text: label,
      }))),
      binding ? h("div", { class: "ca-nav-tail" }, btn(state.loading ? "同步中…" : "刷新", () => void loadData(), { small: true, disabled: state.loading })) : null,
    );
    let body;
    switch (state.tab) {
      case "announcements": body = renderAnnouncements(); break;
      case "activities": body = renderActivities(); break;
      case "calendar": body = renderCalendar(); break;
      case "meetings": body = can("meeting.manage") ? renderMeetings() : renderOverview(); break;
      case "albums": body = renderAlbums(); break;
      case "resources": body = renderResources(); break;
      case "roles": body = renderRoles(); break;
      default: body = renderOverview();
    }
    const banners = [];
    if (d.classError && d.classError.includes("meta/class.json")) banners.push(h("div", { class: "ca-banner ca-warn", text: "该资料库可能尚未初始化班务结构（未找到 meta/class.json）。" }));
    else if (d.classError && !d.classInfo) banners.push(h("div", { class: "ca-banner ca-warn", text: `读取 meta/class.json 失败：${d.classError}` }));
    if (Array.isArray(d.issues) && d.issues.length) banners.push(h("div", { class: "ca-banner ca-warn", text: `有 ${d.issues.length} 个文件解析失败：${excerpt(d.issues.join("；"), 240)}` }));
    return h("div", {}, banners, nav, body);
  };

  const render = () => {
    if (!rootEl) return;
    rootEl.innerHTML = "";
    const content = [];
    if (state.error) content.push(h("div", { class: "ca-banner ca-error", text: state.error }));
    if (state.notice) content.push(h("div", { class: "ca-banner ca-ok", text: state.notice }));
    content.push(binding ? renderMain() : renderSetup());
    rootEl.append(h("div", { class: "ca-root" }, content, renderPickerOverlay(), renderAlbumPreviewOverlay(), renderResourcePreviewOverlay()));
  };

  const onTabReady = (root) => {
    rootEl = root;
    loadBinding();
    if (binding) loadCache();
    render();
    if (binding) {
      if (!state.data || Date.now() - state.lastSyncAt > 60_000) void loadData();
      if (state.tab === "resources") void openMaterials(state.materialsPath);
    } else if (!state.reposLoaded && !state.reposLoading) {
      void loadRepos();
    }
  };

  ctx.registerTab({
    id: "main",
    title: "班级",
    primary: true,
    order: 20,
    iconSvg: '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><circle cx="8" cy="5.1" r="2.1"/><path d="M4 12.7c0-2.4 1.8-4.2 4-4.2s4 1.8 4 4.2v.8H4z"/><g opacity=".68"><circle cx="3" cy="6.4" r="1.4"/><path d="M.8 11.3c0-1.5 1-2.6 2.3-2.6.4 0 .8.1 1.1.3-.5.8-.8 1.7-.8 2.8v.7H.8z"/><circle cx="13" cy="6.4" r="1.4"/><path d="M15.2 11.3c0-1.5-1-2.6-2.3-2.6-.4 0-.8.1-1.1.3.5.8.8 1.7.8 2.8v.7h2.6z"/></g></svg>',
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
    if (!binding) return { text: "尚未绑定班级资料库，请打开「班级」页面选择资料库。" };
    if (!state.data) return { text: "班务数据尚未同步，请打开「班级」页面或执行「刷新班务数据」命令。" };
    const d = state.data;
    const info = d.classInfo;
    const upcoming = d.events.filter((ev) => {
      const ts = new Date(ev.start).getTime();
      return Number.isFinite(ts) && ts >= Date.now() - 24 * 3600 * 1000;
    }).slice(0, 5);
    const meText = d.me ? `${d.me.displayName || d.me.memberId || d.accountName || "当前账号"}（${(d.me.roleLabels || []).join(" / ") || "成员"}）` : "";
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
        { k: "活动", v: String(d.activities.length) },
        { k: "会议", v: String(d.meetings.length) },
        { k: "问卷", v: String(d.surveys.length) },
      ],
      items: upcoming.map((ev) => ({ title: ev.title, subtitle: [fmtDateTime(ev.start), ev.location].filter(Boolean).join(" · ") })),
    };
  };

  ctx.registerCommand({ id: "summary", title: "查看班务摘要" }, () => summary());
  ctx.registerCommand({ id: "refresh", title: "刷新班务数据" }, async () => {
    if (!binding) return "尚未绑定班级资料库，请先打开「班级」页面选择资料库。";
    await loadData();
    if (state.error) return `刷新失败：${state.error}`;
    const d = state.data;
    return `已刷新：公告 ${d?.announcements.length ?? 0} 条、日程 ${d?.events.length ?? 0} 条、任务 ${d?.tasks.length ?? 0} 条、资料 ${d?.resources.length ?? 0} 条、记忆 ${d?.memories.length ?? 0} 条。`;
  });

  ctx.log?.("onethu.class-affairs 已加载（班务插件 0.3.0）");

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
