import { useState } from "react";

export default function Radio() {
    const [log] = useState([
        "radio check... OK",
        "type help, or just click around",
    ]);

    return (
        <section className="pit-panel pit-radio">
            <h2 className="pit-title">RADIO</h2>
            <div className="pit-log">
                {log.map((line, i) => (
                    <p className="pit-sys" key={i}>{line}</p>
                ))}
            </div>
            <div className="pit-prompt">
                <span className="pit-caret">&gt;</span>
                <input
                    type="text"
                    disabled
                    placeholder="radio comes online in stage 3"
                    aria-label="Radio command input"
                />
            </div>
        </section>
    );
}