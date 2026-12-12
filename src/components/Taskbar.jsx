const ITEMS = ["timing", "radio", "resume", "contact", "🔒 parc fermé"];

export default function Taskbar({ openWindows, activeId, onFocus }) {
    return (
        <nav className="pit-taskbar" aria-label="Sections">
            {ITEMS.map((label) => (
                <button type="button" key={label}>{label}</button>
            ))}
            {openWindows.length > 0 && <span className="pit-task-sep" aria-hidden="true" />}
            {openWindows.map((w) => (
                <button
                    type="button"
                    key={w.id}
                    className={"pit-task-open" + (w.id === activeId ? " pit-task-open--active" : "")}
                    onClick={() => onFocus(w.id)}
                >
                    {w.name}
                </button>
            ))}
        </nav>
    );
}