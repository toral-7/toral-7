import TrackMap from "./TrackMap.jsx";

export default function TimingTower({ projects, openIds, onOpen, activeIndex }) {
    return (
        <section className="pit-panel pit-tower">
            <h2 className="pit-title">TIMING TOWER</h2>
            <ol className="pit-rows">
                {projects.map((p, i) => (
                    <li
                        className={"pit-row" + (openIds.includes(i) ? " pit-row--open" : "")}
                        key={p.name}
                        role="button"
                        tabIndex={0}
                        onClick={() => onOpen(i)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                onOpen(i);
                            }
                        }}
                    >
                        <div className="pit-pos">P{i + 1}</div>
                        <div>
                            <div className="pit-name">{p.name}</div>
                            <div className="pit-impact">{p.impact}</div>
                            <div className="pit-stack">{p.stack}</div>
                        </div>
                    </li>
                ))}
            </ol>
            <TrackMap count={projects.length} activeIndex={activeIndex} />
        </section>
    );
}