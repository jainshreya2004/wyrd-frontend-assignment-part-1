export const STATUS_LABELS = {
  blocked: "Blocked",
  client_review: "Client review",
  in_progress: "In progress",
  todo: "To do",
  done: "Done",
};

export const STATUS_OPTIONS = ["blocked", "client_review", "in_progress", "todo", "done"];

export const PRIORITY_LABELS = {
  urgent: "Urgent",
  high: "High",
  normal: "Normal",
  low: "Low",
};

const PRIORITY_RANK = {
  urgent: 4,
  high: 3,
  normal: 2,
  low: 1,
};

export const VIEW_LABELS = {
  all: "All work",
  attention: "Needs attention",
  overdue: "Overdue",
  blocked: "Blocked",
  today: "Due today",
  review: "Client review",
  done: "Completed",
};

export const GROUP_INFO = [
  { key: "overdue", title: "Overdue", tone: "danger", hint: "Past due date · oldest first" },
  { key: "blocked", title: "Blocked", tone: "blocked", hint: "Stuck waiting to unblock" },
  { key: "today", title: "Due today", tone: "progress", hint: "Needs to ship today" },
  { key: "week", title: "Next 7 days", tone: "neutral", hint: "Coming up soon" },
  { key: "later", title: "Later", tone: "neutral", hint: "More than a week out" },
  { key: "done", title: "Done", tone: "done", hint: "Completed jobs" },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function parseDate(iso) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export function getDaysDiff(dueIso, today) {
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((parseDate(dueIso) - parseDate(today)) / msPerDay);
}

function addDays(iso, days) {
  const date = parseDate(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function formatShortDate(iso) {
  const [, month, day] = iso.split("-").map(Number);
  return `${MONTHS[month - 1]} ${day}`;
}

export function formatLongDate(iso) {
  if (!iso) return "";
  const d = parseDate(iso);
  return `${DAYS[d.getUTCDay()]}, ${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

export function getDueLabel(item, today) {
  if (item.status === "done") {
    return { main: formatShortDate(item.due), sub: "Completed", cls: "" };
  }
  const diff = getDaysDiff(item.due, today);
  if (diff < 0) return { main: `${Math.abs(diff)}d late`, sub: formatShortDate(item.due), cls: "is-overdue" };
  if (diff === 0) return { main: "Today", sub: formatShortDate(item.due), cls: "is-today" };
  if (diff === 1) return { main: "Tomorrow", sub: formatShortDate(item.due), cls: "" };
  return { main: formatShortDate(item.due), sub: `in ${diff} days`, cls: "" };
}

export function getGroupKey(item, today) {
  if (item.status === "done") return "done";
  const diff = getDaysDiff(item.due, today);
  if (diff < 0) return "overdue";
  if (item.status === "blocked") return "blocked";
  if (diff === 0) return "today";
  if (diff <= 7) return "week";
  return "later";
}

export function getAvatarColor(initials, people) {
  const idx = people.findIndex((p) => p.initials === initials);
  return `c${(idx >= 0 ? idx : 0) % 7}`;
}

export function getCounts(list, today) {
  const active = list.filter((i) => i.status !== "done");
  const overdue = active.filter((i) => getDaysDiff(i.due, today) < 0);
  const blocked = active.filter((i) => i.status === "blocked");
  const blockedUpcoming = active.filter((i) => i.status === "blocked" && getDaysDiff(i.due, today) >= 0);
  const dueToday = active.filter((i) => getDaysDiff(i.due, today) === 0);
  const review = active.filter((i) => i.status === "client_review");
  const attention = active.filter((i) => getDaysDiff(i.due, today) < 0 || i.status === "blocked");
  const done = list.filter((i) => i.status === "done");
  return { active, overdue, blocked, blockedUpcoming, dueToday, review, attention, done };
}

export function sortItems(list, sortBy, today) {
  const copy = [...list];
  copy.sort((a, b) => {
    if (sortBy === "due_asc") {
      return a.due.localeCompare(b.due) || PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
    }
    if (sortBy === "due_desc") {
      return b.due.localeCompare(a.due) || PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
    }
    if (sortBy === "priority") {
      if (a.status === "done" && b.status !== "done") return 1;
      if (b.status === "done" && a.status !== "done") return -1;
      return PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority] || a.due.localeCompare(b.due);
    }
    if (sortBy === "client") {
      return a.client.localeCompare(b.client) || a.brand.localeCompare(b.brand) || a.due.localeCompare(b.due);
    }
    // Default: urgency (oldest due first, blocked ahead of non-blocked on same day, highest priority first)
    const diffA = getDaysDiff(a.due, today);
    const diffB = getDaysDiff(b.due, today);
    if (diffA !== diffB) return diffA - diffB;
    if (a.status === "blocked" && b.status !== "blocked") return -1;
    if (b.status === "blocked" && a.status !== "blocked") return 1;
    return PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
  });
  return copy;
}

// Generates 250 unique jobs (5x normal dataset) with shifted dates and rotated owners.
export function makeOverloadData(source, people) {
  const result = source.map((item) => ({ ...item, owners: [...item.owners] }));
  const shifts = [-2, 2, 5, -1];
  const tags = ["Batch 2", "Adapt B", "Cutdown", "Refresh"];
  let nextNum = 151;

  for (let round = 0; round < 4; round++) {
    source.forEach((item, idx) => {
      const shift = shifts[(round + idx) % shifts.length];
      const ownerIdx = (idx + round + 1) % people.length;
      const owners = [people[ownerIdx].initials];
      if (item.owners.length > 1) {
        const second = people[(ownerIdx + 2) % people.length].initials;
        if (second !== owners[0]) owners.push(second);
      }

      result.push({
        ...item,
        id: `WRD-${nextNum++}`,
        title: `${item.title} (${tags[round]})`,
        due: addDays(item.due, shift),
        owners,
      });
    });
  }
  return result;
}
