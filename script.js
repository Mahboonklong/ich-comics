// =========================================================
// ข้อมูลเว็บตูน (แก้ไขชื่อตอน เรื่องย่อ หรือเพิ่มตอนใหม่ได้ที่นี่)
// =========================================================
const SERIES_DATA = {
  id: "pomhom",
  title: "ตำนานนางผมหอม",
  author: "นิทานพื้นบ้านไทย — เรียบเรียงฉบับเว็บตูน",
  tags: ["นิทานพื้นบ้าน", "ดราม่า", "แฟนตาซี"],
  synopsis:
    "เรื่องราวตำนานพื้นบ้านอันโด่งดังของหญิงสาวผู้มีกลิ่นกายและเส้นผมหอมกรุ่น ชะตาชีวิตที่ผูกพันกับพญาช้างและเรื่องราวแห่งความรัก ความพลัดพราก และการตามหาตัวตน",
  headerImage: "pomhom/header.JPG",
  coverImage: "pomhom/cover.JPG",
  episodes: [
    {
      id: 1,
      title: "ตอนที่ 1 : ปฐมบทนางผมหอม",
      banner: "pomhom/banner1.JPG",
      pages: ["pomhom/page1.webp"],
    },
    {
      id: 2,
      title: "ตอนที่ 2 : กลิ่นหอมต้องมนตร์",
      banner: "pomhom/banner2.JPG",
      pages: ["pomhom/page2.webp"],
    },
    {
      id: 3,
      title: "ตอนที่ 3 : รอยช้างกลางป่าใหญ่",
      banner: "pomhom/banner3.JPG",
      pages: ["pomhom/page3.webp"],
    },
    {
      id: 4,
      title: "ตอนที่ 4 : เส้นผมลอยน้ำ",
      banner: "pomhom/banner4.JPG",
      pages: ["pomhom/page4.webp"],
    },
    {
      id: 5,
      title: "ตอนที่ 5 : คำสัญญาแห่งโชคชะตา",
      banner: "pomhom/banner5.JPG",
      pages: ["pomhom/page5.webp"],
    },
    {
      id: 6,
      title: "ตอนที่ 6 : บทสรุปตำนาน",
      banner: "pomhom/banner6.JPG",
      pages: ["pomhom/page6.webp"],
    },
  ],
};

// =========================================================
// ตัวแปรจัดการสถานะ (State & DOM Elements)
// =========================================================
const STORAGE_THEME_KEY = "minimal_toon_theme";
const STORAGE_READ_KEY = "minimal_toon_read_eps";

let currentEpisodeId = null;
let barsVisible = true;

const el = {
  mainNavbar: document.getElementById("main-navbar"),
  homeView: document.getElementById("home-view"),
  readerView: document.getElementById("reader-view"),

  headerImg: document.getElementById("series-header-img"),
  coverImg: document.getElementById("series-cover-img"),
  tags: document.getElementById("series-tags"),
  title: document.getElementById("series-title"),
  author: document.getElementById("series-author"),
  synopsis: document.getElementById("series-synopsis"),
  startBtn: document.getElementById("start-reading-btn"),
  episodeCount: document.getElementById("episode-count"),
  episodeList: document.getElementById("episode-list"),

  readerTopBar: document.getElementById("reader-top-bar"),
  readerBottomBar: document.getElementById("reader-bottom-bar"),
  progressFill: document.getElementById("reading-progress"),
  episodeSelect: document.getElementById("episode-select"),
  readerImages: document.getElementById("reader-images"),
  endLabel: document.getElementById("end-episode-label"),

  backHomeBtn: document.getElementById("back-home-btn"),
  prevEpBtn: document.getElementById("prev-ep-btn"),
  nextEpBtn: document.getElementById("next-ep-btn"),
  scrollTopBtn: document.getElementById("scroll-top-btn"),
  endPrevBtn: document.getElementById("end-prev-btn"),
  endHomeBtn: document.getElementById("end-home-btn"),
  endNextBtn: document.getElementById("end-next-btn"),

  themeToggle: document.getElementById("theme-toggle"),
  readerThemeToggle: document.getElementById("reader-theme-toggle"),
  themeIcon: document.getElementById("theme-icon"),
  readerThemeIcon: document.getElementById("reader-theme-icon"),
};

