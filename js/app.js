document.addEventListener("DOMContentLoaded", () => {
  // State
  let activeStory = null;
  let currentChapterIndex = 0;
  let isScrollMode = false;

  // DOM Elements
  const libraryView = document.getElementById("libraryView");
  const readerView = document.getElementById("readerView");
  const storyGrid = document.getElementById("storyGrid");
  const storyCount = document.getElementById("storyCount");

  const appBarTitle = document.getElementById("appBarTitle");
  const backToLibraryBtn = document.getElementById("backToLibraryBtn");
  const viewModeBtn = document.getElementById("viewModeBtn");
  const viewModeIcon = document.getElementById("viewModeIcon");
  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const themeIcon = document.getElementById("themeIcon");
  const heroStartBtn = document.getElementById("heroStartBtn");

  const chapterChips = document.getElementById("chapterChips");
  const progressBar = document.getElementById("progressBar");
  const singlePageMode = document.getElementById("singlePageMode");
  const scrollPageMode = document.getElementById("scrollPageMode");
  const readerBottomBar = document.getElementById("readerBottomBar");

  const currentBannerImg = document.getElementById("currentBannerImg");
  const currentChapterLabel = document.getElementById("currentChapterLabel");
  const currentChapterTitle = document.getElementById("currentChapterTitle");
  const currentPageImg = document.getElementById("currentPageImg");
  const prevPageBtn = document.getElementById("prevPageBtn");
  const nextPageBtn = document.getElementById("nextPageBtn");
  const pageCounter = document.getElementById("pageCounter");

  const zoomBtn = document.getElementById("zoomBtn");
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const closeLightboxBtn = document.getElementById("closeLightboxBtn");
  const snackbar = document.getElementById("snackbar");

  // ==================== Theme Management ====================
  function initTheme() {
    const savedTheme = localStorage.getItem("folk_theme") || "light";
    applyTheme(savedTheme);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    themeIcon.textContent = theme === "dark" ? "light_mode" : "dark_mode";
    localStorage.setItem("folk_theme", theme);
  }

  themeToggleBtn.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    applyTheme(current === "dark" ? "light" : "dark");
  });

  // ==================== Snackbar Helper ====================
  let snackbarTimer;
  function showSnackbar(message) {
    snackbar.textContent = message;
    snackbar.classList.add("show");
    clearTimeout(snackbarTimer);
    snackbarTimer = setTimeout(() => snackbar.classList.remove("show"), 2600);
  }

  // ==================== Library Rendering ====================
  function renderLibrary() {
    const availableCount = STORIES.filter(s => s.status === "available").length;
    storyCount.textContent = `${availableCount} เรื่องพร้อมอ่าน`;
    storyGrid.innerHTML = "";

    STORIES.forEach((story) => {
      const card = document.createElement("article");
      const isReady = story.status === "available";
      card.className = `story-card ${isReady ? "" : "coming-soon"}`;

      const savedIdx = parseInt(localStorage.getItem(`progress_${story.id}`), 10);
      const progressText =
        isReady && !isNaN(savedIdx) && savedIdx > 0
          ? `อ่านต่อจากตอนที่ ${savedIdx + 1}`
          : isReady
          ? `อ่านเลย (${story.chapters.length} ตอน)`
          : "เร็วๆ นี้";

      card.innerHTML = `
        <div class="story-cover-wrap">
          <img src="${story.cover}" alt="หน้าปก ${story.title}" loading="lazy">
        </div>
        <div class="story-card-body">
          <div class="story-meta">
            <span class="meta-pill">${story.region}</span>
            <span class="meta-pill">${story.category}</span>
          </div>
          <h3>${story.title}</h3>
          <p>${story.description}</p>
          <div class="story-card-footer">
            <span>${progressText}</span>
            <span class="material-symbols-rounded">${isReady ? "arrow_forward" : "schedule"}</span>
          </div>
        </div>
      `;

      if (isReady) {
        card.addEventListener("click", () => openStory(story.id));
      }
      storyGrid.appendChild(card);
    });
  }

  // ==================== Open & Close Story ====================
  function openStory(storyId) {
    activeStory = STORIES.find(s => s.id === storyId);
    if (!activeStory) return;

    const savedPage = parseInt(localStorage.getItem(`progress_${storyId}`), 10);
    currentChapterIndex = !isNaN(savedPage) && savedPage < activeStory.chapters.length ? savedPage : 0;

    libraryView.classList.add("hidden");
    readerView.classList.remove("hidden");
    backToLibraryBtn.classList.remove("hidden");
    viewModeBtn.classList.remove("hidden");

    appBarTitle.innerHTML = `<span>${activeStory.title}</span>`;

    renderChapterChips();
    renderScrollModeContent();
    renderCurrentChapter();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeStory() {
    readerView.classList.add("hidden");
    libraryView.classList.remove("hidden");
    backToLibraryBtn.classList.add("hidden");
    viewModeBtn.classList.add("hidden");
    appBarTitle.innerHTML = `
      <span class="material-symbols-rounded brand-icon">auto_stories</span>
      <span>คลังวรรณกรรมพื้นบ้าน</span>
    `;
    renderLibrary();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ==================== Reader Logic ====================
  function renderChapterChips() {
    chapterChips.innerHTML = "";
    activeStory.chapters.forEach((chapter, index) => {
      const chip = document.createElement("button");
      chip.className = "m3-filter-chip";
      chip.textContent = `ตอนที่ ${chapter.number}`;
      chip.addEventListener("click", () => {
        if (isScrollMode) {
          const targetEl = document.getElementById(`scroll-chapter-${index}`);
          if (targetEl) targetEl.scrollIntoView({ behavior: "smooth" });
        } else {
          goToChapter(index);
        }
      });
      chapterChips.appendChild(chip);
    });
  }

  function renderCurrentChapter() {
    const chapter = activeStory.chapters[currentChapterIndex];
    const total = activeStory.chapters.length;

    currentBannerImg.src = chapter.banner;
    currentBannerImg.alt = `แบนเนอร์ ${chapter.title}`;
    currentChapterLabel.textContent = `ตอนที่ ${chapter.number}`;
    currentChapterTitle.textContent = chapter.title;
    currentPageImg.src = chapter.page;
    currentPageImg.alt = `เนื้อหา ${chapter.title}`;

    // Update Progress & Counter
    const percent = ((currentChapterIndex + 1) / total) * 100;
    progressBar.style.width = `${percent}%`;
    pageCounter.textContent = `ตอนที่ ${currentChapterIndex + 1} / ${total}`;

    // Update Buttons
    prevPageBtn.disabled = currentChapterIndex === 0;
    nextPageBtn.disabled = currentChapterIndex === total - 1;

    // Highlight active chip
    Array.from(chapterChips.children).forEach((chip, idx) => {
      chip.classList.toggle("active", idx === currentChapterIndex);
    });

    // Save reading progress
    localStorage.setItem(`progress_${activeStory.id}`, currentChapterIndex);
  }

  function goToChapter(index) {
    if (index < 0 || index >= activeStory.chapters.length) return;
    currentChapterIndex = index;
    renderCurrentChapter();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderScrollModeContent() {
    scrollPageMode.innerHTML = "";
    activeStory.chapters.forEach((chapter, index) => {
      const block = document.createElement("section");
      block.id = `scroll-chapter-${index}`;
      block.innerHTML = `
        <div class="chapter-banner-card">
          <img src="${chapter.banner}" alt="แบนเนอร์ ${chapter.title}" loading="lazy">
          <div class="banner-caption">
            <span class="chapter-label">ตอนที่ ${chapter.number}</span>
            <h2>${chapter.title}</h2>
          </div>
        </div>
        <div class="page-surface">
          <img src="${chapter.page}" alt="เนื้อหา ${chapter.title}" class="page-image" loading="lazy">
        </div>
      `;
      block.querySelector(".page-image").addEventListener("click", () => openLightbox(chapter.page));
      scrollPageMode.appendChild(block);
    });
  }

  // Toggle Single Page vs Continuous Scroll Mode
  viewModeBtn.addEventListener("click", () => {
    isScrollMode = !isScrollMode;
    singlePageMode.classList.toggle("hidden", isScrollMode);
    readerBottomBar.classList.toggle("hidden", isScrollMode);
    scrollPageMode.classList.toggle("hidden", !isScrollMode);
    viewModeIcon.textContent = isScrollMode ? "auto_stories" : "view_agenda";
    showSnackbar(isScrollMode ? "เปลี่ยนเป็นโหมดเลื่อนอ่านต่อเนื่อง" : "เปลี่ยนเป็นโหมดอ่านทีละตอน");
  });

  // ==================== Lightbox (Zoom) ====================
  function openLightbox(imgSrc) {
    lightboxImg.src = imgSrc;
    lightbox.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.classList.add("hidden");
    document.body.style.overflow = "";
  }

  zoomBtn.addEventListener("click", () => openLightbox(currentPageImg.src));
  currentPageImg.addEventListener("click", () => openLightbox(currentPageImg.src));
  closeLightboxBtn.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // ==================== Events & Keyboard Shortcuts ====================
  heroStartBtn.addEventListener("click", () => openStory("nang-phom-hom"));
  backToLibraryBtn.addEventListener("click", closeStory);
  prevPageBtn.addEventListener("click", () => goToChapter(currentChapterIndex - 1));
  nextPageBtn.addEventListener("click", () => goToChapter(currentChapterIndex + 1));

  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("hidden") && e.key === "Escape") {
      closeLightbox();
      return;
    }
    if (!readerView.classList.contains("hidden") && !isScrollMode) {
      if (e.key === "ArrowLeft") goToChapter(currentChapterIndex - 1);
      if (e.key === "ArrowRight") goToChapter(currentChapterIndex + 1);
    }
  });

  // Initialize
  initTheme();
  renderLibrary();
});
