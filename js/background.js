window.BG_MODE = "normal";

const canvas = document.getElementById("background");
const ctx = canvas.getContext("2d");

let width, height, dpr;

const mouse = { x: 0, y: 0, active: false };

// ===== Camera (efeito viagem) =====
const camera = { x: 0, y: 0, z: 1, tx: 0, ty: 0, tz: 1 };
const lerp = (a, b, t) => a + (b - a) * t;

// ===== Config (denso) =====
const CONFIG = {
    particleCount: 130,
    maxLinkDist: 180,
    mouseRadius: 220,
    baseSpeed: 0.45,
    friction: 0.99,
    bounce: 0.9,
    lineAlpha: 0.28,
    coreOrbitRadius: 190,
    coreOrbitSpeed: 0.008,
    coreCount: 220,
    coreRadius: 260,
    coreSpeed: 0.18,
    coreMouseRadius: 160,
    coreMouseForce: 1.25

};

const particles = [];
window.particlesRef = particles;

function resize() {
    dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    width = canvas.width = Math.floor(window.innerWidth * dpr);
    height = canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
}
window.addEventListener("resize", resize);
resize();

const rand = (min, max) => Math.random() * (max - min) + min;

function initParticles() {
    particles.length = 0;
    for (let i = 0; i < CONFIG.particleCount; i++) {
        const r = rand(2.2, 3.8) * dpr;
        particles.push({
            x: rand(r, width - r),
            y: rand(r, height - r),
            vx: rand(-CONFIG.baseSpeed, CONFIG.baseSpeed) * dpr,
            vy: rand(-CONFIG.baseSpeed, CONFIG.baseSpeed) * dpr,
            r,
            mass: rand(0.8, 1.6),
            pulse: rand(0, Math.PI * 2),
            orbitA: rand(0, Math.PI * 2) // ângulo pra órbita no núcleo
        });
    }
}
initParticles();

function initCoreSpores() {
    particles.length = 0;

    const cx = width * 0.5;
    const cy = height * 0.5;
    const R = CONFIG.coreRadius * dpr;

    for (let i = 0; i < CONFIG.coreCount; i++) {
        const r = rand(0.9, 1.8) * dpr; // 👈 bem pequeno
        const a = rand(0, Math.PI * 2);
        const rr = Math.sqrt(Math.random()) * R;

        const x = cx + Math.cos(a) * rr;
        const y = cy + Math.sin(a) * rr;

        particles.push({
            x, y,
            vx: rand(-CONFIG.coreSpeed, CONFIG.coreSpeed) * dpr,
            vy: rand(-CONFIG.coreSpeed, CONFIG.coreSpeed) * dpr,
            r,
            pulse: rand(0, Math.PI * 2),
            mass: rand(0.6, 1.2)
        });
    }

    window.particlesRef = particles;
}


window.addEventListener("mousemove", (e) => {
    mouse.active = true;
    mouse.x = e.clientX * dpr;
    mouse.y = e.clientY * dpr;
});
window.addEventListener("mouseleave", () => (mouse.active = false));

function drawBackground() {
    ctx.fillStyle =
        window.BG_MODE === "core"
            ? "rgba(5, 6, 10, 0.45)"
            : "rgba(7, 10, 18, 0.25)";

    ctx.fillRect(0, 0, width, height);

    const g = ctx.createRadialGradient(
        width * 0.3, height * 0.3, 0,
        width * 0.3, height * 0.3,
        Math.max(width, height)
    );

    if (window.BG_MODE === "core") {
        g.addColorStop(0, "rgba(130, 120, 255, 0.10)");
        g.addColorStop(0.5, "rgba(100, 80, 200, 0.06)");
    } else {
        g.addColorStop(0, "rgba(130, 120, 255, 0.18)");
        g.addColorStop(0.5, "rgba(100, 80, 200, 0.10)");
    }

    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
}

function updateParticle(p) {
  // ===== CORE MODE: esporos soltos + interação =====
  if (window.BG_MODE === "core") {
    const cx = width * 0.5;
    const cy = height * 0.5;

    p.vx *= 0.985;
    p.vy *= 0.985;

    const dxC = cx - p.x;
    const dyC = cy - p.y;
    p.vx += dxC * 0.00002;
    p.vy += dyC * 0.00002;

    p.vx += (-dyC) * 0.000003;
    p.vy += ( dxC) * 0.000003;

    if (mouse.active) {
      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;

      const mr = CONFIG.coreMouseRadius * dpr;
      if (dist < mr) {
        const force = (1 - dist / mr) * CONFIG.coreMouseForce;
        p.vx += (dx / dist) * force * 0.55;
        p.vy += (dy / dist) * force * 0.55;
      }
    }

    p.x += p.vx;
    p.y += p.vy;

    
    const R = CONFIG.coreRadius * dpr;
    const dx = p.x - cx;
    const dy = p.y - cy;
    const dist = Math.sqrt(dx * dx + dy * dy) || 1;

    if (dist > R) {
      const k = (dist - R) / dist;
      p.x -= dx * k;
      p.y -= dy * k;
      p.vx *= 0.75;
      p.vy *= 0.75;
    }

    return;
  }

  // ===== NORMAL MODE (teia) =====
  if (mouse.active) {
    const dx = p.x - mouse.x;
    const dy = p.y - mouse.y;
    const dist = Math.sqrt(dx * dx + dy * dy) || 1;

    if (dist < CONFIG.mouseRadius * dpr) {
      const force = 1 - dist / (CONFIG.mouseRadius * dpr);
      p.vx += (dx / dist) * force * 0.8 * p.mass;
      p.vy += (dy / dist) * force * 0.8 * p.mass;
    }
  }

  p.vx *= CONFIG.friction;
  p.vy *= CONFIG.friction;

  p.x += p.vx;
  p.y += p.vy;

  if (p.x < p.r || p.x > width - p.r) p.vx *= -CONFIG.bounce;
  if (p.y < p.r || p.y > height - p.r) p.vy *= -CONFIG.bounce;
}


