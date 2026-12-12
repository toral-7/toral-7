import { useRef, useState } from "react";

const MOBILE = "(max-width: 760px)";

export default function ProjectWindow({ win, project, active, onClose, onFocus, onMove }) {
    const ref = useRef(null);
    const drag = useRef(null);
    const [dragging, setDragging] = useState(false);

    function onBarDown(e) {
        if (window.matchMedia(MOBILE).matches) return; // no dragging on phones
        if (e.target.closest("button")) return;
        drag.current = { dx: e.clientX - win.x, dy: e.clientY - win.y };
        e.currentTarget.setPointerCapture(e.pointerId);
        setDragging(true);
    }

    function onBarMove(e) {
        if (!drag.current) return;
        const w = ref.current ? ref.current.offsetWidth : 440;
        const x = Math.min(Math.max(e.clientX - drag.current.dx, 0), window.innerWidth - w);
        const y = Math.min(Math.max(e.clientY - drag.current.dy, 0), window.innerHeight - 44);
        onMove(win.id, x, y);
    }

    function onBarUp() {
        drag.current = null;
        setDragging(false);
    }

    const cls =
        "pit-window" +
        (active ? " pit-window--active" : "") +
        (dragging ? " pit-window--dragging" : "");

    return (
        <div
            ref={ref}
            className={cls}
            style={{ left: win.x, top: win.y, zIndex: 100 + win.z }}
            role="dialog"
            aria-label={project.name}
            onPointerDown={() => { if (!active) onFocus(win.id); }}
        >
            <div
                className="pit-window-bar"
                onPointerDown={onBarDown}
                onPointerMove={onBarMove}
                onPointerUp={onBarUp}
                onPointerCancel={onBarUp}
            >
                <span className="pit-window-title">{project.name}</span>
                <button
                    type="button"
                    className="pit-window-close"
                    aria-label="Close window"
                    onClick={() => onClose(win.id)}
                >
                    ✕
                </button>
            </div>

            <div className="pit-window-body">
                <p className="pit-window-impact">{project.impact}</p>
                <p className="pit-window-stack">{project.stack}</p>
                <p className="pit-window-desc">{project.description}</p>
                <div className="pit-window-links">
                    {project.links.length === 0 ? (
                        <span className="pit-window-muted">links coming soon</span>
                    ) : (
                        project.links.map((l) => (
                            <a key={l.href} href={l.href} target="_blank" rel="noreferrer">
                                {l.label}
                            </a>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}