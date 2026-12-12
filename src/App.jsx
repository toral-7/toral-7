import { useState, useEffect } from "react";
import Header from "./components/Header.jsx";
import TimingTower from "./components/TimingTower.jsx";
import Telemetry from "./components/Telemetry.jsx";
import Radio from "./components/Radio.jsx";
import Taskbar from "./components/Taskbar.jsx";
import ProjectWindow from "./components/ProjectWindow.jsx";
import ParcWindow from "./components/ParcWindow.jsx";
import Boot from "./components/Boot.jsx";
//import resumeUrl from "./assets/resume.pdf";
import { PROJECTS, SKILLS, EMAIL } from "./data.js";

const MAX_WINDOWS = 4;
const MOBILE = "(max-width: 760px)";
const BOOT_KEY = "pitwall-booted";

function shouldBoot() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    return sessionStorage.getItem(BOOT_KEY) !== "1";
  } catch {
    return true; // storage blocked: still play, just don't remember
  }
}

function navigate(target) {
  if (target === "timing") {
    const el = document.querySelector(".pit-tower");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  } else if (target === "radio") {
    const panel = document.querySelector(".pit-radio");
    if (panel) {
      panel.scrollIntoView({ behavior: "smooth", block: "center" });
      const input = panel.querySelector("input");
      if (input) input.focus({ preventScroll: true });
    }
  } else if (target === "resume") {
    window.open(resumeUrl, "_blank", "noopener");
  } else if (target === "contact") {
    window.location.href = "mailto:" + EMAIL;
  }
}

export default function App() {
  // each window: { id: project index, x, y, z }
  const [wins, setWins] = useState([]);
  const [booting, setBooting] = useState(shouldBoot);
  const [lockOpen, setLockOpen] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  const maxZ = wins.reduce((m, w) => Math.max(m, w.z), 0);
  const activeId = wins.find((w) => w.z === maxZ)?.id;

  function endBoot() {
    try {
      sessionStorage.setItem(BOOT_KEY, "1");
    } catch {
      /* ignore */
    }
    setBooting(false);
  }

  function reboot() {
    setWins([]);
    setLockOpen(false);
    setBooting(true);
  }

  function openProject(id) {
    setWins((prev) => {
      const top = prev.reduce((m, w) => Math.max(m, w.z), 0);
      if (prev.some((w) => w.id === id)) {
        return prev.map((w) => (w.id === id ? { ...w, z: top + 1 } : w));
      }
      const base = window.matchMedia(MOBILE).matches ? [] : prev; // one at a time on phones
      const n = base.length % 4;
      let list = [...base, { id, x: 60 + n * 32, y: 80 + n * 32, z: top + 1 }];
      if (list.length > MAX_WINDOWS) {
        const oldest = list.slice(0, -1).reduce((a, b) => (a.z < b.z ? a : b));
        list = list.filter((w) => w.id !== oldest.id);
      }
      return list;
    });
  }

  function focusWin(id) {
    setWins((prev) => {
      const top = prev.reduce((m, w) => Math.max(m, w.z), 0);
      return prev.map((w) => (w.id === id ? { ...w, z: top + 1 } : w));
    });
  }

  function closeWin(id) {
    setWins((prev) => prev.filter((w) => w.id !== id));
  }

  function moveWin(id, x, y) {
    setWins((prev) => prev.map((w) => (w.id === id ? { ...w, x, y } : w)));
  }

  // Esc closes the parc fermé window first, then the front-most project window
  useEffect(() => {
    function onKey(e) {
      if (e.key !== "Escape") return;
      if (lockOpen) {
        setLockOpen(false);
        return;
      }
      setWins((prev) => {
        if (!prev.length) return prev;
        const top = prev.reduce((a, b) => (a.z > b.z ? a : b));
        return prev.filter((w) => w.id !== top.id);
      });
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lockOpen]);

  return (
    <div className="pit-app">
      <Header />
      <main className="pit-grid">
        <TimingTower
          projects={PROJECTS}
          openIds={wins.map((w) => w.id)}
          onOpen={openProject}
          activeIndex={activeId ?? null}
        />
        <Telemetry skills={SKILLS} />
        <Radio
          projects={PROJECTS}
          skills={SKILLS}
          onOpen={openProject}
          onReboot={reboot}
        />
      </main>
      <Taskbar
        openWindows={wins.map((w) => ({ id: w.id, name: PROJECTS[w.id].name }))}
        activeId={activeId}
        onFocus={focusWin}
        onLock={() => setLockOpen(true)}
        unlocked={unlocked}
        onNav={navigate}
      />
      {wins.map((w) => (
        <ProjectWindow
          key={w.id}
          win={w}
          project={PROJECTS[w.id]}
          active={w.id === activeId}
          onClose={closeWin}
          onFocus={focusWin}
          onMove={moveWin}
        />
      ))}
      {lockOpen && (
        <ParcWindow
          unlocked={unlocked}
          onUnlock={() => setUnlocked(true)}
          onClose={() => setLockOpen(false)}
        />
      )}
      {booting && <Boot onDone={endBoot} />}
    </div>
  );
}