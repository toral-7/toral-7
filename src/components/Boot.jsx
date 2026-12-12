import { useEffect, useRef, useState } from "react";

const LINES = [
    "telemetry link... OK",
    "loading timing tower... OK",
    "radio check... OK",
    "circuit map... OK",
];

export default function Boot({ onDone }) {
    const [shown, setShown] = useState(0);
    const [lights, setLights] = useState(0);
    const [out, setOut] = useState(false);
    const timers = useRef([]);
    const finished = useRef(false);

    function later(fn, ms) {
        timers.current.push(setTimeout(fn, ms));
    }

    function clearAll() {
        timers.current.forEach(clearTimeout);
        timers.current = [];
    }

    function finish(delay) {
        if (finished.current) return;
        finished.current = true;
        clearAll();
        setOut(true);
        later(onDone, delay);
    }

    useEffect(() => {
        finished.current = false;

        // check lines
        LINES.forEach((_, i) => later(() => setShown(i + 1), 250 * (i + 1)));
        // five red lights
        for (let i = 1; i <= 5; i++) later(() => setLights(i), 1200 + 350 * (i - 1));
        // lights out, then fade into the dashboard
        later(() => setLights(0), 3300);
        later(() => finish(400), 3600);

        function onKey() {
            finish(250);
        }
        window.addEventListener("keydown", onKey);
        return () => {
            clearAll();
            window.removeEventListener("keydown", onKey);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div
            className={"pit-boot" + (out ? " pit-boot--out" : "")}
            onPointerDown={() => finish(250)}
            role="dialog"
            aria-label="Starting up"
        >
            <div className="pit-boot-inner">
                <div className="pit-boot-lines">
                    {LINES.slice(0, shown).map((l) => (
                        <p key={l}>{l}</p>
                    ))}
                </div>
                <div className="pit-lights" aria-hidden="true">
                    {[1, 2, 3, 4, 5].map((n) => (
                        <span
                            key={n}
                            className={"pit-light" + (lights >= n ? " pit-light--on" : "")}
                        />
                    ))}
                </div>
            </div>
            <button
                type="button"
                className="pit-boot-skip"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => finish(250)}
            >
                skip
            </button>
        </div>
    );
}