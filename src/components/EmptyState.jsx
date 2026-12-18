import { Inbox, SearchX } from "lucide-react";

export default function EmptyState({ kind, onAction }) {
  if (kind === "empty") {
    return (
      <div className="empty-state">
        <div className="empty-icon">
          <Inbox size={28} />
        </div>
        <h2>No jobs yet</h2>
        <p>Once work is added for your clients, overdue items, blockers, and reviews will appear right at the top.</p>
        <button type="button" className="btn-primary" onClick={onAction}>
          Load normal data (50 jobs)
        </button>
      </div>
    );
  }

  return (
    <div className="empty-state">
      <div className="empty-icon">
        <SearchX size={26} />
      </div>
      <h2>No jobs match your filters</h2>
      <p>Try a different search term or clear one of the active filters to see more work.</p>
      <button type="button" className="btn-primary" onClick={onAction}>
        Clear all filters
      </button>
    </div>
  );
}
