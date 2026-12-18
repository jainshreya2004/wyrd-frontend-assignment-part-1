import { AlertCircle, Ban, Clock, Eye } from "lucide-react";
import { getCounts, getDaysDiff } from "../utils.js";

export default function SummaryCards({ items, today, activeView, onToggleView }) {
  const counts = getCounts(items, today);
  const activeTotal = counts.active.length || 1;
  const totalJobs = items.length || 1;

  const oldestDays = counts.overdue.length
    ? Math.max(...counts.overdue.map((i) => Math.abs(getDaysDiff(i.due, today))))
    : 0;
  const blockedLate = counts.blocked.filter((i) => getDaysDiff(i.due, today) < 0).length;
  const todayHigh = counts.dueToday.filter((i) => i.priority === "urgent" || i.priority === "high").length;
  const reviewLate = counts.review.filter((i) => getDaysDiff(i.due, today) < 0).length;
  const reviewToday = counts.review.filter((i) => getDaysDiff(i.due, today) === 0).length;

  const cards = [
    {
      view: "overdue",
      tone: "danger",
      label: "Overdue",
      value: counts.overdue.length,
      share: counts.active.length ? Math.round((counts.overdue.length / activeTotal) * 100) : 0,
      note: counts.overdue.length ? `Oldest is ${oldestDays}d late` : "Nothing past due",
      icon: AlertCircle,
    },
    {
      view: "blocked",
      tone: "blocked",
      label: "Blocked",
      value: counts.blocked.length,
      share: counts.active.length ? Math.round((counts.blocked.length / activeTotal) * 100) : 0,
      note: counts.blocked.length
        ? blockedLate > 0
          ? `${blockedLate} also overdue`
          : "None overdue yet"
        : "No blockers",
      icon: Ban,
    },
    {
      view: "today",
      tone: "progress",
      label: "Due today",
      value: counts.dueToday.length,
      share: counts.active.length ? Math.round((counts.dueToday.length / activeTotal) * 100) : 0,
      note: counts.dueToday.length
        ? todayHigh > 0
          ? `${todayHigh} high priority`
          : "Normal or low priority"
        : "Clear for today",
      icon: Clock,
    },
    {
      view: "review",
      tone: "review",
      label: "Waiting on client",
      value: counts.review.length,
      share: counts.active.length ? Math.round((counts.review.length / activeTotal) * 100) : 0,
      note: counts.review.length
        ? [reviewLate ? `${reviewLate} late` : "", reviewToday ? `${reviewToday} today` : ""]
            .filter(Boolean)
            .join(" · ") || "All on schedule"
        : "No reviews waiting",
      icon: Eye,
    },
  ];

  // Stacked breakdown of every job (no double counting).
  const pulseParts = [
    { key: "overdue", label: "Overdue", count: counts.overdue.length },
    { key: "blocked", label: "Blocked", count: counts.blockedUpcoming.length },
    {
      key: "review",
      label: "Review",
      count: counts.active.filter((i) => i.status === "client_review" && getDaysDiff(i.due, today) >= 0).length,
    },
    {
      key: "progress",
      label: "In progress",
      count: counts.active.filter((i) => i.status === "in_progress" && getDaysDiff(i.due, today) >= 0).length,
    },
    {
      key: "todo",
      label: "To do",
      count: counts.active.filter((i) => i.status === "todo" && getDaysDiff(i.due, today) >= 0).length,
    },
    { key: "done", label: "Done", count: counts.done.length },
  ];

  return (
    <section className="summary-section" aria-label="Key counts">
      <div className="summary-grid">
        {cards.map((card) => {
          const Icon = card.icon;
          const isActive = activeView === card.view;
          return (
            <button
              key={card.view}
              type="button"
              className={`kpi-card ${card.tone} ${isActive ? "is-active" : ""}`}
              onClick={() => onToggleView(card.view)}
              aria-pressed={isActive}
            >
              <div className="kpi-top">
                <span className="kpi-label">{card.label}</span>
                <span className="kpi-icon">
                  <Icon size={16} />
                </span>
              </div>
              <div className="kpi-main">
                <span className="kpi-value">{card.value}</span>
                <span className="kpi-share">{card.share}% active</span>
              </div>
              <div className="kpi-track">
                <div className="kpi-fill" style={{ width: `${Math.min(100, card.share)}%` }} />
              </div>
              <span className="kpi-note">{card.note}</span>
            </button>
          );
        })}
      </div>

      {items.length > 0 && (
        <div className="pulse-card">
          <span className="pulse-title">All {items.length} jobs</span>
          <div className="pulse-bar" role="img" aria-label="Status distribution">
            {pulseParts.map(
              (part) =>
                part.count > 0 && (
                  <div
                    key={part.key}
                    className={`pulse-seg ${part.key}`}
                    style={{ width: `${(part.count / totalJobs) * 100}%` }}
                    title={`${part.label}: ${part.count}`}
                  />
                )
            )}
          </div>
          <div className="pulse-legend">
            {pulseParts.map((part) => (
              <span key={part.key} className="legend-item">
                <span className={`legend-dot ${part.key}`} />
                {part.label} <strong className="tabular">{part.count}</strong>
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
