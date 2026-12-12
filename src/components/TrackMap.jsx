import { useEffect, useRef } from "react";
import * as THREE from "three";

// Original circuit shape (not a real track)
const TRACK_POINTS = [
    [-4.5, 0, -1], [-3, 0, -3.2], [0, 0, -3.6], [3, 0, -2.6], [4.8, 0, 0],
    [3.2, 0, 1.6], [1, 0, 0.9], [0, 0, 2.6], [-2, 0, 3.3], [-4, 0, 1.9],
];

// Stability first: skip 3D when WebGL is missing or the user prefers reduced motion
function canRun3D() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    try {
        const c = document.createElement("canvas");
        return !!(
            window.WebGLRenderingContext &&
            (c.getContext("webgl2") || c.getContext("webgl"))
        );
    } catch {
        return false;
    }
}

export default function TrackMap({ count, activeIndex }) {
    const mountRef = useRef(null);
    const activeRef = useRef(activeIndex);

    useEffect(() => {
        activeRef.current = activeIndex;
    }, [activeIndex]);

    useEffect(() => {
        const mount = mountRef.current;
        if (!mount || !canRun3D()) return;

        let renderer;
        try {
            renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        } catch {
            return; // fallback text stays visible
        }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        const canvas = renderer.domElement;
        mount.appendChild(canvas);
        mount.classList.add("pit-track--live");

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
        camera.position.set(0, 6.5, 7.5);

        // Floor grid
        const grid = new THREE.GridHelper(16, 16, 0x1d2a22, 0x1d2a22);
        grid.position.y = -0.1;
        grid.material.transparent = true;
        grid.material.opacity = 0.6;
        scene.add(grid);

        // Track: two stacked lines fake a soft glow
        const curve = new THREE.CatmullRomCurve3(
            TRACK_POINTS.map((p) => new THREE.Vector3(...p)),
            true
        );
        const trackGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(260));
        const glow = new THREE.LineLoop(
            trackGeo,
            new THREE.LineBasicMaterial({ color: 0x1f7a45 })
        );
        glow.position.y = -0.04;
        const line = new THREE.LineLoop(
            trackGeo,
            new THREE.LineBasicMaterial({ color: 0x3dff8a })
        );
        scene.add(glow, line);

        // Sector markers, one per project
        const markerGeo = new THREE.SphereGeometry(0.14, 16, 16);
        const markers = [];
        for (let i = 0; i < count; i++) {
            const m = new THREE.Mesh(
                markerGeo,
                new THREE.MeshBasicMaterial({ color: 0xb36bff })
            );
            m.position.copy(curve.getPointAt((i + 0.5) / count));
            m.position.y = 0.1;
            scene.add(m);
            markers.push(m);
        }

        // Lapping dot
        const lap = new THREE.Mesh(
            new THREE.SphereGeometry(0.1, 12, 12),
            new THREE.MeshBasicMaterial({ color: 0xffb020 })
        );
        scene.add(lap);

        // Camera state
        const clock = new THREE.Clock();
        const lookTarget = new THREE.Vector3();
        const desiredLook = new THREE.Vector3();
        const desiredPos = new THREE.Vector3();
        const camOffset = new THREE.Vector3(0, 6.5, 7.5);
        const off = new THREE.Vector3();
        const Y = new THREE.Vector3(0, 1, 0);
        let yaw = 0;
        let dragging = false;
        let lastX = 0;

        function onDown(e) {
            dragging = true;
            lastX = e.clientX;
            canvas.setPointerCapture(e.pointerId);
        }
        function onMove(e) {
            if (!dragging) return;
            yaw = Math.max(-0.9, Math.min(0.9, yaw + (e.clientX - lastX) * 0.01));
            lastX = e.clientX;
        }
        function onUp() {
            dragging = false;
        }
        canvas.addEventListener("pointerdown", onDown);
        canvas.addEventListener("pointermove", onMove);
        canvas.addEventListener("pointerup", onUp);
        canvas.addEventListener("pointercancel", onUp);

        function resize() {
            const w = mount.clientWidth;
            const h = mount.clientHeight;
            if (!w || !h) return;
            renderer.setSize(w, h, false);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
        }
        const ro = new ResizeObserver(resize);
        ro.observe(mount);
        resize();

        let raf = 0;
        function frame() {
            raf = requestAnimationFrame(frame);
            try {
                const t = clock.getElapsedTime();
                const a = activeRef.current;
                const hasActive = a !== null && a !== undefined && markers[a];

                if (hasActive) desiredLook.copy(markers[a].position).multiplyScalar(0.7);
                else desiredLook.set(0, 0, 0);
                lookTarget.lerp(desiredLook, 0.06);

                if (!dragging) yaw *= 0.94; // settle back after a drag
                off.copy(camOffset).applyAxisAngle(Y, yaw);
                desiredPos.copy(lookTarget).add(off);
                camera.position.lerp(desiredPos, 0.08);
                camera.lookAt(lookTarget);

                lap.position.copy(curve.getPointAt((t * 0.05) % 1));
                lap.position.y = 0.1;

                markers.forEach((m, i) => {
                    const target = i === a ? 1.9 : 1;
                    m.scale.setScalar(m.scale.x + (target - m.scale.x) * 0.12);
                    m.material.color.setHex(i === a ? 0x3dff8a : 0xb36bff);
                });

                renderer.render(scene, camera);
            } catch {
                // Stability first: switch the 3D layer off, dashboard keeps working
                cancelAnimationFrame(raf);
                canvas.style.display = "none";
                mount.classList.remove("pit-track--live");
            }
        }
        frame();

        return () => {
            cancelAnimationFrame(raf);
            ro.disconnect();
            scene.traverse((o) => {
                if (o.geometry) o.geometry.dispose();
                if (o.material) o.material.dispose();
            });
            renderer.dispose();
            canvas.remove();
            mount.classList.remove("pit-track--live");
        };
    }, [count]);

    return (
        <div className="pit-track" ref={mountRef}>
            <div className="pit-track-fallback">track map unavailable</div>
            <div className="pit-track-label">CIRCUIT · drag to rotate</div>
        </div>
    );
}