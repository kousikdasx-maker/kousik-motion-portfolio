const FALLBACK_MANIFEST = {
  slots: [
    {
      id: "slot-01",
      category: "motion",
      label: "MOTION",
      duration: "00:15",
      title: "Kinetic Motion Slot",
      modalTitle: "Slot 01 — Kinetic Motion",
      meta: "Ae • 1080x1920 / 16:9 • Ready for Render",
      summary: "Drop your first After Effects sequence or embed link here.",
      note: "Reserved for your first After Effects motion graphics cut or typography loop."
    },
    {
      id: "slot-02",
      category: "edit",
      label: "EDITING",
      duration: "01:00",
      title: "Narrative Edit Slot",
      modalTitle: "Slot 02 — Narrative Edit",
      meta: "Pr • Pacing + Grade + SFX • Ready for Render",
      summary: "Show off rhythm, cuts, grading, and clean audio transitions.",
      note: "Reserved for a tight Premiere Pro edit with color balance and sound design."
    },
    {
      id: "slot-03",
      category: "motion",
      label: "2D / VFX",
      duration: "00:24",
      title: "2D & VFX Slot",
      modalTitle: "Slot 03 — 2D & VFX",
      meta: "Ae • Compositing • Ready for Render",
      summary: "Highlight frame movement, tracked elements, and visual polish.",
      note: "Reserved for 2D animation experiments or clean VFX composites."
    },
    {
      id: "slot-04",
      category: "design",
      label: "DESIGN",
      duration: "STILL",
      title: "Thumbnail & Key Art Slot",
      modalTitle: "Slot 04 — Thumbnail & Key Art",
      meta: "Ps • High-CTR Framing • Ready for Render",
      summary: "Feature bold Photoshop compositions built to stop the scroll.",
      note: "Reserved for high-contrast thumbnails and graphic design frames."
    }
  ]
};

// Spotlight follower (GPU-composited, zero transition lag)
const spot = document.getElementById("spotlight");
if (spot && window.matchMedia("(hover: hover)").matches) {
  let targetX = -9999;
  let targetY = -9999;
  let rafId = null;

  const renderSpot = () => {
    spot.style.transform = `translate3d(${targetX - 280}px, ${targetY - 280}px, 0)`;
    rafId = null;
  };

  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!rafId) rafId = requestAnimationFrame(renderSpot);
    },
    { passive: true }
  );
}

// Mobile menu
const burger = document.getElementById("burger");
const navLinks = document.getElementById("navLinks");
if (burger && navLinks) {
  burger.addEventListener("click", () => navLinks.classList.toggle("open"));
  navLinks.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => navLinks.classList.remove("open"));
  });
}

// Modal controls
const modal = document.getElementById("modal");
const closeModal = document.getElementById("closeModal");
const modalTitle = document.getElementById("modalTitle");
const modalMeta = document.getElementById("modalMeta");
const modalNote = document.getElementById("modalNote");

function openInspector(slot) {
  if (!modal) return;
  modalTitle.textContent = slot.modalTitle || slot.title;
  modalMeta.textContent = slot.meta;
  modalNote.textContent = slot.note;
  modal.classList.add("open");
}

if (closeModal && modal) {
  closeModal.addEventListener("click", () => modal.classList.remove("open"));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.remove("open");
  });
}

// Render reel slots from manifest
const reelGrid = document.getElementById("reelGrid");
let activeFilter = "all";

function applyFilter() {
  if (!reelGrid) return;
  reelGrid.querySelectorAll(".card").forEach((card) => {
    card.style.display = activeFilter === "all" || card.dataset.cat === activeFilter ? "" : "none";
  });
}

function renderSlots(slots) {
  if (!reelGrid) return;
  reelGrid.innerHTML = "";

  slots.forEach((slot) => {
    const card = document.createElement("article");
    card.className = "card";
    card.dataset.cat = slot.category;

    card.innerHTML = `
      <div class="frame">
        <div class="frame-top"><span>${slot.label}</span><span>${slot.duration}</span></div>
        <div class="frame-center">${slot.id.replace("slot-", "SLOT ").toUpperCase()}</div>
        <div class="bars"><i></i><i></i><i></i><i></i><i></i></div>
      </div>
      <div class="card-body">
        <h3>${slot.title}</h3>
        <p>${slot.summary}</p>
      </div>
    `;

    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const rx = ((e.clientY - r.top) / r.height - 0.5) * -7;
      const ry = ((e.clientX - r.left) / r.width - 0.5) * 7;
      card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });

    card.addEventListener("click", () => openInspector(slot));
    reelGrid.appendChild(card);
  });

  applyFilter();
}

// Category chips
const chips = document.querySelectorAll(".chip");
chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chips.forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    activeFilter = chip.dataset.filter;
    applyFilter();
  });
});

// Load manifest with fallback
fetch("./projects/reel-manifest.json")
  .then((res) => (res.ok ? res.json() : Promise.reject(new Error("Manifest fetch failed"))))
  .then((data) => renderSlots(Array.isArray(data.slots) && data.slots.length ? data.slots : FALLBACK_MANIFEST.slots))
  .catch(() => renderSlots(FALLBACK_MANIFEST.slots));

// Timecode tick
const tc = document.getElementById("tc");
let frames = 292;
if (tc) {
  setInterval(() => {
    frames = (frames + 1) % 1440;
    const s = String(Math.floor(frames / 24) % 60).padStart(2, "0");
    const m = String(Math.floor(frames / 1440)).padStart(2, "0");
    const f = String(frames % 24).padStart(2, "0");
    tc.textContent = `00:${m}:${s}:${f}`;
  }, 120);
}

// Copy Email button
const copyEmailBtn = document.getElementById("copyEmailBtn");
if (copyEmailBtn) {
  copyEmailBtn.addEventListener("click", () => {
    const email = copyEmailBtn.dataset.email;
    navigator.clipboard.writeText(email).then(() => {
      copyEmailBtn.textContent = "Copied!";
      copyEmailBtn.classList.add("btn-copied");
      setTimeout(() => {
        copyEmailBtn.textContent = "Copy Email";
        copyEmailBtn.classList.remove("btn-copied");
      }, 2000);
    });
  });
}
