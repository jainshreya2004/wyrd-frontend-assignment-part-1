import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import workData from "../data/work-items.json";
import peopleData from "../data/people-and-clients.json";
import Sidebar from "./components/Sidebar.jsx";
import TopBar from "./components/TopBar.jsx";
import SummaryCards from "./components/SummaryCards.jsx";
import TeamLoad from "./components/TeamLoad.jsx";
import FilterBar from "./components/FilterBar.jsx";
import JobList from "./components/JobList.jsx";
import JobBoard from "./components/JobBoard.jsx";
import JobDrawer from "./components/JobDrawer.jsx";
import EmptyState from "./components/EmptyState.jsx";
import {
  STATUS_LABELS,
  VIEW_LABELS,
  formatLongDate,
  getCounts,
  getDaysDiff,
  makeOverloadData,
  sortItems,
} from "./utils.js";

const OVERLOAD_ROW_LIMIT = 12;
const { today, items: baseItems } = workData;
const { people, clients } = peopleData;

export default function App() {
  const [items, setItems] = useState(baseItems);
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || "light");
  const [dataMode, setDataMode] = useState("normal");
  const [layoutMode, setLayoutMode] = useState(() =>
    window.location.hash === "#board" ? "board" : "list"
  );
  const [hasEdits, setHasEdits] = useState(false);

  const [activeView, setActiveView] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClient, setSelectedClient] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedPriority, setSelectedPriority] = useState("all");
  const [selectedOwner, setSelectedOwner] = useState("all");
  const [sortBy, setSortBy] = useState("urgency");

  const [collapsedGroups, setCollapsedGroups] = useState({ done: true });
  const [groupLimits, setGroupLimits] = useState({});
  const [overloadExpanded, setOverloadExpanded] = useState(false);

  const [selectedJobId, setSelectedJobId] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState("");

  const searchInputRef = useRef(null);
  const toastTimerRef = useRef(null);

  const peopleMap = useMemo(() => {
    const map = {};
    people.forEach((p) => {
      map[p.initials] = p;
    });
    return map;
  }, []);

  // Keep theme synced with root attribute and localStorage.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Keep layout mode reflected in URL hash so refreshing stays on Board or List.
  useEffect(() => {
    const targetHash = layoutMode === "board" ? "#board" : "";
    if (window.location.hash !== targetHash) {
      window.history.replaceState(
        null,
        "",
        targetHash || window.location.pathname + window.location.search
      );
    }
  }, [layoutMode]);

  // Keyboard shortcuts: "/" focuses search, "Esc" closes mobile menu.
  useEffect(() => {
    function handleKey(e) {
      if (e.key === "Escape") setMenuOpen(false);
      if (
        e.key === "/" &&
        document.activeElement.tagName !== "INPUT" &&
        document.activeElement.tagName !== "SELECT"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  function showToast(message) {
    setToast(message);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(""), 2000);
  }

  function clearFilters() {
    setActiveView("all");
    setSearchQuery("");
    setSelectedClient("all");
    setSelectedStatus("all");
    setSelectedPriority("all");
    setSelectedOwner("all");
  }

  function handleChangeDataMode(mode) {
    setDataMode(mode);
    setHasEdits(false);
    setOverloadExpanded(false);
    setGroupLimits({});
    setSelectedJobId(null);

    if (mode === "empty") {
      setItems([]);
      setCollapsedGroups({ done: true });
    } else if (mode === "overload") {
      setItems(makeOverloadData(baseItems, people));
      setCollapsedGroups({ later: true, done: true });
    } else {
      setItems(baseItems);
      setCollapsedGroups({ done: true });
    }
    clearFilters();
  }

  function handleResetEdits() {
    setItems(dataMode === "overload" ? makeOverloadData(baseItems, people) : baseItems);
    setHasEdits(false);
    showToast("Reset to original JSON data");
  }

  function handleUpdateStatus(jobId, newStatus) {
    setItems((prev) =>
      prev.map((item) => (item.id === jobId ? { ...item, status: newStatus } : item))
    );
    setHasEdits(true);
    showToast(`${jobId} marked ${STATUS_LABELS[newStatus]}`);
  }

  function handleCopyId(jobId) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(jobId).catch(() => {});
    }
    showToast(`Copied ${jobId}`);
  }

  function handleRemoveFilter(key) {
    if (key === "view") setActiveView("all");
    if (key === "client") setSelectedClient("all");
    if (key === "status") setSelectedStatus("all");
    if (key === "priority") setSelectedPriority("all");
    if (key === "owner") setSelectedOwner("all");
    if (key === "search") setSearchQuery("");
  }

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matches = items.filter((item) => {
      if (selectedClient !== "all" && item.client !== selectedClient) return false;
      if (selectedStatus !== "all" && item.status !== selectedStatus) return false;
      if (selectedPriority !== "all" && item.priority !== selectedPriority) return false;
      if (selectedOwner !== "all" && !item.owners.includes(selectedOwner)) return false;

      if (activeView === "attention" && !(item.status !== "done" && (getDaysDiff(item.due, today) < 0 || item.status === "blocked"))) return false;
      if (activeView === "overdue" && !(item.status !== "done" && getDaysDiff(item.due, today) < 0)) return false;
      if (activeView === "blocked" && item.status !== "blocked") return false;
      if (activeView === "today" && !(item.status !== "done" && getDaysDiff(item.due, today) === 0)) return false;
      if (activeView === "review" && item.status !== "client_review") return false;
      if (activeView === "done" && item.status !== "done") return false;

      if (q) {
        const ownerText = item.owners
          .map((code) => `${code} ${peopleMap[code]?.name || ""}`)
          .join(" ");
        const haystack = `${item.id} ${item.title} ${item.client} ${item.brand} ${item.type} ${STATUS_LABELS[item.status]} ${item.priority} ${ownerText}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    return sortItems(matches, sortBy, today);
  }, [
    items,
    selectedClient,
    selectedStatus,
    selectedPriority,
    selectedOwner,
    activeView,
    searchQuery,
    sortBy,
    peopleMap,
  ]);

  const counts = getCounts(items, today);
  const selectedJob = items.find((i) => i.id === selectedJobId) || null;
  const capRows = dataMode === "overload" && !overloadExpanded;

  const pageTitle =
    selectedClient !== "all" && activeView !== "all"
      ? `${selectedClient} · ${VIEW_LABELS[activeView]}`
      : selectedClient !== "all"
        ? selectedClient
        : VIEW_LABELS[activeView];

  return (
    <div className="app">
      <Sidebar
        items={items}
        clients={clients}
        today={today}
        activeView={activeView}
        selectedClient={selectedClient}
        isOpen={menuOpen}
        onSelectView={(view) => {
          setActiveView(view);
          setSelectedClient("all");
          setSelectedStatus("all");
          setMenuOpen(false);
        }}
        onSelectClient={(clientName) => {
          setSelectedClient((prev) => (prev === clientName ? "all" : clientName));
          setActiveView("all");
          setMenuOpen(false);
        }}
        onResetHome={() => {
          clearFilters();
          setMenuOpen(false);
        }}
        onClose={() => setMenuOpen(false)}
      />

      <div className="main-wrap">
        <TopBar
          title={pageTitle}
          layoutMode={layoutMode}
          dataMode={dataMode}
          theme={theme}
          onOpenMenu={() => setMenuOpen(true)}
          onChangeLayout={setLayoutMode}
          onChangeDataMode={handleChangeDataMode}
          onToggleTheme={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
        />

        <main className="main">
          <section className="page-head">
            <div>
              <h1>{pageTitle}</h1>
              <p className="subtitle">
                {dataMode === "empty"
                  ? "No jobs in this workspace yet"
                  : `${counts.active.length} active · ${counts.overdue.length} overdue · ${counts.blocked.length} blocked · ${counts.done.length} done`}
              </p>
            </div>
            <div className="head-right">
              {hasEdits && (
                <button type="button" className="reset-pill" onClick={handleResetEdits}>
                  <RotateCcw size={14} />
                  Reset changes
                </button>
              )}
              <span className="head-date">Today: {formatLongDate(today)}</span>
            </div>
          </section>

          <SummaryCards
            items={items}
            today={today}
            activeView={activeView}
            onToggleView={(view) => {
              setActiveView((prev) => (prev === view ? "all" : view));
              setSelectedStatus("all");
            }}
          />

          {dataMode !== "empty" && (
            <>
              <TeamLoad
                items={items}
                people={people}
                today={today}
                selectedOwner={selectedOwner}
                onToggleOwner={(code) =>
                  setSelectedOwner((prev) => (prev === code ? "all" : code))
                }
              />

              <FilterBar
                clients={clients}
                peopleMap={peopleMap}
                searchInputRef={searchInputRef}
                searchQuery={searchQuery}
                activeView={activeView}
                selectedClient={selectedClient}
                selectedStatus={selectedStatus}
                selectedPriority={selectedPriority}
                selectedOwner={selectedOwner}
                sortBy={sortBy}
                onSearchChange={setSearchQuery}
                onClientChange={setSelectedClient}
                onStatusChange={(val) => {
                  setSelectedStatus(val);
                  if (val !== "all") setActiveView("all");
                }}
                onPriorityChange={setSelectedPriority}
                onSortChange={setSortBy}
                onRemoveFilter={handleRemoveFilter}
                onClearAll={clearFilters}
              />

              {dataMode === "overload" && (
                <div className="overload-banner">
                  <div className="overload-text">
                    <AlertTriangle size={18} className="overload-icon" />
                    <span>
                      <strong>High load ({items.length} jobs):</strong>{" "}
                      {overloadExpanded
                        ? "All sections are expanded."
                        : `Showing up to ${OVERLOAD_ROW_LIMIT} jobs per section so urgent work stays readable.`}
                    </span>
                  </div>
                  <div className="overload-actions">
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => {
                        const next = !overloadExpanded;
                        setOverloadExpanded(next);
                        setCollapsedGroups(next ? {} : { later: true, done: true });
                        if (!next) setGroupLimits({});
                      }}
                    >
                      {overloadExpanded ? "Compact view" : "Expand all"}
                    </button>
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => {
                        setActiveView("overdue");
                        setSelectedStatus("all");
                        setOverloadExpanded(true);
                      }}
                    >
                      Overdue only
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {dataMode === "empty" || items.length === 0 ? (
            <EmptyState kind="empty" onAction={() => handleChangeDataMode("normal")} />
          ) : filteredItems.length === 0 ? (
            <EmptyState kind="nomatch" onAction={clearFilters} />
          ) : layoutMode === "board" ? (
            <JobBoard
              items={filteredItems}
              people={people}
              peopleMap={peopleMap}
              today={today}
              activeView={activeView}
              selectedStatus={selectedStatus}
              searchQuery={searchQuery}
              doneCollapsed={!!collapsedGroups.done}
              capRows={capRows}
              rowLimit={OVERLOAD_ROW_LIMIT}
              onToggleDone={() =>
                setCollapsedGroups((prev) => ({ ...prev, done: !prev.done }))
              }
              onOpenJob={setSelectedJobId}
            />
          ) : (
            <JobList
              items={filteredItems}
              people={people}
              peopleMap={peopleMap}
              today={today}
              sortBy={sortBy}
              activeView={activeView}
              selectedStatus={selectedStatus}
              searchQuery={searchQuery}
              collapsedGroups={collapsedGroups}
              groupLimits={groupLimits}
              capRows={capRows}
              rowLimit={OVERLOAD_ROW_LIMIT}
              onToggleGroup={(key) =>
                setCollapsedGroups((prev) => ({ ...prev, [key]: !prev[key] }))
              }
              onShowMore={(key) =>
                setGroupLimits((prev) => ({ ...prev, [key]: items.length }))
              }
              onOpenJob={setSelectedJobId}
            />
          )}
        </main>
      </div>

      <JobDrawer
        item={selectedJob}
        allItems={items}
        people={people}
        peopleMap={peopleMap}
        today={today}
        onClose={() => setSelectedJobId(null)}
        onCopyId={handleCopyId}
        onUpdateStatus={handleUpdateStatus}
        onFilterClient={(clientName) => {
          setSelectedClient(clientName);
          setActiveView("all");
          setSelectedJobId(null);
        }}
        onFilterOwner={(code) => {
          setSelectedOwner(code);
          setActiveView("all");
          setSelectedJobId(null);
        }}
        onOpenJob={setSelectedJobId}
      />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