function drawLinks() {
    if (window.BG_MODE === "core") return;

    const maxD = CONFIG.maxLinkDist * dpr;

    for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
            const b = particles[j];

            const dx = a.x - b.x;
            const dy = a.y - b.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < maxD) {
                const alpha = (1 - dist / maxD) * CONFIG.lineAlpha;
                ctx.lineWidth = 1.2 * dpr;
                ctx.strokeStyle = `rgba(140, 120, 255, ${alpha})`;
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();
            }
        }
    }
}

function drawParticles() {
  for (const p of particles) {
    p.pulse += 0.04;
    const glow = (Math.sin(p.pulse) + 1) * 0.5;

    if (window.BG_MODE === "core") {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (2.2 + glow * 1.2), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(180, 170, 255, ${0.05 + glow * 0.05})`;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(220, 215, 255, ${0.85})`;
      ctx.fill();
      continue;
    }

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * 3.2, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(140, 120, 255, ${0.08 + glow * 0.08})`;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(180, 170, 255, 0.95)";
    ctx.fill();
  }
}


const core = { x: width / 2, y: height / 2, vx: 0, vy: 0, r: 9 * dpr };

function updateCore() {
    if (window.BG_MODE === "core") {
        core.x = width * 0.5;
        core.y = height * 0.5;
        return;
    }

    const tx = mouse.active ? mouse.x : width * 0.5;
    const ty = mouse.active ? mouse.y : height * 0.5;

    const dx = tx - core.x;
    const dy = ty - core.y;

    core.vx += dx * 0.01;
    core.vy += dy * 0.01;

    core.vx *= 0.82;
    core.vy *= 0.82;

    core.x += core.vx;
    core.y += core.vy;
}

function drawCore() {
    if (window.BG_MODE === "core") {
        ctx.beginPath();
        ctx.arc(width * 0.5, height * 0.5, 90 * dpr, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(180, 150, 255, 0.10)";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(width * 0.5, height * 0.5, 10 * dpr, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(200, 180, 255, 1)";
        ctx.fill();
        return;
    }

    const maxD = (CONFIG.maxLinkDist + 60) * dpr;

    for (const p of particles) {
        const dx = core.x - p.x;
        const dy = core.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < maxD) {
            const alpha = (1 - dist / maxD) * 0.45;
            ctx.lineWidth = 1.4 * dpr;
            ctx.strokeStyle = `rgba(180, 150, 255, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(core.x, core.y);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
        }
    }

    ctx.beginPath();
    ctx.arc(core.x, core.y, core.r * 4, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(180, 150, 255, 0.14)";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(core.x, core.y, core.r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(200, 180, 255, 1)";
    ctx.fill();
}

function animate() {
    camera.x = lerp(camera.x, camera.tx, 0.08);
    camera.y = lerp(camera.y, camera.ty, 0.08);
    camera.z = lerp(camera.z, camera.tz, 0.08);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    drawBackground();

    ctx.setTransform(
        camera.z, 0,
        0, camera.z,
        -camera.x * camera.z,
        -camera.y * camera.z
    );

    for (const p of particles) updateParticle(p);
    updateCore();

    drawLinks();
    drawParticles();
    drawCore();

    requestAnimationFrame(animate);
}
animate();

window.bgFlyToRandomParticle = function ({ zoom = 2.4, duration = 980 } = {}) {
    if (!particles.length) return;

    const p = particles[(Math.random() * particles.length) | 0];

    window.BG_MODE = "core";
    initCoreSpores();


    const targetX = p.x - (width / (2 * dpr));
    const targetY = p.y - (height / (2 * dpr));

    camera.tx = targetX;
    camera.ty = targetY;
    camera.tz = zoom;

    setTimeout(() => {
        camera.tx = 0;
        camera.ty = 0;
        camera.tz = 1;
    }, duration);
};

// ===== Bloquear zoom (ctrl+scroll / teclas / pinch) =====
window.addEventListener("wheel", (e) => {
    if (e.ctrlKey) e.preventDefault();
}, { passive: false });

window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && (e.key === "+" || e.key === "-" || e.key === "=")) {
        e.preventDefault();
    }
});

window.addEventListener("gesturestart", (e) => e.preventDefault());
