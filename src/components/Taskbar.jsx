export default function Taskbar({ openWindows, activeId, onFocus, onLock, unlocked, onNav }) {
    return (
        <nav className="pit-taskbar" aria-label="Sections">
            <button type="button" onClick={() => onNav("timing")}>timing</button>
            <button type="button" onClick={() => onNav("radio")}>radio</button>
            <button type="button" onClick={() => onNav("resume")}>resume</button>
            <button type="button" onClick={() => onNav("contact")}>contact</button>
            <button
                type="button"
                className={unlocked ? "pit-task-unlocked" : ""}
                onClick={onLock}
            >
                {unlocked ? "🔓" : "🔒"} parc fermé
            </button>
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