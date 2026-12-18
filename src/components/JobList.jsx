import { Ban, Check, ChevronDown, Circle, Clock, LoaderCircle } from "lucide-react";
import {
  GROUP_INFO,
  PRIORITY_LABELS,
  STATUS_LABELS,
  getAvatarColor,
  getDaysDiff,
  getDueLabel,
  getGroupKey,
} from "../utils.js";

const STATUS_ICONS = {
  blocked: Ban,
  client_review: Clock,
  in_progress: LoaderCircle,
  todo: Circle,
  done: Check,
};

export function StatusBadge({ status }) {
  const Icon = STATUS_ICONS[status] || Circle;
  return (
    <span className={`status-badge ${status}`}>
      <Icon size={13} strokeWidth={2.4} />
      {STATUS_LABELS[status]}
    </span>
  );
}

function JobRow({ item, people, peopleMap, today, onOpenJob }) {
  const isDone = item.status === "done";
  const isOverdue = !isDone && getDaysDiff(item.due, today) < 0;
  const isBlocked = item.status === "blocked";
  const due = getDueLabel(item, today);
  const showMobilePriority = item.priority === "urgent" || item.priority === "high";

  const firstNames = item.owners
    .map((code) => (peopleMap[code] ? peopleMap[code].name.split(" ")[0] : code))
    .join(", ");
  const ownerTitle = item.owners
    .map((code) => (peopleMap[code] ? `${peopleMap[code].name} (${peopleMap[code].role})` : code))
    .join(", ");

  return (
    <button
      type="button"
      className={`job-row ${isOverdue ? "is-overdue" : ""} ${isBlocked ? "is-blocked" : ""} ${isDone ? "is-done" : ""}`}
      onClick={() => onOpenJob(item.id)}
    >
      <div className="job-main">
        <div className="job-title">{item.title}</div>
        <div className="job-meta">
          <span className="job-id">{item.id}</span>
          <span className="meta-dot">·</span>
          <span>{item.client}</span>
          {item.brand !== item.client && (
            <>
              <span className="meta-dot">/</span>
              <span>{item.brand}</span>
            </>
          )}
          <span className="meta-dot">·</span>
          <span>{item.type}</span>
        </div>
      </div>

      <div className="status-slot">
        <StatusBadge status={item.status} />
        {showMobilePriority && (
          <span className={`priority-badge mobile-priority ${item.priority}`}>
            {PRIORITY_LABELS[item.priority]}
          </span>
        )}
      </div>

      <div className="priority-slot">
        <span className={`priority-badge ${item.priority}`}>{PRIORITY_LABELS[item.priority]}</span>
      </div>

      <div className="owners-cell" title={ownerTitle}>
        <div className="avatar-stack">
          {item.owners.map((code) => (
            <span key={code} className={`avatar ${getAvatarColor(code, people)}`}>
              {code}
            </span>
          ))}
        </div>
        <span className="owner-names">{firstNames}</span>
      </div>

      <div className="due-cell">
        <div className={`due-main ${due.cls}`}>{due.main}</div>
        <div className="due-sub">{due.sub}</div>
      </div>
    </button>
  );
}

function ColumnHeader() {
  return (
    <div className="col-head" aria-hidden="true">
      <span>Job</span>
      <span>Status</span>
      <span>Priority</span>
      <span>Owners</span>
      <span className="align-right">Due</span>
    </div>
  );
}

export default function JobList({
  items,
  people,
  peopleMap,
  today,
  sortBy,
  activeView,
  selectedStatus,
  searchQuery,
  collapsedGroups,
  groupLimits,
  capRows,
  rowLimit,
  onToggleGroup,
  onShowMore,
  onOpenJob,
}) {
  if (sortBy !== "urgency") {
    const sortTitles = {
      due_asc: "Sorted by due date (soonest first)",
      due_desc: "Sorted by due date (latest first)",
      priority: "Sorted by priority",
      client: "Sorted by client",
    };
    const limit = capRows ? groupLimits.flat || rowLimit * 2 : items.length;
    const shown = items.slice(0, limit);
    const remaining = items.length - shown.length;

    return (
      <div className="groups">
        <section className="group-card">
          <div className="group-head">
            <span className="group-title-wrap">
              <span className="group-bar" />
              <span className="group-title">{sortTitles[sortBy]}</span>
              <span className="group-count">{items.length}</span>
            </span>
          </div>
          <ColumnHeader />
          <div>
            {shown.map((item) => (
              <JobRow
                key={item.id}
                item={item}
                people={people}
                peopleMap={peopleMap}
                today={today}
                onOpenJob={onOpenJob}
              />
            ))}
          </div>
          {remaining > 0 && (
            <button type="button" className="group-more" onClick={() => onShowMore("flat")}>
              Show {remaining} more jobs
            </button>
          )}
        </section>
      </div>
    );
  }

  const buckets = {};
  GROUP_INFO.forEach((g) => {
    buckets[g.key] = [];
  });
  items.forEach((item) => {
    buckets[getGroupKey(item, today)].push(item);
  });

  const expandDone = activeView === "done" || selectedStatus === "done" || searchQuery.trim() !== "";

  return (
    <div className="groups">
      {GROUP_INFO.filter((g) => buckets[g.key].length > 0).map((group) => {
        const list = buckets[group.key];
        const isCollapsed = !!collapsedGroups[group.key] && !(group.key === "done" && expandDone);
        const limit = capRows ? groupLimits[group.key] || rowLimit : list.length;
        const shown = list.slice(0, limit);
        const remaining = list.length - shown.length;

        return (
          <section
            key={group.key}
            className={`group-card ${group.tone} ${isCollapsed ? "is-collapsed" : ""}`}
          >
            <button
              type="button"
              className="group-head"
              onClick={() => onToggleGroup(group.key)}
              aria-expanded={!isCollapsed}
            >
              <span className="group-title-wrap">
                <span className="group-bar" />
                <span className="group-title">{group.title}</span>
                <span className="group-count">{list.length}</span>
              </span>
              <span className="group-right">
                <span className="group-hint">{group.hint}</span>
                <ChevronDown size={18} className="chevron" />
              </span>
            </button>

            {!isCollapsed && (
              <>
                <ColumnHeader />
                <div>
                  {shown.map((item) => (
                    <JobRow
                      key={item.id}
                      item={item}
                      people={people}
                      peopleMap={peopleMap}
                      today={today}
                      onOpenJob={onOpenJob}
                    />
                  ))}
                </div>
                {remaining > 0 && (
                  <button
                    type="button"
                    className="group-more"
                    onClick={() => onShowMore(group.key)}
                  >
                    Show {remaining} more in {group.title}
                  </button>
                )}
              </>
            )}
          </section>
        );
      })}
    </div>
  );
}