// =========================================================
// จัดการโหมดสี (Light / Dark Mode)
// =========================================================
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const icon = theme === "dark" ? "☀" : "☾";
  el.themeIcon.textContent = icon;
  el.readerThemeIcon.textContent = icon;
  localStorage.setItem(STORAGE_THEME_KEY, theme);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
}

function initTheme() {
  const saved = localStorage.getItem(STORAGE_THEME_KEY);
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(saved || (prefersDark ? "dark" : "light"));
}

// =========================================================
// จัดการประวัติการอ่าน (localStorage)
// =========================================================
function getReadEpisodes() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_READ_KEY)) || [];
  } catch {
    return [];
  }
}

function markEpisodeAsRead(epId) {
  const readList = getReadEpisodes();
  if (!readList.includes(epId)) {
    readList.push(epId);
    localStorage.setItem(STORAGE_READ_KEY, JSON.stringify(readList));
  }
}

// =========================================================
// แสดงผลหน้าหลัก (Home / Series Page)
// =========================================================
function renderHome() {
  el.headerImg.src = SERIES_DATA.headerImage;
  el.coverImg.src = SERIES_DATA.coverImage;
  el.title.textContent = SERIES_DATA.title;
  el.author.textContent = SERIES_DATA.author;
  el.synopsis.textContent = SERIES_DATA.synopsis;

  el.tags.innerHTML = SERIES_DATA.tags
    .map((tag) => `<span class="tag">${tag}</span>`)
    .join("");

  el.episodeCount.textContent = `ทั้งหมด ${SERIES_DATA.episodes.length} ตอน`;

  const readList = getReadEpisodes();
  el.episodeList.innerHTML = SERIES_DATA.episodes
    .map((ep) => {
      const isRead = readList.includes(ep.id);
      return `
        <a href="#ep-${ep.id}" class="episode-item ${isRead ? "is-read" : ""}">
          <div class="episode-thumb">
            <img src="${ep.banner}" alt="${ep.title}" loading="lazy" />
          </div>
          <div class="episode-meta">
            <div class="episode-num">EP. ${String(ep.id).padStart(2, "0")}</div>
            <div class="episode-title">${ep.title}</div>
          </div>
          <span class="episode-badge">${isRead ? "อ่านแล้ว" : "อ่านเลย"}</span>
        </a>
      `;
    })
    .join("");
}

// =========================================================
// แสดงผลหน้าอ่านเว็บตูน (Reader View)
// =========================================================
function renderEpisodeSelect() {
  el.episodeSelect.innerHTML = SERIES_DATA.episodes
    .map((ep) => `<option value="${ep.id}">${ep.title}</option>`)
    .join("");
}

function openEpisode(epId) {
  const epIndex = SERIES_DATA.episodes.findIndex((e) => e.id === epId);
  if (epIndex === -1) {
    goHome();
    return;
  }

  const ep = SERIES_DATA.episodes[epIndex];
  currentEpisodeId = ep.id;
  markEpisodeAsRead(ep.id);

  // สลับหน้าจอ
  el.mainNavbar.classList.add("hidden");
  el.homeView.classList.add("hidden");
  el.readerView.classList.remove("hidden");

  // ตั้งค่าหัวเรื่องและตัวเลือกตอน
  document.title = `${ep.title} — ${SERIES_DATA.title}`;
  el.episodeSelect.value = ep.id;
  el.endLabel.textContent = `จบ${ep.title}`;

  // แสดงภาพการ์ตูนเรียงลงมาแบบไร้รอยต่อ
  el.readerImages.innerHTML = "";
  ep.pages.forEach((src, index) => {
    const img = document.createElement("img");
    img.src = src;
    img.alt = `${ep.title} - หน้า ${index + 1}`;
    img.loading = index === 0 ? "eager" : "lazy";
    img.onerror = () => {
      const errBox = document.createElement("div");
      errBox.className = "image-error";
      errBox.textContent = `ไม่พบไฟล์รูปภาพ: ${src}`;
      img.replaceWith(errBox);
    };
    el.readerImages.appendChild(img);
  });

  // จัดการปุ่มตอนก่อนหน้า / ตอนถัดไป
  const hasPrev = epIndex > 0;
  const hasNext = epIndex < SERIES_DATA.episodes.length - 1;

  el.prevEpBtn.disabled = !hasPrev;
  el.endPrevBtn.disabled = !hasPrev;
  el.nextEpBtn.disabled = !hasNext;
  el.endNextBtn.disabled = !hasNext;

  setBarsVisible(true);
  window.scrollTo({ top: 0, behavior: "instant" });
  updateReadingProgress();
}

