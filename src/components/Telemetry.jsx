export default function Telemetry({ skills }) {
    return (
        <section className="pit-panel pit-telemetry">
            <h2 className="pit-title">TELEMETRY</h2>
            {skills.map((g) => (
                <div className="pit-group" key={g.group}>
                    <div className="pit-group-name">{g.group}</div>
                    <div className="pit-tags">
                        {g.tags.map((t) => (
                            <span className="pit-tag" key={t}>{t}</span>
                        ))}
                    </div>
                </div>
            ))}
        </section>
    );
}