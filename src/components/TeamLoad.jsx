import { getAvatarColor, getDaysDiff } from "../utils.js";

export default function TeamLoad({ items, people, today, selectedOwner, onToggleOwner }) {
  const activeItems = items.filter((i) => i.status !== "done");

  const stats = people
    .map((person) => {
      const assigned = activeItems.filter((i) => i.owners.includes(person.initials));
      const late = assigned.filter((i) => getDaysDiff(i.due, today) < 0).length;
      return { ...person, activeCount: assigned.length, lateCount: late };
    })
    .sort((a, b) => b.activeCount - a.activeCount || b.lateCount - a.lateCount);

  const maxLoad = Math.max(...stats.map((s) => s.activeCount), 1);
  const avgLoad = stats.length ? activeItems.length / stats.length : 0;

  return (
    <section className="team-card" aria-label="Team workload">
      <div className="team-head">
        <span className="team-title">Team load · active jobs per person</span>
        <span className="team-sub">Click someone to filter</span>
      </div>
      <div className="team-grid">
        {stats.map((person) => {
          const isHeavy = person.activeCount >= Math.max(10, avgLoad * 1.35);
          const isActive = selectedOwner === person.initials;
          const percent = Math.round((person.activeCount / maxLoad) * 100);
          return (
            <button
              key={person.initials}
              type="button"
              className={`member-card ${isActive ? "is-active" : ""} ${isHeavy ? "is-heavy" : ""}`}
              onClick={() => onToggleOwner(person.initials)}
              aria-pressed={isActive}
              title={`${person.name} (${person.role}) — ${person.activeCount} active, ${person.lateCount} late`}
            >
              <div className="member-top">
                <span className={`avatar ${getAvatarColor(person.initials, people)}`}>
                  {person.initials}
                </span>
                <div style={{ minWidth: 0 }}>
                  <span className="member-name">{person.name.split(" ")[0]}</span>
                  <span className="member-role">{person.role}</span>
                </div>
              </div>
              <div className="member-stats">
                <span className="member-count">{person.activeCount} active</span>
                {person.lateCount > 0 && <span className="member-late">{person.lateCount} late</span>}
              </div>
              <div className="member-bar">
                <div className="member-bar-fill" style={{ width: `${percent}%` }} />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