function openHomeView() {
  currentEpisodeId = null;
  document.title = `${SERIES_DATA.title} — Minimal Webtoon`;
  el.readerView.classList.add("hidden");
  el.mainNavbar.classList.remove("hidden");
  el.homeView.classList.remove("hidden");
  renderHome();
  window.scrollTo({ top: 0, behavior: "instant" });
}

function goHome() {
  window.location.hash = "#home";
}

function goToEpisode(epId) {
  window.location.hash = `#ep-${epId}`;
}

function navigateEpisode(offset) {
  if (currentEpisodeId === null) return;
  const idx = SERIES_DATA.episodes.findIndex((e) => e.id === currentEpisodeId);
  const target = SERIES_DATA.episodes[idx + offset];
  if (target) goToEpisode(target.id);
}

// =========================================================
// แถบควบคุมและแถบความคืบหน้าขณะอ่าน
// =========================================================
function setBarsVisible(visible) {
  barsVisible = visible;
  el.readerTopBar.classList.toggle("hide-top", !visible);
  el.readerBottomBar.classList.toggle("hide-bottom", !visible);
}

function updateReadingProgress() {
  if (currentEpisodeId === null) return;
  const scrollTop = window.scrollY;
  const docHeight =
    document.documentElement.scrollHeight - window.innerHeight;
  const percent = docHeight > 0 ? Math.min((scrollTop / docHeight) * 100, 100) : 100;
  el.progressFill.style.width = `${percent}%`;
}

// =========================================================
// จัดการเส้นทาง URL (Hash Routing สำหรับ GitHub Pages)
// =========================================================
function handleRoute() {
  const hash = window.location.hash;
  const match = hash.match(/^#ep-(\d+)$/);
  if (match) {
    openEpisode(Number(match[1]));
  } else {
    openHomeView();
  }
}

// =========================================================
// เริ่มต้นทำงานและผูก Event
// =========================================================
function init() {
  initTheme();
  renderEpisodeSelect();
  renderHome();

  el.themeToggle.addEventListener("click", toggleTheme);
  el.readerThemeToggle.addEventListener("click", toggleTheme);

  el.startBtn.addEventListener("click", () => {
    if (SERIES_DATA.episodes.length > 0) {
      goToEpisode(SERIES_DATA.episodes[0].id);
    }
  });

  el.backHomeBtn.addEventListener("click", goHome);
  el.endHomeBtn.addEventListener("click", goHome);

  el.prevEpBtn.addEventListener("click", () => navigateEpisode(-1));
  el.endPrevBtn.addEventListener("click", () => navigateEpisode(-1));
  el.nextEpBtn.addEventListener("click", () => navigateEpisode(1));
  el.endNextBtn.addEventListener("click", () => navigateEpisode(1));

  el.scrollTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  el.episodeSelect.addEventListener("change", (e) => {
    goToEpisode(Number(e.target.value));
  });

  // แตะหรือคลิกที่รูปการ์ตูนเพื่อซ่อน/แสดงแถบเมนู
  el.readerImages.addEventListener("click", () => {
    setBarsVisible(!barsVisible);
  });

  // ปุ่มลูกศรซ้าย-ขวาบนคีย์บอร์ดสำหรับเปลี่ยนตอน
  window.addEventListener("keydown", (e) => {
    if (currentEpisodeId === null) return;
    if (e.key === "ArrowLeft") navigateEpisode(-1);
    if (e.key === "ArrowRight") navigateEpisode(1);
  });

  window.addEventListener("scroll", updateReadingProgress, { passive: true });
  window.addEventListener("hashchange", handleRoute);

  handleRoute();
}

document.addEventListener("DOMContentLoaded", init);
