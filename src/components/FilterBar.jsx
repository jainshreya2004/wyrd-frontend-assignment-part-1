import { Search, X } from "lucide-react";
import { PRIORITY_LABELS, STATUS_LABELS, VIEW_LABELS } from "../utils.js";

export default function FilterBar({
  clients,
  peopleMap,
  searchInputRef,
  searchQuery,
  activeView,
  selectedClient,
  selectedStatus,
  selectedPriority,
  selectedOwner,
  sortBy,
  onSearchChange,
  onClientChange,
  onStatusChange,
  onPriorityChange,
  onSortChange,
  onRemoveFilter,
  onClearAll,
}) {
  const chips = [];
  if (activeView !== "all") chips.push({ key: "view", label: `View: ${VIEW_LABELS[activeView]}` });
  if (selectedClient !== "all") chips.push({ key: "client", label: `Client: ${selectedClient}` });
  if (selectedStatus !== "all") chips.push({ key: "status", label: `Status: ${STATUS_LABELS[selectedStatus]}` });
  if (selectedPriority !== "all") chips.push({ key: "priority", label: `Priority: ${PRIORITY_LABELS[selectedPriority]}` });
  if (selectedOwner !== "all") {
    const ownerName = peopleMap[selectedOwner]?.name || selectedOwner;
    chips.push({ key: "owner", label: `Owner: ${ownerName}` });
  }
  if (searchQuery.trim() !== "") chips.push({ key: "search", label: `Search: "${searchQuery.trim()}"` });

  return (
    <>
      <section className="filter-bar" aria-label="Search and filters">
        <div className="search-wrap">
          <Search size={17} className="search-icon" />
          <input
            ref={searchInputRef}
            type="search"
            className="search-input"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search job, ID, client, or person..."
            aria-label="Search work items"
          />
          <kbd className="search-hint">/</kbd>
        </div>

        <div className="filter-selects">
          <select
            className="select"
            value={selectedClient}
            onChange={(e) => onClientChange(e.target.value)}
            aria-label="Filter by client"
          >
            <option value="all">All clients</option>
            {clients.map((client) => (
              <option key={client.name} value={client.name}>
                {client.name}
              </option>
            ))}
          </select>

          <select
            className="select"
            value={selectedStatus}
            onChange={(e) => onStatusChange(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="all">All statuses</option>
            <option value="blocked">Blocked</option>
            <option value="client_review">Client review</option>
            <option value="in_progress">In progress</option>
            <option value="todo">To do</option>
            <option value="done">Done</option>
          </select>

          <select
            className="select"
            value={selectedPriority}
            onChange={(e) => onPriorityChange(e.target.value)}
            aria-label="Filter by priority"
          >
            <option value="all">All priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="normal">Normal</option>
            <option value="low">Low</option>
          </select>

          <select
            className="select"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            aria-label="Sort items"
          >
            <option value="urgency">Sort: Urgency</option>
            <option value="due_asc">Sort: Due soonest</option>
            <option value="due_desc">Sort: Due latest</option>
            <option value="priority">Sort: Priority</option>
            <option value="client">Sort: Client</option>
          </select>

          {chips.length > 0 && (
            <button type="button" className="btn-ghost" onClick={onClearAll}>
              Clear filters
            </button>
          )}
        </div>
      </section>

      {chips.length > 0 && (
        <div className="chip-row">
          {chips.map((chip) => (
            <span key={chip.key} className="chip">
              {chip.label}
              <button
                type="button"
                onClick={() => onRemoveFilter(chip.key)}
                aria-label={`Remove ${chip.label}`}
              >
                <X size={13} />
              </button>
            </span>
          ))}
        </div>
      )}
    </>
  );
}
