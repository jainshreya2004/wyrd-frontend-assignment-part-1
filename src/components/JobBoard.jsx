import { ChevronDown } from "lucide-react";
import {
  PRIORITY_LABELS,
  formatLongDate,
  getAvatarColor,
  getDaysDiff,
  getDueLabel,
} from "../utils.js";
import { StatusBadge } from "./JobList.jsx";

const COLUMNS = [
  { key: "overdue", title: "Overdue", tone: "danger", note: "Past due" },
  { key: "blocked", title: "Blocked", tone: "blocked", note: "Upcoming" },
  { key: "today", title: "Due today", tone: "progress", note: "Ship today" },
  { key: "review", title: "Client review", tone: "review", note: "Upcoming" },
  { key: "upcoming", title: "Upcoming", tone: "neutral", note: "On track" },
];

function getBoardColumn(item, today) {
  if (item.status === "done") return "done";
  const diff = getDaysDiff(item.due, today);
  if (diff < 0) return "overdue";
  if (item.status === "blocked") return "blocked";
  if (diff === 0) return "today";
  if (item.status === "client_review") return "review";
  return "upcoming";
}

function BoardCard({ item, people, peopleMap, today, onOpenJob }) {
  const due = getDueLabel(item, today);
  const isDone = item.status === "done";
  const isOverdue = !isDone && getDaysDiff(item.due, today) < 0;
  const isBlocked = item.status === "blocked";
  const showPriority = item.priority === "urgent" || item.priority === "high";
  const ownerTitle = item.owners
    .map((code) => (peopleMap?.[code] ? `${peopleMap[code].name} (${peopleMap[code].role})` : code))
    .join(", ");

  return (
    <button
      type="button"
      className={`board-card ${isOverdue ? "is-overdue" : ""} ${isBlocked ? "is-blocked" : ""} ${isDone ? "is-done" : ""}`}
      onClick={() => onOpenJob(item.id)}
    >
      <div className="board-card-top">
        <span className="board-meta-left">
          <span className="job-id">{item.id}</span>
          {showPriority && (
            <span className={`board-priority ${item.priority}`}>
              {PRIORITY_LABELS[item.priority]}
            </span>
          )}
        </span>
        <span className={`board-due ${due.cls}`} title={formatLongDate(item.due)}>
          {due.main}
        </span>
      </div>

      <div className="board-card-body">
        <div className="board-card-title">{item.title}</div>
        <div className="board-card-sub" title={`${item.client} / ${item.brand} · ${item.type}`}>
          {item.brand} · {item.type}
        </div>
      </div>

      <div className="board-card-foot">
        <div className="avatar-stack" title={ownerTitle}>
          {item.owners.map((code) => (
            <span key={code} className={`avatar ${getAvatarColor(code, people)}`}>
              {code}
            </span>
          ))}
        </div>
        <StatusBadge status={item.status} />
      </div>
    </button>
  );
}

export default function JobBoard({
  items,
  people,
  peopleMap,
  today,
  activeView,
  selectedStatus,
  searchQuery,
  doneCollapsed,
  capRows,
  rowLimit,
  onToggleDone,
  onOpenJob,
}) {
  const columns = { done: [] };
  COLUMNS.forEach((col) => {
    columns[col.key] = [];
  });

  items.forEach((item) => {
    columns[getBoardColumn(item, today)].push(item);
  });

  const onlyDone = activeView === "done" || selectedStatus === "done";
  const doneItems = columns.done;
  const expandDone = onlyDone || !doneCollapsed || searchQuery.trim() !== "";
  const shownDone = capRows && !onlyDone ? doneItems.slice(0, rowLimit) : doneItems;
  const hiddenDone = doneItems.length - shownDone.length;

  return (
    <div className="board-wrap" aria-label="Urgency board view">
      {!onlyDone && (
        <div className="board">
          {COLUMNS.map((col) => {
            const list = columns[col.key];
            const shown = capRows ? list.slice(0, rowLimit) : list;
            const hiddenCount = list.length - shown.length;

            return (
              <section key={col.key} className="board-col">
                <div className="board-col-head">
                  <span className="board-col-title">
                    <span className={`board-dot ${col.tone}`} />
                    <span>{col.title}</span>
                  </span>
                  <span className="board-count" title={`${list.length} ${col.note.toLowerCase()} jobs`}>
                    {list.length}
                  </span>
                </div>

                {shown.length === 0 && <div className="board-empty">No jobs here</div>}

                {shown.map((item) => (
                  <BoardCard
                    key={item.id}
                    item={item}
                    people={people}
                    peopleMap={peopleMap}
                    today={today}
                    onOpenJob={onOpenJob}
                  />
                ))}

                {hiddenCount > 0 && (
                  <div className="board-empty">+{hiddenCount} more (expand or filter)</div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {doneItems.length > 0 && (
        <section className={`group-card done board-done ${!expandDone ? "is-collapsed" : ""}`}>
          {onlyDone ? (
            <div className="group-head">
              <span className="group-title-wrap">
                <span className="group-bar" />
                <span className="group-title">Completed</span>
                <span className="group-count">{doneItems.length}</span>
              </span>
              <span className="group-hint">Finished jobs</span>
            </div>
          ) : (
            <button
              type="button"
              className="group-head"
              onClick={onToggleDone}
              aria-expanded={expandDone}
            >
              <span className="group-title-wrap">
                <span className="group-bar" />
                <span className="group-title">Done</span>
                <span className="group-count">{doneItems.length}</span>
              </span>
              <span className="group-right">
                <span className="group-hint">Completed jobs</span>
                <ChevronDown size={18} className="chevron" />
              </span>
            </button>
          )}

          {expandDone && (
            <div className="board-done-grid">
              {shownDone.map((item) => (
                <BoardCard
                  key={item.id}
                  item={item}
                  people={people}
                  peopleMap={peopleMap}
                  today={today}
                  onOpenJob={onOpenJob}
                />
              ))}
              {hiddenDone > 0 && (
                <div className="board-empty">+{hiddenDone} more (expand or filter)</div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
