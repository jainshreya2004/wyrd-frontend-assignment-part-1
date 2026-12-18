import {
  AlertCircle,
  Ban,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  Flame,
  Layers,
  X,
} from "lucide-react";
import { formatLongDate, getCounts, getDaysDiff } from "../utils.js";

export default function Sidebar({
  items,
  clients,
  today,
  activeView,
  selectedClient,
  isOpen,
  onSelectView,
  onSelectClient,
  onResetHome,
  onClose,
}) {
  const counts = getCounts(items, today);

  const views = [
    { key: "all", label: "All work", count: counts.active.length, icon: Layers, tone: "" },
    { key: "attention", label: "Needs attention", count: counts.attention.length, icon: Flame, tone: "danger" },
    { key: "overdue", label: "Overdue", count: counts.overdue.length, icon: AlertCircle, tone: "danger" },
    { key: "blocked", label: "Blocked", count: counts.blocked.length, icon: Ban, tone: "blocked" },
    { key: "today", label: "Due today", count: counts.dueToday.length, icon: Clock, tone: "progress" },
    { key: "review", label: "Client review", count: counts.review.length, icon: Eye, tone: "review" },
    { key: "done", label: "Completed", count: counts.done.length, icon: CheckCircle2, tone: "done" },
  ];

  return (
    <>
      <div className={`sidebar-overlay ${isOpen ? "is-open" : ""}`} onClick={onClose} />
      <aside className={`sidebar ${isOpen ? "is-open" : ""}`} aria-label="Workspace navigation">
        <div className="sidebar-top">
          <button type="button" className="brand" onClick={onResetHome}>
            <span className="brand-mark" aria-hidden="true">W</span>
            <span>
              Workspace
              <span className="brand-sub">Production tracker</span>
            </span>
          </button>
          <button type="button" className="icon-btn mobile-only" onClick={onClose} aria-label="Close menu">
            <X size={19} />
          </button>
        </div>

        <nav className="nav">
          <p className="nav-heading">Views</p>
          {views.map((view) => {
            const Icon = view.icon;
            const isActive = activeView === view.key && selectedClient === "all";
            return (
              <button
                key={view.key}
                type="button"
                className={`nav-item ${isActive ? "is-active" : ""}`}
                onClick={() => onSelectView(view.key)}
              >
                <span className="nav-item-label">
                  <Icon size={16} className={`nav-icon ${isActive ? "" : view.tone}`} />
                  <span>{view.label}</span>
                </span>
                <span className="nav-count">{view.count}</span>
              </button>
            );
          })}

          <p className="nav-heading">Clients</p>
          {clients.map((client) => {
            const active = items.filter((i) => i.client === client.name && i.status !== "done");
            const late = active.filter((i) => getDaysDiff(i.due, today) < 0).length;
            const isActive = selectedClient === client.name;
            return (
              <button
                key={client.name}
                type="button"
                className={`nav-item ${isActive ? "is-active" : ""}`}
                onClick={() => onSelectClient(client.name)}
              >
                <span className="nav-item-label">{client.name}</span>
                <span className="nav-meta">
                  {late > 0 && (
                    <span className="nav-late-pill" title={`${late} overdue`}>
                      {late} late
                    </span>
                  )}
                  <span className="nav-count">{active.length}</span>
                </span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-foot">
          <div className="today-card">
            <Calendar size={18} className="today-card-icon" />
            <div>
              <span className="today-label">Today</span>
              <span className="today-date">{formatLongDate(today)}</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
