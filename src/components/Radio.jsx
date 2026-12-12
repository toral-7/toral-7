import { useEffect, useRef, useState } from "react";
import { PROFILE, CONTACT } from "../data.js";
import { HIDDEN_FILE, HIDDEN_HINT } from "../secret.js";

const COMMANDS = [
    "help", "whoami", "projects", "open", "skills", "box",
    "ls", "cat", "decode", "reboot", "clear",
];
const MAX_LINES = 200;

const ok = (data) => ({ success: true, data });
const fail = (error) => ({ success: false, error });

function distance(a, b) {
    const m = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) m[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
            m[i][j] = Math.min(
                m[i - 1][j] + 1,
                m[i][j - 1] + 1,
                m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
            );
        }
    }
    return m[a.length][b.length];
}

function closest(word) {
    let best = null;
    let bestD = 3;
    for (const c of COMMANDS) {
        const d = distance(word, c);
        if (d < bestD) { best = c; bestD = d; }
    }
    return best;
}

function findProject(arg, projects) {
    if (!arg) return -1;
    if (/^\d+$/.test(arg)) {
        const n = parseInt(arg, 10) - 1;
        return n >= 0 && n < projects.length ? n : -1;
    }
    const a = arg.replace(/[^a-z0-9]/g, "");
    return projects.findIndex((p) => p.key === a || p.key.startsWith(a));
}

function runCommand(raw, ctx) {
    const { projects, skills, onOpen, onReboot } = ctx;
    const [name, ...rest] = raw.trim().split(/\s+/);
    const arg = rest.join(" ").toLowerCase();

    switch (name.toLowerCase()) {
        case "help":
            return ok([
                "Copy. Here's what's on the radio:",
                "  help        this list",
                "  whoami      who's driving",
                "  projects    the timing tower",
                "  open <x>    open a project: number or name",
                "  skills      telemetry",
                "  box         contact details",
                "  ls          list files",
                "  reboot      replay the start-up sequence",
                "  clear       clear the log",
                "(not everything is listed)",
            ]);

        case "whoami":
            return ok(["Copy that.", ...PROFILE]);

        case "projects":
            return ok([
                "Current running order:",
                ...projects.map((p, i) => `  P${i + 1}  ${p.name} (${p.key})`),
                "Try: open 1",
            ]);

        case "open": {
            if (!arg) return fail('Which one? Try "open 1" or "projects".');
            const idx = findProject(arg, projects);
            if (idx === -1) return fail(`Negative, no project called "${arg}". Try "projects".`);
            onOpen(idx);
            return ok([`Copy, opening ${projects[idx].name}.`]);
        }

        case "skills":
            return ok([
                "Telemetry readout:",
                ...skills.map((g) => `  ${g.group}: ${g.tags.join(", ")}`),
            ]);

        case "box":
            return ok(["Box, box. Reach me here:", ...CONTACT]);

        case "ls": {
            const files = ["projects/", "skills.txt", "box.txt"];
            const all = rest.includes("-a");
            return ok([(all ? [".", "..", HIDDEN_FILE, ...files] : files).join("  ")]);
        }

        case "cat": {
            if (!arg) return fail('cat what? Try "ls".');
            if (arg === HIDDEN_FILE) {
                return ok([HIDDEN_HINT, "Looks encoded. Try: decode <that text>"]);
            }
            if (arg === "skills.txt") return runCommand("skills", ctx);
            if (arg === "box.txt") return runCommand("box", ctx);
            return fail(`cat: ${arg}: no such file`);
        }

        case "decode": {
            if (!rest.length) return fail("decode what? Paste the encoded text after the command.");
            try {
                return ok([atob(rest.join(""))]);
            } catch {
                return fail("That doesn't decode. Check you copied all of it.");
            }
        }

        case "reboot":
            onReboot();
            return ok(["Copy, restarting the session."]);

        default: {
            const guess = closest(name.toLowerCase());
            return fail(
                guess
                    ? `Say again? "${name}" isn't on the radio. Did you mean "${guess}"?`
                    : `Say again? "${name}" isn't on the radio. Try "help".`
            );
        }
    }
}

export default function Radio({ projects, skills, onOpen, onReboot }) {
    const [log, setLog] = useState([
        { type: "sys", text: "radio check... OK" },
        { type: "sys", text: "type help, or just click around" },
    ]);
    const [value, setValue] = useState("");
    const inputRef = useRef(null);
    const logRef = useRef(null);
    const history = useRef([]);
    const histIdx = useRef(0);

    useEffect(() => {
        if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
    }, [log]);

    function push(lines) {
        setLog((prev) => [...prev, ...lines].slice(-MAX_LINES));
    }

    function submit() {
        const raw = value.trim();
        if (!raw) return;
        history.current.push(raw);
        histIdx.current = history.current.length;
        setValue("");

        if (raw.toLowerCase() === "clear") {
            setLog([]);
            return;
        }

        const res = runCommand(raw, { projects, skills, onOpen, onReboot });
        const out = res.success
            ? res.data.map((t) => ({ type: "out", text: t }))
            : [{ type: "err", text: res.error }];
        push([{ type: "in", text: "> " + raw }, ...out]);
    }

    function complete() {
        const v = value.toLowerCase();
        if (v.startsWith("open ")) {
            const a = v.slice(5).trim();
            const hit = projects.find((p) => p.key.startsWith(a));
            if (hit) setValue("open " + hit.key);
            return;
        }
        if (v.includes(" ")) return;
        const matches = COMMANDS.filter((c) => c.startsWith(v));
        if (matches.length === 1) {
            setValue(matches[0] + (matches[0] === "open" ? " " : ""));
        } else if (matches.length > 1) {
            push([{ type: "sys", text: matches.join("   ") }]);
        }
    }

    function onKeyDown(e) {
        if (e.key === "Enter") {
            e.preventDefault();
            submit();
        } else if (e.key === "Tab") {
            e.preventDefault();
            complete();
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            if (histIdx.current > 0) {
                histIdx.current -= 1;
                setValue(history.current[histIdx.current] || "");
            }
        } else if (e.key === "ArrowDown") {
            e.preventDefault();
            if (histIdx.current < history.current.length - 1) {
                histIdx.current += 1;
                setValue(history.current[histIdx.current]);
            } else {
                histIdx.current = history.current.length;
                setValue("");
            }
        }
    }

    return (
        <section
            className="pit-panel pit-radio"
            onClick={() => inputRef.current && inputRef.current.focus()}
        >
            <h2 className="pit-title">RADIO</h2>
            <div className="pit-log" ref={logRef}>
                {log.map((l, i) => (
                    <p className={"pit-" + l.type} key={i}>{l.text}</p>
                ))}
            </div>
            <div className="pit-prompt">
                <span className="pit-caret">&gt;</span>
                <input
                    ref={inputRef}
                    type="text"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    onKeyDown={onKeyDown}
                    placeholder="type help"
                    aria-label="Radio command input"
                    autoComplete="off"
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                />
            </div>
        </section>
    );
}