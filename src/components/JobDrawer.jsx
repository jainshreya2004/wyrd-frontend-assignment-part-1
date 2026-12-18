import { useEffect } from "react";
import { Copy, X } from "lucide-react";
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  STATUS_OPTIONS,
  formatLongDate,
  getAvatarColor,
  getDueLabel,
  sortItems,
} from "../utils.js";
import { StatusBadge } from "./JobList.jsx";

export default function JobDrawer({
  item,
  allItems,
  people,
  peopleMap,
  today,
  onClose,
  onCopyId,
  onUpdateStatus,
  onFilterClient,
  onFilterOwner,
  onOpenJob,
}) {
  useEffect(() => {
    function handleKey(e) {
      if (e.key === "Escape") onClose();
    }
    if (item) {
      window.addEventListener("keydown", handleKey);
    }
    return () => window.removeEventListener("keydown", handleKey);
  }, [item, onClose]);

  if (!item) return null;

  const due = getDueLabel(item, today);
  const related = sortItems(
    allItems.filter((other) => other.id !== item.id && other.brand === item.brand),
    "urgency",
    today
  ).slice(0, 5);

  return (
    <>
      <div className="drawer-overlay" onClick={onClose} />
      <aside className="drawer" aria-label="Job details" role="dialog" aria-modal="true">
        <div className="drawer-head">
          <span className="drawer-id">{item.id}</span>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close details">
            <X size={19} />
          </button>
        </div>

        <div className="drawer-body">
          <h2 className="drawer-title">{item.title}</h2>
          <div className="drawer-badges">
            <StatusBadge status={item.status} />
            <span className={`priority-badge ${item.priority}`}>
              {PRIORITY_LABELS[item.priority]} priority
            </span>
          </div>

          <div className="drawer-status-box">
            <span className="drawer-status-label">Update status</span>
            <div className="status-pills">
              {STATUS_OPTIONS.map((status) => (
                <button
                  key={status}
                  type="button"
                  className={`status-pick ${item.status === status ? "is-active" : ""}`}
                  onClick={() => onUpdateStatus(item.id, status)}
                >
                  {STATUS_LABELS[status]}
                </button>
              ))}
            </div>
          </div>

          <dl className="detail-list">
            <dt>Client</dt>
            <dd>{item.client}</dd>
            <dt>Brand</dt>
            <dd>{item.brand}</dd>
            <dt>Job type</dt>
            <dd>{item.type}</dd>
            <dt>Due date</dt>
            <dd className="tabular">
              {formatLongDate(item.due)}
              {item.status !== "done" && <span className={`due-main ${due.cls}`}> · {due.main}</span>}
            </dd>
          </dl>

          <div className="drawer-section">
            <h3>Assigned team</h3>
            {item.owners.map((code) => {
              const person = peopleMap[code];
              return (
                <div key={code} className="drawer-owner">
                  <div className="drawer-owner-info">
                    <span className={`avatar ${getAvatarColor(code, people)}`}>{code}</span>
                    <div>
                      <strong>{person ? person.name : code}</strong>
                      <span>{person ? person.role : "Team member"}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => onFilterOwner(code)}
                  >
                    View jobs
                  </button>
                </div>
              );
            })}
          </div>

          <div className="drawer-actions">
            <button type="button" className="btn-primary" onClick={() => onCopyId(item.id)}>
              <Copy size={15} />
              Copy job ID
            </button>
            <button
              type="button"
              className="btn-outline"
              onClick={() => onFilterClient(item.client)}
            >
              All {item.client}
            </button>
          </div>

          {related.length > 0 && (
            <div className="drawer-section">
              <h3>More for {item.brand}</h3>
              {related.map((other) => {
                const otherDue = getDueLabel(other, today);
                return (
                  <button
                    key={other.id}
                    type="button"
                    className="related-item"
                    onClick={() => onOpenJob(other.id)}
                  >
                    <div>
                      <strong>{other.title}</strong>
                      <span>
                        {other.id} · {STATUS_LABELS[other.status]}
                      </span>
                    </div>
                    <span className={`due-main ${otherDue.cls}`}>{otherDue.main}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
