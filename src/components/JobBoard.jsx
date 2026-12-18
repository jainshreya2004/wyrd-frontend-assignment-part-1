import { PRIORITY_LABELS, getAvatarColor, getDaysDiff, getDueLabel } from "../utils.js";
import { StatusBadge } from "./JobList.jsx";

const COLUMNS = [
  { key: "overdue", title: "Overdue", tone: "danger", note: "Past due" },
  { key: "blocked", title: "Blocked", tone: "blocked", note: "Upcoming" },
  { key: "today", title: "Due today", tone: "progress", note: "Ship today" },
  { key: "review", title: "Client review", tone: "review", note: "Upcoming" },
  { key: "upcoming", title: "Upcoming", tone: "neutral", note: "On track" },
];

function getBoardColumn(item, today) {
  if (item.status === "done") return null;
  const diff = getDaysDiff(item.due, today);
  if (diff < 0) return "overdue";
  if (item.status === "blocked") return "blocked";
  if (diff === 0) return "today";
  if (item.status === "client_review") return "review";
  return "upcoming";
}

export default function JobBoard({ items, people, peopleMap, today, capRows, rowLimit, onOpenJob }) {
  const columns = {};
  COLUMNS.forEach((col) => {
    columns[col.key] = [];
  });

  items.forEach((item) => {
    const colKey = getBoardColumn(item, today);
    if (colKey) columns[colKey].push(item);
  });

  return (
    <div className="board" aria-label="Urgency board view">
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

            {shown.map((item) => {
              const due = getDueLabel(item, today);
              const isOverdue = getDaysDiff(item.due, today) < 0;
              const isBlocked = item.status === "blocked";
              const showPriority = item.priority === "urgent" || item.priority === "high";
              const ownerTitle = item.owners
                .map((code) => (peopleMap?.[code] ? `${peopleMap[code].name} (${peopleMap[code].role})` : code))
                .join(", ");

              return (
                <button
                  key={item.id}
                  type="button"
                  className={`board-card ${isOverdue ? "is-overdue" : ""} ${isBlocked ? "is-blocked" : ""}`}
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
                    <span className={`board-due ${due.cls}`}>{due.main}</span>
                  </div>

                  <div className="board-card-body">
                    <div className="board-card-title">{item.title}</div>
                    <div className="board-card-sub">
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
            })}

            {hiddenCount > 0 && (
              <div className="board-empty">+{hiddenCount} more (expand or filter)</div>
            )}
          </section>
        );
      })}
    </div>
  );
}
