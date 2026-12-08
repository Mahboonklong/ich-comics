// ==========================================
// 1. ตั้งค่าภาพแบนเนอร์หน้าแรก (banner1-5.JPG)
// ==========================================
const BANNERS = [
  { src: "assets/pomhom/banner1.JPG", alt: "แบนเนอร์ ตำนานนางผมหอม 1" },
  { src: "assets/pomhom/banner2.JPG", alt: "แบนเนอร์ ตำนานนางผมหอม 2" },
  { src: "assets/pomhom/banner3.JPG", alt: "แบนเนอร์ ตำนานนางผมหอม 3" },
  { src: "assets/pomhom/banner4.JPG", alt: "แบนเนอร์ ตำนานนางผมหอม 4" },
  { src: "assets/pomhom/banner5.JPG", alt: "แบนเนอร์ ตำนานนางผมหอม 5" }
];

// ==========================================
// 2. คลังข้อมูลวรรณกรรมพื้นบ้าน
//    (หากเพิ่มเรื่องที่ 2 ในอนาคต ให้เพิ่ม Object ต่อท้ายในอาเรย์นี้)
// ==========================================
const COMICS = [
  {
    id: "pomhom",
    title: "ตำนานนางผมหอม",
    category: "วรรณกรรมพื้นบ้าน",
    description: "เรื่องเล่ามรดกภูมิปัญญาทางวัฒนธรรม ตำนานหญิงสาวผู้มีกลิ่นผมหอมอันเลื่องลือ",
    cover: "assets/pomhom/cover.jpg",
    pages: [
      "assets/pomhom/page1.JPG",
      "assets/pomhom/page2.JPG",
      "assets/pomhom/page3.JPG",
      "assets/pomhom/page4.JPG",
      "assets/pomhom/page5.JPG",
      "assets/pomhom/page6.JPG",
      "assets/pomhom/page7.JPG",
      "assets/pomhom/page8.JPG",
      "assets/pomhom/page9.JPG"
    ]
  }
];

// ===== ตัวแปรสถานะของระบบ =====
let currentSlide = 0;
let sliderTimer = null;
let activeComic = null;
let readingMode = "vertical"; // "vertical" หรือ "single"
let currentPageIndex = 0;

// ===== อ้างอิง DOM =====
const homeView = document.getElementById("home-view");
const readerView = document.getElementById("reader-view");
const sliderTrack = document.getElementById("slider-track");
const sliderDots = document.getElementById("slider-dots");
const comicGrid = document.getElementById("comic-grid");

const readerTitle = document.getElementById("reader-title");
const readerStage = document.getElementById("reader-stage");
const singlePageNav = document.getElementById("single-page-nav");
const pageIndicator = document.getElementById("page-indicator");
const pagePrevBtn = document.getElementById("page-prev");
const pageNextBtn = document.getElementById("page-next");
const modeVerticalBtn = document.getElementById("mode-vertical");
const modeSingleBtn = document.getElementById("mode-single");
const progressBar = document.getElementById("reading-progress-bar");

// ===== ฟังก์ชันสร้างสไลด์แบนเนอร์ =====
function initSlider() {
  sliderTrack.innerHTML = "";
  sliderDots.innerHTML = "";

  BANNERS.forEach((banner, idx) => {
    const slide = document.createElement("div");
    slide.className = "slide";
    slide.innerHTML = `<img src="${banner.src}" alt="${banner.alt}" loading="${idx === 0 ? "eager" : "lazy"}" />`;
    sliderTrack.appendChild(slide);

    const dot = document.createElement("button");
    dot.className = `dot ${idx === 0 ? "active" : ""}`;
    dot.setAttribute("aria-label", `ไปที่แบนเนอร์ที่ ${idx + 1}`);
    dot.addEventListener("click", () => goToSlide(idx));
    sliderDots.appendChild(dot);
  });

  document.getElementById("slider-prev").addEventListener("click", () => {
    goToSlide((currentSlide - 1 + BANNERS.length) % BANNERS.length);
  });

  document.getElementById("slider-next").addEventListener("click", () => {
    goToSlide((currentSlide + 1) % BANNERS.length);
  });

  startSliderAutoPlay();
}

function goToSlide(index) {
  currentSlide = index;
  sliderTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
  document.querySelectorAll(".dot").forEach((dot, i) => {
    dot.classList.toggle("active", i === currentSlide);
  });
  resetSliderAutoPlay();
}

function startSliderAutoPlay() {
  sliderTimer = setInterval(() => {
    goToSlide((currentSlide + 1) % BANNERS.length);
  }, 5000);
}

function resetSliderAutoPlay() {
  clearInterval(sliderTimer);
  startSliderAutoPlay();
}

