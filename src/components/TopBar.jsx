import { ChevronRight, Columns3, List, Menu, Moon, Sun } from "lucide-react";

const DATA_MODES = [
  { key: "normal", label: "Normal" },
  { key: "empty", label: "Empty" },
  { key: "overload", label: "5× Load" },
];

export default function TopBar({
  title,
  layoutMode,
  dataMode,
  theme,
  onOpenMenu,
  onChangeLayout,
  onChangeDataMode,
  onToggleTheme,
}) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button type="button" className="icon-btn mobile-only" onClick={onOpenMenu} aria-label="Open menu">
          <Menu size={19} />
        </button>
        <div className="breadcrumb">
          <span>Production</span>
          <ChevronRight size={14} className="sep" />
          <strong>{title}</strong>
        </div>
      </div>

      <div className="topbar-right">
        <div className="segmented view-toggle" role="group" aria-label="View layout">
          <button
            type="button"
            className={`seg-btn ${layoutMode === "list" ? "is-active" : ""}`}
            onClick={() => onChangeLayout("list")}
            title="Grouped list view"
            aria-label="List view"
          >
            <List size={15} />
            <span className="hide-xs">List</span>
          </button>
          <button
            type="button"
            className={`seg-btn ${layoutMode === "board" ? "is-active" : ""}`}
            onClick={() => onChangeLayout("board")}
            title="Urgency board view"
            aria-label="Board view"
          >
            <Columns3 size={15} />
            <span className="hide-xs">Board</span>
          </button>
        </div>

        <div className="segmented data-toggle" role="group" aria-label="Dataset mode">
          <span className="seg-label">Data:</span>
          {DATA_MODES.map((mode) => (
            <button
              key={mode.key}
              type="button"
              className={`seg-btn ${dataMode === mode.key ? "is-active" : ""}`}
              onClick={() => onChangeDataMode(mode.key)}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="icon-btn theme-btn"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}
