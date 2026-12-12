import { useEffect, useRef, useState } from "react";
import { PASSWORD, UNLOCKED_NOTE } from "../secret.js";

const MAX_FAILS = 3;
const COOLDOWN_MS = 15000;

// Lives outside the component so closing the window doesn't reset the cooldown
// (a page reload does, which is fine for a game)
const guard = { fails: 0, until: 0 };

export default function ParcWindow({ unlocked, onUnlock, onClose }) {
    const [value, setValue] = useState("");
    const [msg, setMsg] = useState("");
    const [now, setNow] = useState(Date.now());
    const inputRef = useRef(null);

    const remaining = Math.max(0, Math.ceil((guard.until - now) / 1000));

    useEffect(() => {
        if (inputRef.current) inputRef.current.focus();
    }, []);

    useEffect(() => {
        if (unlocked) return;
        const id = setInterval(() => setNow(Date.now()), 500);
        return () => clearInterval(id);
    }, [unlocked]);

    function submit(e) {
        e.preventDefault();
        if (remaining > 0) return;

        if (value.trim().toLowerCase() === PASSWORD) {
            guard.fails = 0;
            setMsg("");
            onUnlock();
            return;
        }

        guard.fails += 1;
        setValue("");
        if (guard.fails >= MAX_FAILS) {
            guard.fails = 0;
            guard.until = Date.now() + COOLDOWN_MS;
            setNow(Date.now());
            setMsg("Access denied. Pit lane closed, try again shortly.");
        } else {
            setMsg(`Negative. ${MAX_FAILS - guard.fails} attempt(s) left.`);
        }
    }

    return (
        <div
            className="pit-window pit-window--active pit-parc"
            style={{ left: 140, top: 120, zIndex: 900 }}
            role="dialog"
            aria-label="Parc fermé"
        >
            <div className="pit-window-bar">
                <span className="pit-window-title">PARC FERMÉ</span>
                <button
                    type="button"
                    className="pit-window-close"
                    aria-label="Close window"
                    onClick={onClose}
                >
                    ✕
                </button>
            </div>

            <div className="pit-window-body">
                {unlocked ? (
                    UNLOCKED_NOTE.map((line, i) => <p key={i}>{line}</p>)
                ) : (
                    <>
                        <p>Restricted area. Enter the password.</p>
                        <p className="pit-parc-hint">Hint: the radio knows more than it says.</p>
                        <form className="pit-parc-form" onSubmit={submit}>
                            <input
                                ref={inputRef}
                                type="text"
                                value={value}
                                onChange={(e) => setValue(e.target.value)}
                                disabled={remaining > 0}
                                placeholder={remaining > 0 ? `locked, ${remaining}s` : "password"}
                                aria-label="Password"
                                autoComplete="off"
                                autoCapitalize="off"
                                autoCorrect="off"
                                spellCheck={false}
                            />
                            <button type="submit" disabled={remaining > 0}>enter</button>
                        </form>
                        <p className="pit-parc-msg" role="status">
                            {remaining > 0 ? `Pit lane closed. ${remaining}s remaining.` : msg}
                        </p>
                    </>
                )}
            </div>
        </div>
    );
}