// ===== ฟังก์ชันสร้างชั้นหนังสือ =====
function renderLibrary() {
  comicGrid.innerHTML = "";

  COMICS.forEach((comic) => {
    const card = document.createElement("article");
    card.className = "comic-card";
    card.innerHTML = `
      <div class="comic-cover-wrap">
        <img src="${comic.cover}" alt="${comic.title}" class="comic-cover" loading="lazy" />
        <span class="comic-tag">${comic.category}</span>
      </div>
      <div class="comic-info">
        <h3>${comic.title}</h3>
        <p>${comic.description}</p>
        <div class="comic-meta">
          <span>จำนวน ${comic.pages.length} หน้า</span>
          <span class="read-cta">เริ่มอ่าน &#8594;</span>
        </div>
      </div>
    `;
    card.addEventListener("click", () => {
      window.location.hash = `#read/${comic.id}`;
    });
    comicGrid.appendChild(card);
  });

  // การ์ดแสดงสถานะเรื่องถัดไปในอนาคต
  const comingCard = document.createElement("article");
  comingCard.className = "comic-card coming-soon";
  comingCard.innerHTML = `
    <div class="comic-cover-wrap">
      <div class="coming-soon-box">
        <div>
          <strong>เร็วๆ นี้</strong><br />
          <span>เรื่องถัดไปในชุด ICH COMICS</span>
        </div>
      </div>
    </div>
    <div class="comic-info">
      <h3>กำลังจัดทำตอนใหม่</h3>
      <p>ติดตามวรรณกรรมพื้นบ้านเรื่องถัดไปได้เร็วๆ นี้</p>
      <div class="comic-meta">
        <span>Coming Soon</span>
      </div>
    </div>
  `;
  comicGrid.appendChild(comingCard);
}

// ===== ฟังก์ชันหน้าอ่านการ์ตูน =====
function openComic(comicId) {
  const found = COMICS.find((c) => c.id === comicId);
  if (!found) {
    showHome();
    return;
  }

  activeComic = found;
  currentPageIndex = 0;
  readerTitle.textContent = activeComic.title;

  homeView.classList.add("hidden");
  readerView.classList.remove("hidden");
  renderReaderPages();
  window.scrollTo({ top: 0, behavior: "instant" });
}

function showHome() {
  activeComic = null;
  readerView.classList.add("hidden");
  homeView.classList.remove("hidden");
  progressBar.style.width = "0%";
}

function renderReaderPages() {
  if (!activeComic) return;
  readerStage.innerHTML = "";

  if (readingMode === "vertical") {
    singlePageNav.classList.add("hidden");
    activeComic.pages.forEach((src, index) => {
      const img = document.createElement("img");
      img.src = src;
      img.alt = `${activeComic.title} หน้าที่ ${index + 1}`;
      img.className = "comic-page";
      img.loading = index < 2 ? "eager" : "lazy";
      readerStage.appendChild(img);

      const badge = document.createElement("span");
      badge.className = "page-number-badge";
      badge.textContent = `หน้า ${index + 1} / ${activeComic.pages.length}`;
      readerStage.appendChild(badge);
    });
    updateScrollProgress();
  } else {
    singlePageNav.classList.remove("hidden");
    const img = document.createElement("img");
    img.src = activeComic.pages[currentPageIndex];
    img.alt = `${activeComic.title} หน้าที่ ${currentPageIndex + 1}`;
    img.className = "comic-page";
    readerStage.appendChild(img);

    pageIndicator.textContent = `${currentPageIndex + 1} / ${activeComic.pages.length}`;
    pagePrevBtn.disabled = currentPageIndex === 0;
    pageNextBtn.disabled = currentPageIndex === activeComic.pages.length - 1;

    const percent = ((currentPageIndex + 1) / activeComic.pages.length) * 100;
    progressBar.style.width = `${percent}%`;
  }
}

function changeSinglePage(delta) {
  if (!activeComic || readingMode !== "single") return;
  const nextIndex = currentPageIndex + delta;
  if (nextIndex >= 0 && nextIndex < activeComic.pages.length) {
    currentPageIndex = nextIndex;
    renderReaderPages();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function updateScrollProgress() {
  if (!activeComic || readingMode !== "vertical") return;
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const percent = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 100;
  progressBar.style.width = `${percent}%`;
}

// ===== ระบบ Routing ผ่าน URL Hash =====
function handleRoute() {
  const hash = window.location.hash;
  if (hash.startsWith("#read/")) {
    const comicId = hash.replace("#read/", "").trim();
    openComic(comicId);
  } else {
    showHome();
    if (hash === "#library") {
      document.getElementById("library")?.scrollIntoView({ behavior: "smooth" });
    }
  }
}

// ===== ผูก Event Listeners =====
modeVerticalBtn.addEventListener("click", () => {
  readingMode = "vertical";
  modeVerticalBtn.classList.add("active");
  modeSingleBtn.classList.remove("active");
  renderReaderPages();
});

modeSingleBtn.addEventListener("click", () => {
  readingMode = "single";
  modeSingleBtn.classList.add("active");
  modeVerticalBtn.classList.remove("active");
  renderReaderPages();
});

pagePrevBtn.addEventListener("click", () => changeSinglePage(-1));
pageNextBtn.addEventListener("click", () => changeSinglePage(1));

document.getElementById("back-to-home").addEventListener("click", () => {
  window.location.hash = "#home";
});

document.getElementById("finish-read-btn").addEventListener("click", () => {
  window.location.hash = "#library";
});

document.getElementById("scroll-top-btn").addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// รองรับการกดปุ่มลูกศรซ้าย-ขวาบนคีย์บอร์ดในโหมดทีละหน้า
window.addEventListener("keydown", (e) => {
  if (!activeComic || readingMode !== "single") return;
  if (e.key === "ArrowRight") changeSinglePage(1);
  if (e.key === "ArrowLeft") changeSinglePage(-1);
});

window.addEventListener("scroll", updateScrollProgress);
window.addEventListener("hashchange", handleRoute);

// ===== เริ่มต้นทำงาน =====
document.getElementById("current-year").textContent = new Date().getFullYear();
initSlider();
renderLibrary();
handleRoute();
