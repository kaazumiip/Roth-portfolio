/**
 * ============================================================================
 * HOUT CHANMONYROTH PORTFOLIO — ENGINE
 * ============================================================================
 * 1. Scroll Back to Beginning Anytime!
 *    - Whenever you are on ABOUT ME (`currentModSec === 0`) — even if you looped
 *      around the film strip! — scrolling UP immediately re-closes the newspapers
 *      1 by 1 and brings you right back to the "HOUT CHANMONYROTH" Introduction!
 * 2. Slower + More Film Strip Skips!
 *    - Expanded to a 20-frame cycle (4 intermediate B-roll frames skipped between
 *      every section: +5 frame advance per scroll!) over a rich, slower `1.35s`
 *      cinematic glide with 5 spaced mechanical projector sprocket clicks!
 * 3. Seamless Zoom-Into-Frame Dedicated Page Transition!
 *    - Clicking any section frame zooms the 3D camera Rig (`scale -> 3.15`) straight
 *      THROUGH the photograph inside that film frame so the black film borders
 *      and sprocket holes expand past the edges of your monitor, crossfading
 *      seamlessly into a dedicated full-screen page (`#dedicatedSectionPage`)
 *      with browser history support (`#about`, `#education`, `#projects`, `#achievements`)!
 */

(function () {
  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  const entryGate = document.getElementById("entryGate");
  const hud = document.getElementById("hud");
  const hudProgressFill = document.getElementById("hudProgressFill");
  const filmCameraRig = document.getElementById("filmCameraRig");
  const mainFilmStrip = document.getElementById("mainFilmStrip");
  const filmFramesColumn = document.getElementById("filmFramesColumn");
  const bgStripLeft = document.getElementById("bgStripLeft");
  const bgStripRight = document.getElementById("bgStripRight");
  const lightLeakFlash = document.getElementById("lightLeakFlash");
  const worldCanvas = document.getElementById("worldCanvas");

  // Dedicated Full-Screen Page & Pixel-Exact FLIP Zoom Portal Elements
  const dedicatedPage = document.getElementById("dedicatedSectionPage");
  const pageScrollWrap = document.getElementById("sectionPageScrollWrap");
  const pageHeroImg = document.getElementById("sectionPageHeroImg");
  const pageHeroCenter = document.getElementById("sectionPageHeroCenter");
  const pageKicker = document.getElementById("sectionPageKicker");
  const pageTitle = document.getElementById("sectionPageTitle");
  const pageBody = document.getElementById("sectionPageBody");
  const zoomPortal = document.getElementById("frameZoomPortal");
  const zoomPortalImg = document.getElementById("frameZoomPortalImg");
  const zoomPortalTitle = document.getElementById("frameZoomPortalTitle");

  // --------------------------------------------------------------------------
  // 1. 20-FRAME CYCLE: 4 B-ROLL FRAMES SKIPPED BETWEEN EVERY SECTION!
  //    (5 frames per section = 1 Section Frame + 4 Intermediate B-Roll Frames!)
  // --------------------------------------------------------------------------
  const FRAMES_PER_SECTION = 5; // Jumps +5 frames = skips 4 B-roll frames!
  const NUM_SECTIONS = 5;
  const BASE_CYCLE = [
    // SECTION 0: ABOUT ME (Index 0) + 4 B-Roll Frames [1, 2, 3, 4]
    { isSection: true, secIdx: 0, id: "about", code: "01A", title: "ABOUT ME", photo: "./assets/about-me-photo.jpg" },
    { isSection: false, code: "01B", stamp: "STUDIO CONTACT · 35MM", photo: "./assets/newspaper-1.jpg" },
    { isSection: false, code: "01C", stamp: "DARKROOM PROOF", photo: "./assets/film-about.jpg" },
    { isSection: false, code: "01D", stamp: "ARCHIVE SHEET", photo: "./assets/newspaper-3.jpg" },
    { isSection: false, code: "01E", stamp: "KODAK 400TX", photo: "./assets/newspaper-2.jpg" },

    // SECTION 1: WORK EXPERIENCE (Index 5) + 4 B-Roll Frames [6, 7, 8, 9]
    { isSection: true, secIdx: 1, id: "experience", code: "02A", title: "WORK EXPERIENCE", photo: "./assets/experience-poster.jpg?v=20261226b" },
    { isSection: false, code: "02B", stamp: "OPERATIONS LOG", photo: "./assets/newspaper-2.jpg" },
    { isSection: false, code: "02C", stamp: "TRANSIT TELEMETRY", photo: "./assets/newspaper-1.jpg" },
    { isSection: false, code: "02D", stamp: "QUALITY REPORT", photo: "./assets/newspaper-3.jpg" },
    { isSection: false, code: "02E", stamp: "FIELD ARCHIVE", photo: "./assets/newspaper-2.jpg" },

    // SECTION 2: EDUCATION (Index 10) + 4 B-Roll Frames [11, 12, 13, 14]
    { isSection: true, secIdx: 2, id: "education", code: "03A", title: "EDUCATION", photo: "./assets/limkokwing-education.jpg?v=20261130a" },
    { isSection: false, code: "03B", stamp: "LIBRARY ARCHIVE", photo: "./assets/film-education.jpg" },
    { isSection: false, code: "03C", stamp: "LECTURE NOTES", photo: "./assets/newspaper-1.jpg" },
    { isSection: false, code: "03D", stamp: "SYSTEMS RESEARCH", photo: "./assets/newspaper-3.jpg" },
    { isSection: false, code: "03E", stamp: "FELLOWSHIP REEL", photo: "./assets/newspaper-2.jpg" },

    // SECTION 3: PROJECTS (Index 15) + 4 B-Roll Frames [16, 17, 18, 19]
    { isSection: true, secIdx: 3, id: "projects", code: "04A", title: "PROJECTS", photo: "./assets/projects-poster.jpg?v=20261202ad" },
    { isSection: false, code: "04B", stamp: "PROTOTYPE LAB", photo: "./assets/film-projects.jpg" },
    { isSection: false, code: "04C", stamp: "WIREFRAME SHEET", photo: "./assets/newspaper-2.jpg" },
    { isSection: false, code: "04D", stamp: "ARCHITECTURE", photo: "./assets/newspaper-1.jpg" },
    { isSection: false, code: "04E", stamp: "BUILD TELEMETRY", photo: "./assets/newspaper-3.jpg" },

    // SECTION 4: CONTACT (Index 20) + 4 B-Roll Frames [21, 22, 23, 24]
    { isSection: true, secIdx: 4, id: "contact", code: "05A", title: "CONTACT", photo: "./assets/contact-poster.jpg?v=20261202ad" },
    { isSection: false, code: "05B", stamp: "DIRECT LINE", photo: "./assets/newspaper-1.jpg" },
    { isSection: false, code: "05C", stamp: "PHNOM PENH", photo: "./assets/newspaper-2.jpg" },
    { isSection: false, code: "05D", stamp: "OPEN TO WORK", photo: "./assets/newspaper-3.jpg" },
    { isSection: false, code: "05E", stamp: "LOOP TO 01A", photo: "./assets/newspaper-1.jpg" }
  ];

  const CYCLE_LEN = BASE_CYCLE.length; // 20 frames per cycle!

  function renderLoopingCinemaReel() {
    if (!filmFramesColumn) return;

    const tripled = [...BASE_CYCLE, ...BASE_CYCLE, ...BASE_CYCLE];

    filmFramesColumn.innerHTML = tripled
      .map((item, idx) => {
        if (item.isSection) {
          return `
            <article class="cinema-film-frame section-frame ${
              item.secIdx === 0 ? "is-active" : ""
            }" data-section="${item.id}" data-sec-idx="${item.secIdx}" data-reel-idx="${idx}">
              <img src="${item.photo}" alt="${item.title}" class="cinema-frame-img" />
              <div class="cinema-frame-caption-layer">
                <span class="cinema-frame-code">◁ ${item.code}</span>
                <h2 class="cinema-frame-title">${item.title}</h2>
                <span class="cinema-open-cue">CLICK TO ENTER PAGE →</span>
              </div>
            </article>`;
        }
        return `
          <div class="cinema-film-frame b-roll-frame" data-reel-idx="${idx}" aria-hidden="true">
            <img src="${item.photo}" alt="" class="cinema-frame-img" />
            <div class="cinema-frame-caption-layer">
              <span class="cinema-frame-code">◁ ${item.code}</span>
              <span class="b-roll-stamp">${item.stamp}</span>
            </div>
          </div>`;
      })
      .join("");

    const bgHtml = `<div class="film-frames-column">${tripled
      .slice(0, 20)
      .reverse()
      .map(
        (item) => `
        <div class="cinema-film-frame" style="width:520px;height:360px;pointer-events:none">
          <img src="${item.photo}" alt="" class="cinema-frame-img" />
        </div>`
      )
      .join("")}</div>`;

    if (bgStripLeft) bgStripLeft.innerHTML = bgHtml;
    if (bgStripRight) bgStripRight.innerHTML = bgHtml;

    filmFramesColumn
      .querySelectorAll(".cinema-film-frame.section-frame")
      .forEach((el) => {
        el.addEventListener("click", () => {
          const secId = el.getAttribute("data-section") || "about";
          const sIdx = parseInt(el.getAttribute("data-sec-idx") || "0", 10);
          zoomIntoSectionPage(secId, sIdx);
        });
      });
  }

  // --------------------------------------------------------------------------
  // 2. PIXEL-LOCKED FLIP ZOOM PORTAL -> FULL-SCREEN IMAGE -> SCROLL-DOWN
  //    PARALLAX STORY -> SCROLL-UP AT TOP ZOOMS BACK TO 35MM FILM STRIP!
  // --------------------------------------------------------------------------
  let isPageOpen = false;
  let isZoomTransitioning = false;
  let activeOpenFrameEl = null;
  let revealObserver = null;
  const animReelState = { rawFrame: 0, whipTilt: 0, zoomScale: 1, zoomStraighten: 0 };

  function populateDedicatedPageContent(secId) {
    activeProjSubView = null;
    const { filmFrames } = DATA;
    const frameMeta = filmFrames.find((f) => f.id === secId) || filmFrames[0];

    if (pageHeroImg) pageHeroImg.src = frameMeta.photo;
    if (pageKicker) pageKicker.textContent = `◁ ${frameMeta.frameNo}`;
    if (pageTitle) pageTitle.textContent = frameMeta.title;

    if (pageBody) {
      if (secId === "about") {
        if (pfxAnimId) {
          cancelAnimationFrame(pfxAnimId);
          pfxAnimId = null;
        }
        if (aboutRafId) {
          cancelAnimationFrame(aboutRafId);
          aboutRafId = null;
        }
        aboutTargetProg = 0;
        aboutSmoothProg = 0;
        if (pageScrollWrap) pageScrollWrap.scrollTop = 0;
        isBurnTransitioning = false;
        pendingMelonIdx = null;
        currentMelonIdx = 0;
        currentBurnIdx = 0;
        pageBody.innerHTML = `
          <div class="about-scroll-track" id="aboutScrollTrack" data-section="about">
            <div class="about-pinned-viewport">
              <!-- LAYER 1: HERO PORTRAIT + SCATTERED NEWSPAPERS + SLIDE-RIGHT INTRO -->
              <div class="roth-poster-stage" id="rothHeroStage">
                <!-- Hand-drawn squiggly lines & old-movie / newspaper doodles -->
                <svg class="roth-doodle-bg" id="rothDoodleBg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                  <path class="doodle-path d-ink" d="M -30 250 C 85 190, 145 310, 260 245 C 350 195, 410 285, 500 225" />
                  <path class="doodle-path d-red" d="M 940 160 C 1030 105, 1110 225, 1210 170 C 1300 120, 1370 215, 1470 165" />
                  <path class="doodle-path d-ink" d="M -20 620 C 90 560, 165 690, 290 625 C 390 575, 445 675, 535 630" />
                  <path class="doodle-path d-red" d="M 960 540 C 1065 485, 1140 615, 1260 555 C 1350 510, 1410 595, 1480 545" />

                  <g class="doodle-group d-ink" transform="translate(1165, 225) rotate(14)">
                    <rect class="doodle-path" x="0" y="0" width="120" height="58" rx="4" />
                    <line class="doodle-path" x1="40" y1="0" x2="40" y2="58" />
                    <line class="doodle-path" x1="80" y1="0" x2="80" y2="58" />
                    <rect class="doodle-path" x="8" y="6" width="8" height="6" />
                    <rect class="doodle-path" x="48" y="6" width="8" height="6" />
                    <rect class="doodle-path" x="88" y="6" width="8" height="6" />
                    <rect class="doodle-path" x="8" y="46" width="8" height="6" />
                    <rect class="doodle-path" x="48" y="46" width="8" height="6" />
                    <rect class="doodle-path" x="88" y="46" width="8" height="6" />
                  </g>

                  <g class="doodle-group d-red" transform="translate(175, 415) rotate(-12)">
                    <circle class="doodle-path" cx="0" cy="0" r="38" />
                    <circle class="doodle-path" cx="0" cy="0" r="10" />
                    <circle class="doodle-path" cx="-18" cy="-14" r="6" />
                    <circle class="doodle-path" cx="18" cy="-14" r="6" />
                    <circle class="doodle-path" cx="0" cy="21" r="6" />
                    <path class="doodle-path" d="M 35 16 C 65 32, 90 12, 118 30" />
                  </g>

                  <g class="doodle-group d-ink" transform="translate(130, 725) rotate(-8)">
                    <rect class="doodle-path" x="0" y="16" width="82" height="56" rx="4" />
                    <path class="doodle-path" d="M -2 16 L 80 -6 L 84 8 L 2 30 Z" />
                    <line class="doodle-path" x1="20" y1="10" x2="28" y2="23" />
                    <line class="doodle-path" x1="46" y1="3" x2="54" y2="16" />
                  </g>

                  <g class="doodle-group d-ink" transform="translate(1225, 455) rotate(-10)">
                    <rect class="doodle-path" x="0" y="0" width="76" height="92" rx="3" />
                    <line class="doodle-path" x1="12" y1="18" x2="64" y2="18" />
                    <rect class="doodle-path" x="12" y="28" width="24" height="24" />
                    <line class="doodle-path" x1="44" y1="30" x2="64" y2="30" />
                    <line class="doodle-path" x1="44" y1="42" x2="64" y2="42" />
                    <line class="doodle-path" x1="12" y1="64" x2="64" y2="64" />
                    <line class="doodle-path" x1="12" y1="76" x2="52" y2="76" />
                  </g>

                  <path class="doodle-path d-red" d="M 410 340 L 416 358 L 434 364 L 416 370 L 410 388 L 404 370 L 386 364 L 404 358 Z" />
                  <path class="doodle-path d-red" d="M 1030 330 L 1035 344 L 1049 349 L 1035 354 L 1030 368 L 1025 354 L 1011 349 L 1025 344 Z" />
                </svg>

                <!-- 15 Scattered newspapers (fly upward with staggered parallax on exit!) -->
                <div class="roth-bg-newspapers" id="rothBgNewspapers" aria-hidden="true">
                  <div class="paper-exit-wrap" data-speed="1.25" data-side="-1"><img class="floating-paper fp-1" src="./assets/newspaper-1.jpg" alt="" /></div>
                  <div class="paper-exit-wrap" data-speed="0.92" data-side="-1"><img class="floating-paper fp-2" src="./assets/newspaper-2.jpg" alt="" /></div>
                  <div class="paper-exit-wrap" data-speed="1.15" data-side="-1"><img class="floating-paper fp-3" src="./assets/newspaper-3.jpg" alt="" /></div>
                  <div class="paper-exit-wrap" data-speed="1.32" data-side="-1"><img class="floating-paper fp-4" src="./assets/newspaper-1.jpg" alt="" /></div>
                  <div class="paper-exit-wrap" data-speed="0.96" data-side="1"><img class="floating-paper fp-5" src="./assets/newspaper-2.jpg" alt="" /></div>
                  <div class="paper-exit-wrap" data-speed="1.20" data-side="1"><img class="floating-paper fp-6" src="./assets/newspaper-3.jpg" alt="" /></div>
                  <div class="paper-exit-wrap" data-speed="1.10" data-side="1"><img class="floating-paper fp-7" src="./assets/newspaper-1.jpg" alt="" /></div>
                  <div class="paper-exit-wrap" data-speed="0.88" data-side="-1"><img class="floating-paper fp-8" src="./assets/newspaper-2.jpg" alt="" /></div>
                  <div class="paper-exit-wrap" data-speed="1.05" data-side="1"><img class="floating-paper fp-9" src="./assets/newspaper-3.jpg" alt="" /></div>
                  <div class="paper-exit-wrap" data-speed="1.28" data-side="1"><img class="floating-paper fp-10" src="./assets/newspaper-2.jpg" alt="" /></div>
                  <div class="paper-exit-wrap" data-speed="0.95" data-side="-1"><img class="floating-paper fp-11" src="./assets/newspaper-1.jpg" alt="" /></div>
                  <div class="paper-exit-wrap" data-speed="1.18" data-side="-1"><img class="floating-paper fp-12" src="./assets/newspaper-3.jpg" alt="" /></div>
                  <div class="paper-exit-wrap" data-speed="0.90" data-side="1"><img class="floating-paper fp-13" src="./assets/newspaper-2.jpg" alt="" /></div>
                  <div class="paper-exit-wrap" data-speed="1.22" data-side="1"><img class="floating-paper fp-14" src="./assets/newspaper-1.jpg" alt="" /></div>
                  <div class="paper-exit-wrap" data-speed="1.02" data-side="-1"><img class="floating-paper fp-15" src="./assets/newspaper-3.jpg" alt="" /></div>
                </div>

                <div class="roth-poster-composition">
                  <!-- Appears cleanly on the left as the portrait glides to the right -->
                  <div class="roth-intro-copy" id="rothIntroCopy">
                    <h2 class="roth-hi-title">HI, I'M<br /><span>MONYROTH</span></h2>
                    <p class="roth-intro-sub">Creative developer crafting interactive apps, expressive web experiences &amp; visual stories.</p>
                  </div>

                  <!-- Wrapper handles smooth scroll X/Y movement without colliding with CSS entry animation! -->
                  <div class="roth-portrait-mover" id="rothPortraitMover">
                    <img
                      class="roth-cutout-img"
                      src="./assets/roth-halftone-cutout.png?v=20261127z"
                      alt="Hout Chanmonyroth color halftone portrait"
                    />
                  </div>
                </div>
              </div>

              <!-- LAYER 2: SCRAPBOOK PINBOARD JOURNEY (Pops up 1-by-1 after Hero exits upward!) -->
              <div class="about-journey-scene" id="aboutJourneyScene" aria-label="My Journey Board">
                <div class="journey-board-canvas">
                  <!-- Decorative Scrapbook Doodles, Sage Washi Tape & Double-Circle Scribble -->
                  <div class="jb-washi-tape" aria-hidden="true"></div>

                  <svg class="jb-doodles-svg" viewBox="0 0 1200 820" aria-hidden="true">
                    <!-- Top-center loop-de-loop cursive squiggle (matching reference!) -->
                    <path class="jb-doodle-stroke" d="M 410 42 C 425 85, 462 72, 452 38 C 442 12, 412 58, 465 92 C 505 116, 530 74, 512 52 C 495 32, 472 88, 528 118 C 568 138, 598 92, 576 68 C 556 46, 538 112, 585 138" />

                    <!-- Double hand-drawn oval scribble behind Card 3 (matching reference!) -->
                    <ellipse class="jb-doodle-thin" cx="305" cy="495" rx="185" ry="125" transform="rotate(-8 305 495)" />
                    <ellipse class="jb-doodle-thin" cx="310" cy="500" rx="192" ry="118" transform="rotate(-4 310 500)" />

                    <!-- Filled hand-drawn hearts near upper-right -->
                    <path class="jb-doodle-fill" d="M 855 152 C 855 144, 843 142, 841 151 C 839 142, 827 144, 827 152 C 827 161, 841 169, 841 169 C 841 169, 855 161, 855 152 Z" />
                    <path class="jb-doodle-fill" d="M 902 174 C 905 161, 886 155, 881 168 C 878 155, 859 159, 861 173 C 863 188, 880 201, 880 201 C 880 201, 899 189, 902 174 Z" />

                    <!-- Playful vintage film/reel doodle on mid-right (matching reference's right-side icon!) -->
                    <g class="jb-doodle-stroke-med" transform="translate(1065, 470) rotate(-18)">
                      <circle cx="0" cy="0" r="64" />
                      <circle cx="0" cy="0" r="18" />
                      <line x1="-64" y1="0" x2="-18" y2="0" />
                      <line x1="18" y1="0" x2="64" y2="0" />
                      <line x1="0" y1="-64" x2="0" y2="-18" />
                      <line x1="0" y1="18" x2="0" y2="64" />
                    </g>

                    <!-- Dotted candy-hook / film leader squiggle near bottom-center -->
                    <path class="jb-doodle-dashed" d="M 655 712 C 675 688, 712 688, 725 708 C 738 728, 712 752, 692 738 L 635 698" />
                  </svg>

                  <!-- Bottom-Left Editorial Stamp -->
                  <div class="jb-corner-stamp">
                    <div class="jb-stamp-big">TECH<br />STACK</div>
                    <div class="jb-stamp-sub">WHAT I CAN DO</div>
                  </div>

                  <!-- Pin-to-Pin Purple Yarn String Segments (5 Categories: Frontend -> Backend -> Database -> Cloud & API -> Tools & Design) -->
                  <svg class="journey-yarn-svg" viewBox="0 0 1200 820" aria-hidden="true">
                    <defs>
                      <filter id="yarnShadow" x="-10%" y="-10%" width="130%" height="130%">
                        <feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#1a1228" flood-opacity="0.28" />
                      </filter>
                    </defs>
                    <line class="yarn-seg" id="yarnSeg1" x1="408" y1="148" x2="792" y2="197" filter="url(#yarnShadow)" />
                    <line class="yarn-seg" id="yarnSeg2" x1="792" y1="197" x2="804" y2="541" filter="url(#yarnShadow)" />
                    <line class="yarn-seg" id="yarnSeg3" x1="804" y1="541" x2="600" y2="484" filter="url(#yarnShadow)" />
                    <line class="yarn-seg" id="yarnSeg4" x1="600" y1="484" x2="384" y2="541" filter="url(#yarnShadow)" />
                  </svg>

                  <!-- 5 Well-Spaced Tech Stack Category Sections (Logo + Name underneath, pop up 1 by 1!) -->
                  <article class="jb-card jb-stack-panel" id="jbCard1" style="--cx: 20%; --cy: 22%; --rot: -1.5deg;">
                    <div class="stack-panel-head">
                      <span class="stack-panel-num">01</span>
                      <h4>FRONTEND</h4>
                    </div>
                    <div class="stack-logo-grid">
                      <div class="stack-logo-item">
                        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/flutter/flutter-original.svg" alt="Flutter" />
                        <span>Flutter</span>
                      </div>
                      <div class="stack-logo-item">
                        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/dart/dart-original.svg" alt="Dart" />
                        <span>Dart</span>
                      </div>
                      <div class="stack-logo-item">
                        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/android/android-original.svg" alt="Native Android" />
                        <span>Android</span>
                      </div>
                      <div class="stack-logo-item">
                        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/kotlin/kotlin-original.svg" alt="Kotlin" />
                        <span>Kotlin</span>
                      </div>
                      <div class="stack-logo-item">
                        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg" alt="JavaScript" />
                        <span>JavaScript</span>
                      </div>
                      <div class="stack-logo-item">
                        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg" alt="TypeScript" />
                        <span>TypeScript</span>
                      </div>
                      <div class="stack-logo-item">
                        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg" alt="HTML5" />
                        <span>HTML5</span>
                      </div>
                      <div class="stack-logo-item">
                        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg" alt="CSS3" />
                        <span>CSS3</span>
                      </div>
                    </div>
                  </article>
                  <span class="jb-pin" id="jbPin1" style="left: 34%; top: 18%;"></span>

                  <article class="jb-card jb-stack-panel" id="jbCard2" style="--cx: 80%; --cy: 22%; --rot: 1.5deg;">
                    <div class="stack-panel-head">
                      <span class="stack-panel-num">02</span>
                      <h4>BACKEND &amp; LANGUAGES</h4>
                    </div>
                    <div class="stack-logo-grid">
                      <div class="stack-logo-item">
                        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/csharp/csharp-original.svg" alt="C#" />
                        <span>C#</span>
                      </div>
                      <div class="stack-logo-item">
                        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/dotnetcore/dotnetcore-original.svg" alt=".NET" />
                        <span>.NET</span>
                      </div>
                      <div class="stack-logo-item">
                        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg" alt="Python" />
                        <span>Python</span>
                      </div>
                      <div class="stack-logo-item">
                        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nodejs/nodejs-original.svg" alt="Node.js" />
                        <span>Node.js</span>
                      </div>
                      <div class="stack-logo-item">
                        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/java/java-original.svg" alt="Java" />
                        <span>Java</span>
                      </div>
                      <div class="stack-logo-item">
                        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/cplusplus/cplusplus-original.svg" alt="C++" />
                        <span>C++</span>
                      </div>
                      <div class="stack-logo-item">
                        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/php/php-original.svg" alt="PHP" />
                        <span>PHP</span>
                      </div>
                    </div>
                  </article>
                  <span class="jb-pin" id="jbPin2" style="left: 66%; top: 24%;"></span>

                  <article class="jb-card jb-stack-panel" id="jbCard3" style="--cx: 80%; --cy: 74%; --rot: -1.4deg;">
                    <div class="stack-panel-head">
                      <span class="stack-panel-num">03</span>
                      <h4>DATABASE</h4>
                    </div>
                    <div class="stack-logo-grid">
                      <div class="stack-logo-item">
                        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mysql/mysql-original.svg" alt="SQL" />
                        <span>SQL</span>
                      </div>
                      <div class="stack-logo-item">
                        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/postgresql/postgresql-original.svg" alt="PostgreSQL" />
                        <span>PostgreSQL</span>
                      </div>
                      <div class="stack-logo-item">
                        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mongodb/mongodb-original.svg" alt="MongoDB" />
                        <span>MongoDB</span>
                      </div>
                    </div>
                  </article>
                  <span class="jb-pin" id="jbPin3" style="left: 67%; top: 66%;"></span>

                  <article class="jb-card jb-stack-panel" id="jbCard4" style="--cx: 50%; --cy: 50%; --rot: 1deg;">
                    <div class="stack-panel-head">
                      <span class="stack-panel-num">04</span>
                      <h4>CLOUD &amp; API</h4>
                    </div>
                    <div class="stack-logo-grid">
                      <div class="stack-logo-item">
                        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/supabase/supabase-original.svg" alt="Supabase" />
                        <span>Supabase</span>
                      </div>
                      <div class="stack-logo-item">
                        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/firebase/firebase-original.svg" alt="Firebase" />
                        <span>Firebase</span>
                      </div>
                      <div class="stack-logo-item">
                        <img src="https://cdn.simpleicons.org/cloudinary/3448C5" alt="Cloudinary" />
                        <span>Cloudinary</span>
                      </div>
                    </div>
                  </article>
                  <span class="jb-pin" id="jbPin4" style="left: 50%; top: 59%;"></span>

                  <article class="jb-card jb-stack-panel" id="jbCard5" style="--cx: 20%; --cy: 74%; --rot: -1.8deg;">
                    <div class="stack-panel-head">
                      <span class="stack-panel-num">05</span>
                      <h4>TOOLS &amp; DESIGN</h4>
                    </div>
                    <div class="stack-logo-grid">
                      <div class="stack-logo-item">
                        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/git/git-original.svg" alt="Git" />
                        <span>Git</span>
                      </div>
                      <div class="stack-logo-item">
                        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/github/github-original.svg" alt="GitHub" />
                        <span>GitHub</span>
                      </div>
                      <div class="stack-logo-item">
                        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/figma/figma-original.svg" alt="Figma" />
                        <span>Figma</span>
                      </div>
                      <div class="stack-logo-item">
                        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/docker/docker-original.svg" alt="Docker" />
                        <span>Docker</span>
                      </div>
                      <div class="stack-logo-item">
                        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/postman/postman-original.svg" alt="Postman" />
                        <span>Postman</span>
                      </div>
                      <div class="stack-logo-item">
                        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/unity/unity-original.svg" alt="Unity" />
                        <span>Unity</span>
                      </div>
                      <div class="stack-logo-item">
                        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/blender/blender-original.svg" alt="Blender" />
                        <span>Blender</span>
                      </div>
                    </div>
                  </article>
                  <span class="jb-pin" id="jbPin5" style="left: 32%; top: 66%;"></span>
                </div>
              </div>

              <!-- LAYER 3: PROJECTS SLIDE (Exact Melon Studio "Insights" Layout + Scroll-Driven Red Highlight & Pixelate Image Transition!) -->
              <div class="about-projects-slide" id="aboutProjectsSlide" aria-label="Projects">
                <div class="hb1-container">
                  <!-- Top Full-Width Header -->
                  <header class="hb1-head">
                    <h2 class="hb1-big-title">Highlight Project</h2>
                    <a class="hb1-showall" href="https://github.com/kaazumiip" target="_blank" rel="noopener noreferrer">
                      <span class="hb1-roll">
                        <span class="hb1-roll-in">
                          <span>All repos</span>
                          <span aria-hidden="true">All repos</span>
                        </span>
                      </span>
                      <svg class="hb-arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4"></path></svg>
                    </a>
                  </header>

                  <!-- 12-Column Editorial Split: Left 4:5 Peek Image (cols 1..5) + Gap (col 6) + Right Hairline List (cols 7..12) -->
                  <div class="hb1-grid">
                    <!-- Left Column: 4:5 Portrait Product UI Preview with Organic Wave Burn Transition (.pfx) -->
                    <div class="hb1-peek">
                      <div class="hb1-peek__frame pfx" id="melonPeekFrame">
                        <span class="pfx__sheet" id="pfxSheet" aria-hidden="true"></span>
                        <canvas class="pfx__fx" id="pfxCanvas" width="400" height="500" aria-hidden="true"></canvas>

                        <!-- 01: Augment (Frameless Phone Only) -->
                        <div class="pfx__l is-on" data-pidx="0">
                          <div class="peek-poster">
                            <div class="peek-device-phone">
                              <img src="./assets/augment-reel.jpg?v=20261203a" alt="Augment Home UI" />
                            </div>
                          </div>
                        </div>

                        <!-- 02: Evolve (Frameless Phone Only) -->
                        <div class="pfx__l" data-pidx="1">
                          <div class="peek-poster">
                            <div class="peek-device-phone">
                              <img src="./assets/evolve-reel.jpg?v=20261203a" alt="Evolve Home UI" />
                            </div>
                          </div>
                        </div>

                        <!-- 03: Prism POS (Tight Screen + Scanner Phone, No Background Box) -->
                        <div class="pfx__l" data-pidx="2">
                          <div class="peek-poster">
                            <div class="peek-device-duo">
                              <div class="peek-device-screen">
                                <img src="./assets/prism-pos-reel.png?v=20261202h" alt="Prism POS Desktop UI" />
                              </div>
                              <div class="peek-device-phone peek-device-phone-sub">
                                <img src="./assets/prism-scanner-reel.jpg?v=20261203h" alt="Prism POS Mobile Scanner UI" />
                              </div>
                            </div>
                          </div>
                        </div>

                        <!-- 04: Sitha Curtain (Tight Screen Only, No Background Box) -->
                        <div class="pfx__l" data-pidx="3">
                          <div class="peek-poster">
                            <div class="peek-device-screen">
                              <img src="./assets/sitha-curtain-ui.jpg?v=20261128at" alt="Sitha Curtain Storefront UI" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- Right Column: Hairline-Divided Project Rows with Connected Elastic Red Bar (.hb-shared-bar) -->
                    <ol class="hb1-list" id="melonProjectRows">
                      <span class="hb-shared-bar" id="hbSharedBar" aria-hidden="true"></span>
                      <li class="hb1-row">
                        <span class="f-rule" aria-hidden="true"></span>
                        <a class="hb1-a is-hot" data-pidx="0" href="https://github.com/kaazumiip/Augment" target="_blank" rel="noopener noreferrer">
                          <span class="hb-fill" aria-hidden="true"></span>
                          <span class="hb1-date">01</span>
                          <div class="hb1-main">
                            <h3 class="hb1-title">Augment</h3>
                            <span class="hb1-ex">All-in-one music companion with audio-to-sheet conversion, tuning, and practice tools.</span>
                          </div>
                          <span class="hb1-meta">
                            <span>Dart · Flutter</span>
                            <span class="hb1-read">GitHub <svg class="hb-arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4"></path></svg></span>
                          </span>
                        </a>
                      </li>

                      <li class="hb1-row">
                        <span class="f-rule" aria-hidden="true"></span>
                        <a class="hb1-a" data-pidx="1" href="https://github.com/kaazumiip/Evolve" target="_blank" rel="noopener noreferrer">
                          <span class="hb-fill" aria-hidden="true"></span>
                          <span class="hb1-date">02</span>
                          <div class="hb1-main">
                            <h3 class="hb1-title">Evolve</h3>
                            <span class="hb1-ex">Mobile platform helping students and young professionals discover their desired career path.</span>
                          </div>
                          <span class="hb1-meta">
                            <span>Dart · Flutter</span>
                            <span class="hb1-read">GitHub <svg class="hb-arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4"></path></svg></span>
                          </span>
                        </a>
                      </li>

                      <li class="hb1-row">
                        <span class="f-rule" aria-hidden="true"></span>
                        <a class="hb1-a" data-pidx="2" href="https://github.com/kaazumiip/Prism_Pos" target="_blank" rel="noopener noreferrer">
                          <span class="hb-fill" aria-hidden="true"></span>
                          <span class="hb1-date">03</span>
                          <div class="hb1-main">
                            <h3 class="hb1-title">Prism POS</h3>
                            <span class="hb1-ex">Full-stack point of sale and inventory management with a companion mobile barcode scanner.</span>
                          </div>
                          <span class="hb1-meta">
                            <span>JS · Flutter</span>
                            <span class="hb1-read">GitHub <svg class="hb-arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4"></path></svg></span>
                          </span>
                        </a>
                      </li>

                      <li class="hb1-row">
                        <span class="f-rule" aria-hidden="true"></span>
                        <a class="hb1-a" data-pidx="3" href="https://sreythacurtain.store" target="_blank" rel="noopener noreferrer">
                          <span class="hb-fill" aria-hidden="true"></span>
                          <span class="hb1-date">04</span>
                          <div class="hb1-main">
                            <h3 class="hb1-title">Sitha Curtain</h3>
                            <span class="hb1-ex">Live custom curtain e-commerce website featuring fabric collections and tailored ordering.</span>
                          </div>
                          <span class="hb1-meta">
                            <span>JavaScript</span>
                            <span class="hb1-read">Live site <svg class="hb-arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4"></path></svg></span>
                          </span>
                        </a>
                      </li>

                      <li class="hb1-row hb1-row--end" aria-hidden="true">
                        <span class="f-rule"></span>
                      </li>
                    </ol>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- SECTION 03B: WORK EXPERIENCE (DHL INTERNSHIP — DEC 2026 – ONGOING) -->
          <section class="about-work-exp" id="aboutWorkExperience" aria-label="Work Experience">
            <div class="awe-inner">
              <header class="awe-head">
                <h2 class="hb1-big-title">Work Experience</h2>
              </header>

              <article class="awe-card">
                <div class="awe-card-accent" aria-hidden="true"></div>
                <div class="awe-card-grid">
                  <div class="awe-brand-col">
                    <div class="awe-dhl-badge" aria-label="DHL">
                      <span class="awe-dhl-stripes" aria-hidden="true"></span>
                      <span class="awe-dhl-word">DHL</span>
                      <span class="awe-dhl-stripes" aria-hidden="true"></span>
                    </div>
                    <div class="awe-meta-block">
                      <span class="awe-period">DEC 2026 — ONGOING</span>
                      <span class="awe-location">Phnom Penh, Cambodia · Internship</span>
                    </div>
                  </div>

                  <div class="awe-content-col">
                    <div class="awe-role-head">
                      <h3 class="awe-role-title">Operations &amp; Service Quality Intern</h3>
                      <span class="awe-company-sub">DHL · Logistics &amp; Shipment Operations</span>
                    </div>

                    <ul class="awe-bullets">
                      <li>
                        <span class="awe-bullet-num">01</span>
                        <p>Analyze daily shipment and transit time data to monitor service quality and operational performance through existing technology.</p>
                      </li>
                      <li>
                        <span class="awe-bullet-num">02</span>
                        <p>Clean and organize raw operational data into accurate daily summary reports for the team.</p>
                      </li>
                    </ul>

                    <div class="awe-tags" aria-label="Key Focus Areas">
                      <span>Shipment &amp; Transit Analytics</span>
                      <span>Service Quality Monitoring</span>
                      <span>Data Cleaning</span>
                      <span>Daily Summary Reporting</span>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </section>

          <!-- SECTION 04: HIGHLIGHT POSTER & VIDEO (SCROLL-DRIVEN 3D POP-OUT CAROUSEL) -->
          <section class="about-media-parallax" id="aboutMediaParallax" aria-label="Highlight Poster and Video">
            <div class="amp-sticky-stage">
              <div class="amp-inner">
                <header class="amp-head">
                  <div>
                    <h2 class="hb1-big-title">Highlight Poster &amp; Video</h2>
                  </div>
                  <div class="amp-nav-btns">
                    <button type="button" class="amp-nav-btn" id="ampPrevBtn" aria-label="Previous highlight">← PREV</button>
                    <button type="button" class="amp-nav-btn" id="ampNextBtn" aria-label="Next highlight">NEXT →</button>
                  </div>
                </header>

                <div class="amp-carousel-viewport">
                  <div class="amp-carousel-track" id="ampCarouselTrack">
                    <!-- Slide 0: Augment Launch Video -->
                    <article class="amp-slide is-pop" data-label="01 / 05 · AUGMENT LAUNCH VIDEO">
                      <div class="amp-slide-media amp-slide-video">
                        <video id="ampAugmentVideo" controls playsinline preload="metadata">
                          <source src="https://res.cloudinary.com/dubgdczhf/video/upload/v1797703612/augment-launch-compressed_fz5ni3.mp4" type="video/mp4" />
                        </video>
                      </div>
                      <div class="amp-slide-info">
                        <h3>Augment Launch Video</h3>
                        <p>Official product launch film showcasing Augment's audio-to-sheet workflow, musician tools, and brand identity.</p>
                      </div>
                    </article>

                    <!-- Slide 1: Augment Poster Collage -->
                    <article class="amp-slide" data-label="02 / 05 · AUGMENT POSTER — COLLAGE EDITION">
                      <div class="amp-slide-media">
                        <img src="./assets/mm-augment-poster-light.png?v=20261203x" alt="Augment Exhibition Poster — Collage Edition" />
                      </div>
                      <div class="amp-slide-info">
                        <h3>Augment Poster — Collage Edition</h3>
                        <p>Mixed-media collage exhibition poster featuring torn newsprint, 3D mascot art, and mobile UI showcase.</p>
                      </div>
                    </article>

                    <!-- Slide 2: Augment Poster Dark -->
                    <article class="amp-slide" data-label="03 / 05 · AUGMENT POSTER — DARK EDITION">
                      <div class="amp-slide-media">
                        <img src="./assets/mm-augment-poster-dark.jpg?v=20261203x" alt="Augment Exhibition Poster — Dark Edition" />
                      </div>
                      <div class="amp-slide-info">
                        <h3>Augment Poster — Dark Edition</h3>
                        <p>High-contrast dark-mode presentation poster highlighting Augment's core musician tools.</p>
                      </div>
                    </article>

                    <!-- Slide 3: Augment Flyer Front & Back -->
                    <article class="amp-slide" data-label="04 / 05 · AUGMENT FLYER — FRONT &amp; BACK">
                      <div class="amp-slide-media amp-slide-duo">
                        <img src="./assets/augment-flyer-front.jpg?v=20261203w" alt="Augment Flyer Front" />
                        <img src="./assets/augment-flyer-back.jpg?v=20261203w" alt="Augment Flyer Back" />
                      </div>
                      <div class="amp-slide-info">
                        <h3>Augment Promotional Flyer</h3>
                        <p>Double-sided promotional print flyer designed for Augment (Major Project 2) at Limkokwing University.</p>
                      </div>
                    </article>

                    <!-- Slide 4: Evolve Flyer Front & Back -->
                    <article class="amp-slide" data-label="05 / 05 · EVOLVE FLYER — FRONT &amp; BACK">
                      <div class="amp-slide-media amp-slide-duo">
                        <img src="./assets/mm-evolve-flyer-front.jpg?v=20261203x" alt="Evolve Flyer Front" />
                        <img src="./assets/mm-evolve-flyer-back.jpg?v=20261203x" alt="Evolve Flyer Back" />
                      </div>
                      <div class="amp-slide-info">
                        <h3>Evolve Promotional Flyer</h3>
                        <p>Double-sided print flyer showcasing Cambodia's student growth &amp; career exploration platform.</p>
                      </div>
                    </article>
                  </div>
                </div>

                <div class="amp-dots" id="ampDots" role="tablist" aria-label="Highlight media slides">
                  <button type="button" class="amp-dot is-on" data-sidx="0" aria-label="Slide 1"></button>
                  <button type="button" class="amp-dot" data-sidx="1" aria-label="Slide 2"></button>
                  <button type="button" class="amp-dot" data-sidx="2" aria-label="Slide 3"></button>
                  <button type="button" class="amp-dot" data-sidx="3" aria-label="Slide 4"></button>
                  <button type="button" class="amp-dot" data-sidx="4" aria-label="Slide 5"></button>
                </div>
              </div>
            </div>
          </section>
        `;
        requestAnimationFrame(() => {
          bindMelonRowHovers();
          syncSharedBarImmediate(currentMelonIdx);
          startBurnToProject(currentMelonIdx);
          updateAboutChoreography(true);
          initAboutMediaParallax();
        });
      } else if (secId === "experience") {
        pageBody.innerHTML = `
          <div class="exp-page-stage" data-section="experience">
            <div class="edu-news-bg" aria-hidden="true">
              <img class="edu-clip edu-clip-1" src="./assets/newspaper-1.jpg" alt="" />
              <img class="edu-clip edu-clip-2" src="./assets/newspaper-2.jpg" alt="" />
              <img class="edu-clip edu-clip-3" src="./assets/newspaper-3.jpg" alt="" />
              <img class="edu-clip edu-clip-4" src="./assets/newspaper-2.jpg" alt="" />
              <img class="edu-clip edu-clip-6" src="./assets/newspaper-1.jpg" alt="" />
              <img class="edu-clip edu-clip-8" src="./assets/newspaper-3.jpg" alt="" />
            </div>

            <div class="exp-page-inner">
              <header class="exp-page-header">
                <span class="exp-page-kicker">CAREER &amp; INDUSTRY RECORD</span>
                <h2 class="exp-page-title">Work Experience</h2>
                <p class="exp-page-sub">Hands-on operational data analysis, service quality monitoring, and daily reporting in global logistics.</p>
              </header>

              <article class="awe-card exp-featured-card">
                <div class="awe-card-accent" aria-hidden="true"></div>
                <div class="awe-card-grid">
                  <div class="awe-brand-col">
                    <div class="awe-dhl-badge" aria-label="DHL">
                      <span class="awe-dhl-stripes" aria-hidden="true"></span>
                      <span class="awe-dhl-word">DHL</span>
                      <span class="awe-dhl-stripes" aria-hidden="true"></span>
                    </div>
                    <div class="awe-meta-block">
                      <span class="awe-period">DEC 2026 — ONGOING</span>
                      <span class="awe-location">Phnom Penh, Cambodia · Internship</span>
                    </div>
                  </div>

                  <div class="awe-content-col">
                    <div class="awe-role-head">
                      <h3 class="awe-role-title">Operations &amp; Service Quality Intern</h3>
                      <span class="awe-company-sub">DHL · Logistics &amp; Shipment Operations</span>
                    </div>

                    <ul class="awe-bullets">
                      <li>
                        <span class="awe-bullet-num">01</span>
                        <p>Analyze daily shipment and transit time data to monitor service quality and operational performance through existing technology.</p>
                      </li>
                      <li>
                        <span class="awe-bullet-num">02</span>
                        <p>Clean and organize raw operational data into accurate daily summary reports for the team.</p>
                      </li>
                    </ul>

                    <div class="awe-tags" aria-label="Key Focus Areas">
                      <span>Shipment &amp; Transit Analytics</span>
                      <span>Service Quality Monitoring</span>
                      <span>Data Cleaning</span>
                      <span>Daily Summary Reporting</span>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </div>
        `;
      } else if (secId === "education") {
        pageBody.innerHTML = `
          <div class="edu-page-stage mag-vertical-book" data-section="education">
            <div class="edu-news-bg" aria-hidden="true">
              <img class="edu-clip edu-clip-1" src="./assets/newspaper-1.jpg" alt="" />
              <img class="edu-clip edu-clip-2" src="./assets/newspaper-2.jpg" alt="" />
              <img class="edu-clip edu-clip-3" src="./assets/newspaper-3.jpg" alt="" />
              <img class="edu-clip edu-clip-4" src="./assets/newspaper-2.jpg" alt="" />
              <img class="edu-clip edu-clip-5" src="./assets/newspaper-3.jpg" alt="" />
              <img class="edu-clip edu-clip-6" src="./assets/newspaper-1.jpg" alt="" />
              <img class="edu-clip edu-clip-7" src="./assets/newspaper-2.jpg" alt="" />
              <img class="edu-clip edu-clip-8" src="./assets/newspaper-1.jpg" alt="" />
              <img class="edu-clip edu-clip-9" src="./assets/newspaper-3.jpg" alt="" />
              <img class="edu-clip edu-clip-10" src="./assets/newspaper-2.jpg" alt="" />
            </div>
            <svg class="edu-bg-deco" viewBox="0 0 1440 1200" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
              <path class="edu-deco-line" d="M -40 190 C 120 120, 220 260, 380 185" />
              <path class="edu-deco-line edu-deco-red" d="M 1060 155 C 1200 95, 1310 235, 1480 165" />
              <circle class="edu-deco-ring" cx="120" cy="360" r="56" />
              <circle class="edu-deco-ring edu-deco-dashed" cx="1320" cy="410" r="78" />
              <path class="edu-deco-star" d="M 250 110 L 255 126 L 271 131 L 255 136 L 250 152 L 245 136 L 229 131 L 245 126 Z" />
              <path class="edu-deco-star" d="M 1200 265 L 1204 277 L 1216 281 L 1204 285 L 1200 297 L 1196 285 L 1184 281 L 1196 277 Z" />
              <text class="edu-deco-stamp" x="64" y="96">VOL. 02 · ACADEMIC ARCHIVE</text>
              <text class="edu-deco-stamp" x="1160" y="96">PHNOM PENH · 2026</text>
            </svg>
            <header class="mag-cover-intro mag-cover-overlap">
              <h2 class="mag-cover-wordmark edu-slot-wordmark" aria-label="Education">
                ${"Education".split("").map((ch, idx) => `
                  <span class="edu-slot-char" style="--slot-delay:${360 + idx * 85}ms">
                    <span class="edu-slot-ghost" aria-hidden="true">${ch}</span>
                    <span class="edu-slot-reel" aria-hidden="true">
                      <span>X</span><span>M</span><span>K</span><span>A</span><span>R</span><span>${ch}</span>
                    </span>
                  </span>
                `).join("")}
              </h2>
            </header>

            <div class="mag-a4-stack mag-a4-overlap">
              <!-- A4 PAGE 01: Limkokwing University + GPA + IELTS (Single 3D Curled Magazine Page) -->
              <article class="mag-a4-page">
                <span class="mag-crop-mark mag-crop-tl" aria-hidden="true">+</span>
                <span class="mag-crop-mark mag-crop-br" aria-hidden="true">+</span>

                <div class="mag-running-head mag-reveal">
                  <span>01 · ACADEMIC RECORD</span>
                  <span class="mag-red-pill">ISSUE 02 · 2026</span>
                  <span>LIMKOKWING UNIVERSITY</span>
                </div>

                <h1 class="mag-page-masthead mag-reveal">Education <span>History</span></h1>

                <!-- SECTION 01: Limkokwing University + GPA -->
                <section class="mag-ed-feature mag-reveal">
                  <div class="mag-ed-left">
                    <div class="mag-school-logo-wrap">
                      <img class="mag-school-logo mag-school-logo-uni" src="./assets/logo-limkokwing-cambodia.jpg?v=20261204x" alt="Limkokwing University of Creative Technology Cambodia" />
                    </div>
                    <h2 class="mag-serif-title">Limkokwing<br /><span>University</span></h2>
                    <p class="mag-lead-deg">BSc (Hons) in Software Engineering with Multimedia</p>
                    <p class="mag-ed-copy" style="margin-top:0.85rem;">Pursuing a Bachelor of Science (Hons) in Software Engineering with Multimedia—combining full-stack web &amp; mobile engineering with visual design, motion graphics, and interactive digital media.</p>
                    <div class="mag-ed-tags" style="margin-top:1rem;">
                      <span>GPA · 3.94</span>
                      <span>CUMULATIVE CGPA · 3.85</span>
                      <span>PHNOM PENH</span>
                    </div>
                  </div>
                  <div class="mag-ed-right">
                    <figure class="mag-transcript-fig mag-cert-full">
                      <img src="./assets/limkokwing-gpa.jpg?v=20261130e" alt="Limkokwing University GPA 3.94 and CGPA 3.85 Transcript" />
                      <figcaption class="mag-fig-cap">FIG 01 · OFFICIAL ACADEMIC TRANSCRIPT — 3.94 GPA / 3.85 CGPA</figcaption>
                    </figure>
                  </div>
                </section>

                <!-- Decorative Editorial Divider -->
                <div class="mag-ornament-rule mag-reveal" aria-hidden="true">
                  <span></span><em>◆</em><span></span>
                </div>

                <!-- SECTION 02: IELTS Academic Band 7.0 (Vertical Portrait Side-by-Side Layout) -->
                <section class="mag-ed-vertical mag-reveal">
                  <div class="mag-ed-left">
                    <div class="mag-school-logo-wrap">
                      <img class="mag-school-logo mag-logo-ielts" src="./assets/logo-ielts.svg?v=20261204t" alt="IELTS Official Logo" />
                    </div>
                    <h3 class="mag-serif-sub">IELTS<br /><span>Band 7.0</span></h3>
                    <p class="mag-lead-deg">IELTS Academic on Computer · <strong>30/06/2026 · Centre KH001</strong></p>
                    <p class="mag-ed-copy" style="margin-top:0.85rem;">Certified academic English proficiency across listening, reading, writing, and speaking—demonstrating strong comprehension and technical communication.</p>
                    <div class="mag-ed-tags" style="margin-top:1rem;">
                      <span>LISTENING · 8.5</span>
                      <span>READING · 6.5</span>
                      <span>WRITING · 6.0</span>
                      <span>SPEAKING · 6.0</span>
                    </div>
                  </div>
                  <figure class="mag-vertical-fig">
                    <img src="./assets/ielts-result.jpg?v=20261130f" alt="IELTS Academic Overall 7.0 Result" />
                    <figcaption class="mag-fig-cap">FIG 02 · OFFICIAL IELTS ACADEMIC TEST REPORT — OVERALL BAND 7.0</figcaption>
                  </figure>
                </section>

                <div class="mag-folio-foot mag-reveal">
                  <span>THE ROTH CHRONICLE · ACADEMIC &amp; LANGUAGE CREDENTIALS</span>
                  <strong>01</strong>
                </div>
              </article>

              <!-- A4 PAGE 02: ACE Diploma & Sovannaphumi High School -->
              <article class="mag-a4-page">
                <span class="mag-crop-mark mag-crop-tl" aria-hidden="true">+</span>
                <span class="mag-crop-mark mag-crop-br" aria-hidden="true">+</span>

                <div class="mag-running-head mag-reveal">
                  <span>02 · FOUNDATION &amp; DIPLOMA</span>
                  <span class="mag-red-pill">ISSUE 02 · ARCHIVE</span>
                  <span>PHNOM PENH, CAMBODIA</span>
                </div>

                <div class="mag-school-logo-wrap mag-reveal" style="margin-bottom:0.75rem;">
                  <img class="mag-school-logo" src="./assets/logo-ace.png?v=20261204o" alt="Australian Centre for Education (ACE) Logo" />
                </div>
                <section class="mag-ed-feature mag-reveal" style="padding-top:0;">
                  <div class="mag-ed-left">
                    <h2 class="mag-serif-title">Australian Centre<br /><span>for Education</span></h2>
                    <p class="mag-lead-deg">ACE Diploma Program · <strong>Completed</strong></p>
                  </div>
                  <div class="mag-ed-right">
                    <p class="mag-ed-copy">Completed the full English &amp; Academic Diploma track at the Australian Centre for Education (ACE), building strong academic writing, critical reading, presentation, and communication skills for university-level engineering studies.</p>
                    <div class="mag-ed-tags">
                      <span>ACADEMIC ENGLISH</span>
                      <span>DIPLOMA GRADUATE</span>
                      <span>1 JULY 2022</span>
                    </div>
                  </div>
                </section>

                <div class="mag-cert-pair mag-reveal">
                  <figure class="mag-transcript-fig">
                    <img src="./assets/ace-certificate.jpg?v=20261204p" alt="ACE Advanced Certificate in English — Hout Chanmonyroth" />
                    <figcaption class="mag-fig-cap">FIG 03 · ADVANCED CERTIFICATE IN ENGLISH — Australian Centre for Education (1 July 2022).</figcaption>
                  </figure>
                  <figure class="mag-transcript-fig">
                    <img src="./assets/ace-public-speaking.jpg?v=20261204q" alt="ACE Public Speaking Course Certificate — Hout Chanmonyroth" />
                    <figcaption class="mag-fig-cap">FIG 04 · PUBLIC SPEAKING COURSE — 45-hour intensive program covering presentation delivery &amp; pronunciation (03/12/2019).</figcaption>
                  </figure>
                </div>

                <div class="mag-ornament-rule mag-reveal" aria-hidden="true">
                  <span></span><em>◆</em><span></span>
                </div>

                <section class="mag-ed-feature mag-reveal">
                  <div class="mag-ed-left">
                    <div class="mag-school-logo-wrap">
                      <img class="mag-school-logo" src="./assets/logo-step.png?v=20261204v" alt="STEP IT Academy Cambodia Logo" />
                    </div>
                    <h3 class="mag-serif-sub">STEP IT<br /><span>Academy</span></h3>
                    <p class="mag-lead-deg">3D Design with Blender · <strong>56-Hour Intensive Course</strong></p>
                    <p class="mag-ed-copy" style="margin-top:0.85rem;">Completed the 56-hour intensive <strong>3D Design with Blender</strong> training program at STEP IT Academy Cambodia (August 17, 2024), covering 3D modeling, lighting, materials, and rendering workflows.</p>
                    <div class="mag-ed-tags" style="margin-top:1rem;">
                      <span>BLENDER 3D</span>
                      <span>56 HOURS INTENSIVE</span>
                      <span>AUGUST 2024</span>
                    </div>
                  </div>
                  <div class="mag-ed-right">
                    <figure class="mag-transcript-fig mag-cert-full">
                      <img src="./assets/step-blender-cert.jpg?v=20261204r" alt="STEP IT Academy 3D Design with Blender Certificate" />
                      <figcaption class="mag-fig-cap">FIG 05 · STEP IT ACADEMY CAMBODIA — 3D DESIGN WITH BLENDER (56 HOURS · AUGUST 17, 2024)</figcaption>
                    </figure>
                  </div>
                </section>

                <div class="mag-ornament-rule mag-reveal" aria-hidden="true">
                  <span></span><em>◆</em><span></span>
                </div>

                <section class="mag-ed-feature mag-reveal">
                  <div class="mag-ed-left">
                    <div class="mag-school-logo-wrap">
                      <img class="mag-school-logo" src="./assets/logo-sps.png?v=20261204o" alt="Sovannaphumi School Logo" />
                    </div>
                    <h3 class="mag-serif-sub">Sovannaphumi<br /><span>School</span></h3>
                    <p class="mag-lead-deg">High School Graduate · <strong>General Education</strong></p>
                  </div>
                  <div class="mag-ed-right">
                    <p class="mag-ed-copy">Completed secondary and high school education at Sovannaphumi School, developing a strong foundation in mathematics, sciences, and analytical problem-solving that led into software engineering and multimedia.</p>
                    <div class="mag-ed-tags">
                      <span>HIGH SCHOOL DIPLOMA</span>
                      <span>STEM FOUNDATION</span>
                      <span>CAMBODIA</span>
                    </div>
                  </div>
                </section>

                <div class="mag-ed-timeline mag-reveal">
                  <div class="mag-tl-item"><span>01</span><strong>Sovannaphumi School</strong><em>High School</em></div>
                  <div class="mag-tl-item"><span>02</span><strong>ACE</strong><em>Completed Diploma</em></div>
                  <div class="mag-tl-item"><span>03</span><strong>Limkokwing University</strong><em>3.94 GPA · 3.85 CGPA</em></div>
                  <div class="mag-tl-item"><span>04</span><strong>IELTS Academic</strong><em>Band 7.0</em></div>
                </div>

                <div class="mag-folio-foot mag-reveal">
                  <span>THE ROTH CHRONICLE · FOUNDATION &amp; HIGH SCHOOL</span>
                  <strong>02</strong>
                </div>
              </article>
            </div>
          </div>
        `;
        requestAnimationFrame(() => runEduFlyingPaper());
      } else if (secId === "projects") {
        renderProjectsCategoryGate();
      } else if (secId === "contact") {
        pageBody.innerHTML = `
          <div class="contact-page-stage" data-section="contact">
            <div class="contact-page-inner">
              <div class="contact-left">
                <h2 class="contact-title">LET'S WORK<br /><span>TOGETHER</span></h2>
                <p class="contact-sub">Open for software engineering, mobile &amp; web development, and creative interactive projects.</p>

                <div class="contact-links">
                  <a href="tel:077650853" class="contact-link-row">
                    <span>PHONE</span>
                    <strong>077 650 853 ↗</strong>
                  </a>
                  <a href="mailto:houtchanmonyroth7777@gmail.com" class="contact-link-row">
                    <span>EMAIL</span>
                    <strong>houtchanmonyroth7777@gmail.com ↗</strong>
                  </a>
                  <a href="https://github.com/kaazumiip" target="_blank" rel="noopener noreferrer" class="contact-link-row">
                    <span>GITHUB</span>
                    <strong>github.com/kaazumiip ↗</strong>
                  </a>
                </div>
              </div>

              <form class="contact-form-card" id="contactForm">
                <label>
                  <span>YOUR NAME</span>
                  <input type="text" id="cfName" placeholder="Hout Chanmonyroth" required />
                </label>
                <label>
                  <span>YOUR EMAIL</span>
                  <input type="email" id="cfEmail" placeholder="you@example.com" required />
                </label>
                <label>
                  <span>MESSAGE</span>
                  <textarea id="cfMsg" rows="4" placeholder="Tell me about your project..." required></textarea>
                </label>
                <button type="submit" class="contact-submit-btn">SEND MESSAGE →</button>
              </form>
            </div>
          </div>
        `;
        document.getElementById("contactForm")?.addEventListener("submit", (e) => {
          e.preventDefault();
          const n = document.getElementById("cfName")?.value || "";
          const em = document.getElementById("cfEmail")?.value || "";
          const m = document.getElementById("cfMsg")?.value || "";
          const subject = encodeURIComponent(`Portfolio Inquiry from ${n}`);
          const body = encodeURIComponent(`From: ${n} (${em})\n\n${m}`);
          window.location.href = `mailto:houtchanmonyroth7777@gmail.com?subject=${subject}&body=${body}`;
        });
      } else {
        pageBody.innerHTML = `<div class="blank-page-canvas" data-section="${secId}"></div>`;
      }
    }
  }

  // Parallax inside the Dedicated Section Page + Scroll-Up-At-Top to Zoom Back Out!
  let topOverscrollAccum = 0;
  let pageOpenTimestamp = 0;

  let projSmoothOffset = 0;
  let projRafId = null;
  let projSnapTimer = null;
  let projLastActiveMod = -1;
  let projWheelLockUntil = 0;
  let projWheelBound = false;

  function stepProjSnap(dir) {
    const cards = Array.from(document.querySelectorAll("#projReelTrack .proj-curved-card"));
    if (!cards.length || !pageScrollWrap) return;
    const midY = (window.innerHeight || 900) * 0.5;
    let closestIdx = 0;
    let closestDist = Infinity;
    cards.forEach((card, idx) => {
      const rect = card.getBoundingClientRect();
      const dist = Math.abs((rect.top + rect.height * 0.5) - midY);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = idx;
      }
    });
    const nextIdx = Math.max(0, Math.min(cards.length - 1, closestIdx + dir));
    const targetCard = cards[nextIdx];
    if (targetCard) {
      const rect = targetCard.getBoundingClientRect();
      const delta = (rect.top + rect.height * 0.5) - midY;
      pageScrollWrap.scrollTo({
        top: pageScrollWrap.scrollTop + delta,
        behavior: "smooth",
      });
    }
  }

  function ensureProjWheelSnap() {
    if (projWheelBound || !pageScrollWrap) return;
    projWheelBound = true;
    pageScrollWrap.addEventListener(
      "wheel",
      (e) => {
        if (!document.querySelector(".proj-reel-stage")) return;
        if (Math.abs(e.deltaY) < 6) return;
        e.preventDefault();
        const now = performance.now();
        if (now < projWheelLockUntil) return;
        projWheelLockUntil = now + 460;
        stepProjSnap(e.deltaY > 0 ? 1 : -1);
      },
      { passive: false }
    );
  }

  let activeProjSubView = null;

  let isCatZooming = false;

  function renderProjectsCategoryGate() {
    if (!pageBody) return;
    activeProjSubView = null;
    if (pageScrollWrap) pageScrollWrap.scrollTop = 0;
    projLastActiveMod = -1;
    pageBody.innerHTML = `
      <div class="proj-gate-stage proj-collage-stage" id="projGateStage" data-section="projects">
        <div class="proj-collage-bg" aria-hidden="true">
          <img class="pc-clip pc-clip-1" src="./assets/newspaper-1.jpg" alt="" />
          <img class="pc-clip pc-clip-2" src="./assets/newspaper-2.jpg" alt="" />
          <img class="pc-clip pc-clip-3" src="./assets/newspaper-3.jpg" alt="" />
          <img class="pc-clip pc-clip-4" src="./assets/newspaper-1.jpg" alt="" />
          <span class="pc-stamp pc-stamp-left">THE ROTH CHRONICLE</span>
          <span class="pc-stamp pc-stamp-right">ARCHIVE · 2026</span>
        </div>

        <header class="proj-gate-header proj-collage-masthead">
          <span class="pc-tape pc-tape-top" aria-hidden="true"></span>
          <h2 class="proj-gate-title">CHOOSE A <span>CATEGORY</span></h2>
          <p class="proj-gate-sub">Please choose project categories to see</p>
        </header>

        <div class="proj-news-cards-row">
          <button type="button" class="proj-news-card pnc-tilt-left" id="btnCatSoftware" aria-label="Enter Software Projects">
            <span class="pc-tape pc-tape-card" aria-hidden="true"></span>
            <div class="pnc-folio">
              <span>EDITION 01</span>
              <span>THE ROTH CHRONICLE</span>
              <span>09 BUILDS</span>
            </div>
            <div class="pnc-headline-row">
              <h3 class="pnc-headline">SOFTWARE</h3>
              <span class="pnc-badge">PROJECTS</span>
            </div>
            <div class="pnc-photo-wrap">
              <img class="pnc-photo-img" src="./assets/projects-poster.jpg?v=20261202ad" alt="Software Projects" />
            </div>
            <div class="pnc-columns">
              <p>Full-stack web storefronts, POS systems &amp; companion scanners.</p>
              <p>Cross-platform Flutter mobile apps &amp; interactive browser games.</p>
            </div>
            <div class="pnc-foot">
              <span>CODE · APPS · WEB</span>
              <strong>READ EDITION →</strong>
            </div>
          </button>

          <button type="button" class="proj-news-card pnc-tilt-right" id="btnCatMultimedia" aria-label="Enter Multimedia Projects">
            <span class="pc-tape pc-tape-card pc-tape-card-r" aria-hidden="true"></span>
            <div class="pnc-folio">
              <span>EDITION 02</span>
              <span>VISUAL SUPPLEMENT</span>
              <span>CREATIVE</span>
            </div>
            <div class="pnc-headline-row">
              <h3 class="pnc-headline">MULTIMEDIA</h3>
              <span class="pnc-badge">PROJECTS</span>
            </div>
            <div class="pnc-photo-wrap">
              <img class="pnc-photo-img" src="./assets/film-projects.jpg" alt="Multimedia Projects" />
            </div>
            <div class="pnc-columns">
              <p>Motion graphics, video editing &amp; visual storytelling.</p>
              <p>3D scenes, creative direction &amp; interactive media works.</p>
            </div>
            <div class="pnc-foot">
              <span>MOTION · 3D · VISUAL</span>
              <strong>READ EDITION →</strong>
            </div>
          </button>
        </div>

        <p class="proj-gate-foot">CLICK AN EDITION TO ZOOM IN</p>
      </div>
    `;

    const gate = document.getElementById("projGateStage");
    const swBtn = document.getElementById("btnCatSoftware");
    const mmBtn = document.getElementById("btnCatMultimedia");

    function zoomIntoCategoryEdition(btn, targetFn, titleText) {
      if (!gate || isCatZooming) return;
      isCatZooming = true;
      playSingleClick();

      const imgEl = btn.querySelector(".pnc-photo-img") || btn;
      const rect = imgEl.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const originX = rect.left + rect.width * 0.5;
      const originY = rect.top + rect.height * 0.5;

      if (zoomPortal && zoomPortalImg && zoomPortalTitle) {
        zoomPortalImg.src = imgEl.src || "./assets/projects-poster.jpg";
        zoomPortalTitle.textContent = titleText;
        gsap.killTweensOf(zoomPortal);
        zoomPortal.style.zIndex = "95";
        gsap.set(zoomPortal, {
          left: 0,
          top: 0,
          width: vw,
          height: vh,
          transformOrigin: "0 0",
          x: rect.left,
          y: rect.top,
          scaleX: rect.width / vw,
          scaleY: rect.height / vh,
          borderRadius: 8,
          opacity: 1,
          force3D: true,
        });
        zoomPortal.classList.add("active");
      }

      gsap.to(gate, {
        opacity: 0,
        duration: 0.34,
        ease: "power2.out",
      });

      gsap.to(zoomPortal, {
        x: 0,
        y: 0,
        scaleX: 1,
        scaleY: 1,
        borderRadius: 0,
        duration: 0.48,
        ease: "power3.inOut",
        force3D: true,
        onComplete: () => {
          targetFn();
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              gsap.to(zoomPortal, {
                opacity: 0,
                duration: 0.34,
                ease: "power2.out",
                onComplete: () => {
                  zoomPortal?.classList.remove("active");
                  if (zoomPortal) gsap.set(zoomPortal, { clearProps: "all" });
                  isCatZooming = false;
                },
              });
            });
          });
        },
      });
    }

    swBtn?.addEventListener("click", () => zoomIntoCategoryEdition(swBtn, renderSoftwareProjectsReel, "SOFTWARE PROJECTS"));
    mmBtn?.addEventListener("click", () => zoomIntoCategoryEdition(mmBtn, renderMultimediaProjectsView, "MULTIMEDIA PROJECTS"));
  }

  function zoomOutToCategoryGate() {
    if (isCatZooming) return;
    const prevCat = activeProjSubView;
    if (!prevCat || !zoomPortal || !zoomPortalImg || !zoomPortalTitle) {
      playSingleClick();
      renderProjectsCategoryGate();
      return;
    }

    isCatZooming = true;
    playSingleClick();

    const isMultimedia = prevCat === "multimedia";
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    zoomPortalImg.src = isMultimedia ? "./assets/film-projects.jpg" : "./assets/projects-poster.jpg?v=20261202ad";
    zoomPortalTitle.textContent = isMultimedia ? "MULTIMEDIA PROJECTS" : "SOFTWARE PROJECTS";

    gsap.killTweensOf(zoomPortal);
    zoomPortal.style.zIndex = "95";
    gsap.set(zoomPortal, {
      left: 0,
      top: 0,
      width: vw,
      height: vh,
      transformOrigin: "0 0",
      x: 0,
      y: 0,
      scaleX: 1,
      scaleY: 1,
      borderRadius: 0,
      opacity: 0,
      force3D: true,
    });
    zoomPortal.classList.add("active");

    gsap.to(zoomPortal, {
      opacity: 1,
      duration: 0.24,
      ease: "power2.out",
      onComplete: () => {
        renderProjectsCategoryGate();
        requestAnimationFrame(() => {
          const gate = document.getElementById("projGateStage");
          const targetBtn = document.getElementById(isMultimedia ? "btnCatMultimedia" : "btnCatSoftware");
          const targetImg = targetBtn?.querySelector(".pnc-photo-img") || targetBtn;
          const rect = targetImg
            ? targetImg.getBoundingClientRect()
            : { left: vw * 0.35, top: vh * 0.35, width: 300, height: 200 };

          const outTl = gsap.timeline({
            onComplete: () => {
              zoomPortal.classList.remove("active");
              gsap.set(zoomPortal, { clearProps: "all" });
              if (gate) gsap.set(gate, { clearProps: "transform,transformOrigin,opacity" });
              isCatZooming = false;
            },
          });

          if (gate) {
            gsap.set(gate, { opacity: 0 });
            outTl.to(gate, { opacity: 1, duration: 0.42, ease: "power2.out" }, 0.12);
          }

          outTl.to(
            zoomPortal,
            {
              x: rect.left,
              y: rect.top,
              scaleX: rect.width / vw,
              scaleY: rect.height / vh,
              borderRadius: 8,
              duration: 0.52,
              ease: "power3.inOut",
              force3D: true,
            },
            0
          );

          outTl.to(
            zoomPortal,
            {
              opacity: 0,
              duration: 0.22,
              ease: "power2.out",
            },
            0.38
          );
        });
      },
    });
  }

  function renderSoftwareProjectsReel() {
    if (!pageBody) return;
    activeProjSubView = "software";
    if (pageScrollWrap) pageScrollWrap.scrollTop = 0;
    pageBody.innerHTML = `
      <div class="eng-proj-stage" data-section="projects">
        <div class="eng-proj-inner">
          <h2 class="eng-proj-title">SOFTWARE<br /><span>PROJECTS</span></h2>
          <p class="eng-proj-sub">Full-stack web storefronts, POS systems, cross-platform Flutter mobile apps, and interactive web games.</p>

          <div class="mm-gallery-stack">
            <!-- SECTION 01: WEB & FULL-STACK SYSTEMS -->
            <section class="mm-video-section">
              <div class="mm-section-head">
                <span class="eng-card-num">01 · WEB &amp; FULL-STACK SYSTEMS</span>
                <h3>Web Applications</h3>
              </div>

              <div class="mm-poster-pair">
                <article class="mm-poster-card">
                  <a class="mm-poster-frame sw-frame-web" href="https://www.sreythacurtain.store" target="_blank" rel="noopener noreferrer">
                    <img src="./assets/sitha-curtain-ui.jpg?v=20261128at" alt="Sreytha Curtain Storefront" />
                  </a>
                  <div class="mm-poster-meta">
                    <span class="eng-card-num">01 · E-COMMERCE · WWW.SREYTHACURTAIN.STORE</span>
                    <h3>Sreytha Curtain</h3>
                    <p>Full-stack custom curtain &amp; home textile e-commerce storefront featuring fabric collections, free measurement booking via Telegram, checkout, order tracking, and an admin inventory dashboard.</p>
                    <a class="psd-link" href="https://www.sreythacurtain.store" target="_blank" rel="noopener noreferrer">Visit www.sreythacurtain.store ↗</a>
                  </div>
                </article>

                <article class="mm-poster-card">
                  <a class="mm-poster-frame sw-frame-duo" href="https://github.com/kaazumiip/Prism_Pos" target="_blank" rel="noopener noreferrer">
                    <img class="sw-duo-main" src="./assets/prism-pos-reel.png?v=20261202h" alt="Prism POS Interface" />
                    <img class="sw-duo-mob" src="./assets/prism-scanner-reel.jpg?v=20261203h" alt="Prism POS Mobile Scanner" />
                  </a>
                  <div class="mm-poster-meta">
                    <span class="eng-card-num">02 · POS SYSTEM · GITHUB</span>
                    <h3>Prism POS &amp; Scanner</h3>
                    <p>Sleek dark-mode Point-of-Sale &amp; inventory system featuring barcode scanning, real-time cart summary, Cash/Visa/ABA payment methods, and a companion Flutter mobile scanner.</p>
                    <a class="psd-link" href="https://github.com/kaazumiip/Prism_Pos" target="_blank" rel="noopener noreferrer">View on GitHub ↗</a>
                  </div>
                </article>

                <article class="mm-poster-card">
                  <a class="mm-poster-frame sw-frame-web" href="https://augment-landing.vercel.app/" target="_blank" rel="noopener noreferrer">
                    <img src="./assets/augment-landing-reel.jpg?v=20261203g" alt="Augment Landing Page" />
                  </a>
                  <div class="mm-poster-meta">
                    <span class="eng-card-num">03 · PRODUCT LANDING PAGE · VERCEL</span>
                    <h3>Augment Landing</h3>
                    <p>Dedicated web landing page showcasing the Augment music app, its AI sheet-generation workflow, and core musician tools.</p>
                    <a class="psd-link" href="https://augment-landing.vercel.app/" target="_blank" rel="noopener noreferrer">Visit augment-landing.vercel.app ↗</a>
                  </div>
                </article>
              </div>
            </section>

            <!-- SECTION 02: MOBILE APPLICATIONS (FLUTTER) -->
            <section class="mm-video-section">
              <div class="mm-section-head">
                <span class="eng-card-num">02 · CROSS-PLATFORM FLUTTER APPS</span>
                <h3>Mobile Applications</h3>
              </div>

              <div class="mm-poster-pair">
                <article class="mm-poster-card">
                  <a class="mm-poster-frame sw-frame-trio" href="https://github.com/kaazumiip/Augment" target="_blank" rel="noopener noreferrer">
                    <img src="./assets/augment-reel.jpg?v=20261203a" alt="Augment Music App Home" />
                    <img src="./assets/augment-tuner.jpg?v=20261204h" alt="Augment Guitar Tuner" />
                    <img src="./assets/augment-sheet.png?v=20261204h" alt="Augment Sheet Music Player" />
                  </a>
                  <div class="mm-poster-meta">
                    <span class="eng-card-num">04 · FLUTTER MUSIC APP · GITHUB</span>
                    <h3>Augment</h3>
                    <p>Mobile music companion built with Flutter featuring audio-to-sheet-music generation, a built-in metronome, tuner, and practice tools designed for musicians to create, practice, and perform.</p>
                    <a class="psd-link" href="https://github.com/kaazumiip/Augment" target="_blank" rel="noopener noreferrer">View on GitHub ↗</a>
                  </div>
                </article>

                <article class="mm-poster-card">
                  <a class="mm-poster-frame sw-frame-trio" href="https://github.com/kaazumiip/Evolve" target="_blank" rel="noopener noreferrer">
                    <img src="./assets/evolve-reel.jpg?v=20261203a" alt="Evolve Career Comparison" />
                    <img src="./assets/evolve-community.jpg?v=20261204h" alt="Evolve Student Community" />
                    <img src="./assets/evolve-insights.jpg?v=20261204h" alt="Evolve Personal Insights" />
                  </a>
                  <div class="mm-poster-meta">
                    <span class="eng-card-num">05 · FLUTTER CAREER APP · GITHUB</span>
                    <h3>Evolve</h3>
                    <p>Career &amp; interest exploration app built with Flutter that lets students compare fields side-by-side—like STEM &amp; Tech vs. Business—with insights on average salary, market demand, and work-life balance.</p>
                    <a class="psd-link" href="https://github.com/kaazumiip/Evolve" target="_blank" rel="noopener noreferrer">View on GitHub ↗</a>
                  </div>
                </article>

                <article class="mm-poster-card">
                  <a class="mm-poster-frame sw-frame-trio" href="https://github.com/kaazumiip/Pumber" target="_blank" rel="noopener noreferrer">
                    <img src="./assets/pumber-reel.jpg?v=20261204e" alt="Pumber AI To-Do App" />
                    <img src="./assets/pumber-calendar.png?v=20261204g" alt="Pumber Calendar" />
                    <img src="./assets/pumber-profile.png?v=20261204g" alt="Pumber Profile &amp; Stats" />
                  </a>
                  <div class="mm-poster-meta">
                    <span class="eng-card-num">06 · AI TO-DO &amp; SCHEDULE APP · GITHUB</span>
                    <h3>Pumber</h3>
                    <p>Sleek dark-mode daily to-do list &amp; schedule planner powered by AI task recommendations—suggesting personalized new tasks, routines, and learning goals alongside calendar tracking.</p>
                    <a class="psd-link" href="https://github.com/kaazumiip/Pumber" target="_blank" rel="noopener noreferrer">View on GitHub ↗</a>
                  </div>
                </article>

                <article class="mm-poster-card">
                  <a class="mm-poster-frame sw-frame-trio" href="https://github.com/kaazumiip/StudentAttendanceApp" target="_blank" rel="noopener noreferrer">
                    <img src="./assets/student-attendance-reel.jpg?v=20261204f" alt="Student Attendance QR Session" />
                    <img src="./assets/attendance-admin.jpg?v=20261204g" alt="Admin Dashboard" />
                    <img src="./assets/attendance-student.jpg?v=20261204g" alt="Student Check-In Portal" />
                  </a>
                  <div class="mm-poster-meta">
                    <span class="eng-card-num">07 · QR ATTENDANCE TRACKER · GITHUB</span>
                    <h3>Student Attendance App</h3>
                    <p>Mobile classroom attendance app generating live course QR codes with automatic lateness thresholds, photo gallery export, and instant sharing to Telegram or WhatsApp.</p>
                    <a class="psd-link" href="https://github.com/kaazumiip/StudentAttendanceApp" target="_blank" rel="noopener noreferrer">View on GitHub ↗</a>
                  </div>
                </article>
              </div>
            </section>

            <!-- SECTION 03: INTERACTIVE WEB GAMES -->
            <section class="mm-video-section">
              <div class="mm-section-head">
                <span class="eng-card-num">03 · BROWSER &amp; 3D GAMES</span>
                <h3>Interactive Games</h3>
              </div>

              <div class="mm-poster-pair">
                <article class="mm-poster-card">
                  <a class="mm-poster-frame sw-frame-web" href="https://jokhmorng.onrender.com" target="_blank" rel="noopener noreferrer">
                    <img src="./assets/jokhmorng-reel.png?v=20261203g" alt="Chok Hmong Party Question Card Game" />
                  </a>
                  <div class="mm-poster-meta">
                    <span class="eng-card-num">08 · WEB PARTY GAME · RENDER</span>
                    <h3>Chok Hmong</h3>
                    <p>Interactive online party question card game built for friends and group hangouts—featuring curated prompt decks, playful rounds, and instant web play.</p>
                    <a class="psd-link" href="https://jokhmorng.onrender.com" target="_blank" rel="noopener noreferrer">Play at jokhmorng.onrender.com ↗</a>
                  </div>
                </article>

                <article class="mm-poster-card">
                  <a class="mm-poster-frame sw-frame-web" href="https://chilly-farm.vercel.app/" target="_blank" rel="noopener noreferrer">
                    <img src="./assets/chilly-farm-reel.jpg?v=20261203g" alt="Chilly Farm 3D Orchard Game" />
                  </a>
                  <div class="mm-poster-meta">
                    <span class="eng-card-num">09 · 3D WEB GAME · VERCEL</span>
                    <h3>Chilly Farm</h3>
                    <p>Cozy 3D orchard &amp; jam artisan browser game where players harvest fruit, craft artisan jams, and manage a relaxing interactive 3D farm right in the browser.</p>
                    <a class="psd-link" href="https://chilly-farm.vercel.app/" target="_blank" rel="noopener noreferrer">Play at chilly-farm.vercel.app ↗</a>
                  </div>
                </article>
              </div>
            </section>
          </div>
        </div>
      </div>
    `;
  }

  function renderMultimediaProjectsView() {
    if (!pageBody) return;
    activeProjSubView = "multimedia";
    if (pageScrollWrap) pageScrollWrap.scrollTop = 0;
    pageBody.innerHTML = `
      <div class="eng-proj-stage" data-section="projects">
        <div class="eng-proj-inner">
          <h2 class="eng-proj-title">MULTIMEDIA<br /><span>PROJECTS</span></h2>
          <p class="eng-proj-sub">Exhibition posters, double-sided print flyers, brand campaigns, and visual design.</p>

          <div class="mm-gallery-stack">
            <!-- SECTION 01: VIDEO PRODUCTION -->
            <section class="mm-video-section">
              <div class="mm-section-head">
                <span class="eng-card-num">01 · MOTION &amp; COMMERCIALS</span>
                <h3>Videos</h3>
              </div>

              <div class="mm-video-grid">
                <article class="mm-video-card">
                  <div class="mm-video-frame">
                    <video controls playsinline preload="metadata">
                      <source src="https://res.cloudinary.com/dubgdczhf/video/upload/v1797703612/augment-launch-compressed_fz5ni3.mp4" type="video/mp4" />
                    </video>
                  </div>
                  <div class="mm-poster-meta">
                    <span class="eng-card-num">01 · LAUNCH FILM · AUGMENT</span>
                    <h3>Augment Launch Video</h3>
                    <p>Official product launch film for Augment—showcasing its music tools, audio-to-sheet workflow, and brand identity.</p>
                  </div>
                </article>

                <article class="mm-video-card">
                  <div class="mm-video-frame">
                    <video controls playsinline preload="metadata">
                      <source src="https://res.cloudinary.com/dubgdczhf/video/upload/v1797703304/Taskmate_npqeja.mp4" type="video/mp4" />
                    </video>
                  </div>
                  <div class="mm-poster-meta">
                    <span class="eng-card-num">02 · PRODUCT PROMO · VIDEO</span>
                    <h3>Taskmate</h3>
                    <p>Promotional motion &amp; product showcase video for Taskmate.</p>
                  </div>
                </article>

                <article class="mm-video-card">
                  <div class="mm-video-frame">
                    <video controls playsinline preload="metadata">
                      <source src="https://res.cloudinary.com/dubgdczhf/video/upload/v1797703348/monster_commercial_complete_final_jgbwqv.mp4" type="video/mp4" />
                    </video>
                  </div>
                  <div class="mm-poster-meta">
                    <span class="eng-card-num">03 · COMMERCIAL EDIT · VIDEO</span>
                    <h3>Monster Commercial</h3>
                    <p>High-energy commercial video edit &amp; visual effects showcase.</p>
                  </div>
                </article>

                <article class="mm-video-card">
                  <div class="mm-video-frame">
                    <video controls playsinline preload="metadata">
                      <source src="https://res.cloudinary.com/dubgdczhf/video/upload/v1797703663/among-us-compressed_sj8fvb.mp4" type="video/mp4" />
                    </video>
                  </div>
                  <div class="mm-poster-meta">
                    <span class="eng-card-num">04 · MOTION &amp; ANIMATION · VIDEO</span>
                    <h3>Among Us</h3>
                    <p>Animated video edit &amp; motion graphics piece inspired by Among Us.</p>
                  </div>
                </article>
              </div>
            </section>

            <!-- SECTION 02: POSTERS -->
            <section class="mm-video-section">
              <div class="mm-section-head">
                <span class="eng-card-num">02 · PRINT &amp; CAMPAIGN DESIGN</span>
                <h3>Posters</h3>
              </div>

              <div class="mm-poster-pair">
                <article class="mm-poster-card">
                  <div class="mm-poster-frame mm-frame-landscape">
                    <img src="./assets/mm-augment-poster-light.png?v=20261203x" alt="Augment Exhibition Poster — Collage Edition" />
                  </div>
                  <div class="mm-poster-meta">
                    <span class="eng-card-num">01 · EXHIBITION POSTER · COLLAGE EDITION</span>
                    <h3>Music, Easier with Augment</h3>
                    <p>Mixed-media collage exhibition poster featuring torn newsprint, 3D mascot art, mobile UI showcase, and feature callouts.</p>
                  </div>
                </article>

                <article class="mm-poster-card">
                  <div class="mm-poster-frame mm-frame-landscape">
                    <img src="./assets/mm-augment-poster-dark.jpg?v=20261203x" alt="Augment Exhibition Poster — Dark Edition" />
                  </div>
                  <div class="mm-poster-meta">
                    <span class="eng-card-num">02 · EXHIBITION POSTER · DARK EDITION</span>
                    <h3>Augment — Dark Key Visual</h3>
                    <p>High-contrast dark-mode presentation poster highlighting Augment's sheet generation, metronome, community, and marketplace.</p>
                  </div>
                </article>
              </div>

              <div class="mm-poster-quad">
                <article class="mm-poster-card">
                  <div class="mm-poster-frame mm-frame-portrait">
                    <img src="./assets/mm-evolve-poster.jpg?v=20261203x" alt="Evolve Showcase Poster" />
                  </div>
                  <div class="mm-poster-meta">
                    <span class="eng-card-num">03 · EXHIBITION POSTER</span>
                    <h3>What Is Evolve</h3>
                    <p>Full project showcase poster covering Evolve's mission, user personas, UI screens, and design system.</p>
                  </div>
                </article>

                <article class="mm-poster-card">
                  <div class="mm-poster-frame mm-frame-portrait">
                    <img src="./assets/mm-cafe-egg-coffee.jpg?v=20261203x" alt="Café Library Egg Coffee Poster" />
                  </div>
                  <div class="mm-poster-meta">
                    <span class="eng-card-num">04 · COMMERCIAL POSTER</span>
                    <h3>Café Library — Egg Coffee</h3>
                    <p>Product manipulation &amp; Khmer typography social campaign poster for Café Library's signature Egg Coffee.</p>
                  </div>
                </article>

                <article class="mm-poster-card">
                  <div class="mm-poster-frame mm-frame-portrait">
                    <img src="./assets/mm-cafe-matcha.jpg?v=20261203x" alt="Café Library Coconut Matcha Poster" />
                  </div>
                  <div class="mm-poster-meta">
                    <span class="eng-card-num">05 · COMMERCIAL POSTER</span>
                    <h3>Café Library — Coconut Matcha</h3>
                    <p>Fresh beverage compositing &amp; promotional campaign poster for Café Library's Coconut Matcha.</p>
                  </div>
                </article>

                <article class="mm-poster-card">
                  <div class="mm-poster-frame mm-frame-portrait">
                    <img src="./assets/mm-sreytha-curtain-poster.jpg?v=20261204j" alt="Sreytha Curtain Promotional Poster" />
                  </div>
                  <div class="mm-poster-meta">
                    <span class="eng-card-num">06 · PROMOTIONAL POSTER</span>
                    <h3>Sreytha Curtain — Social Ad</h3>
                    <p>Khmer-language promotional poster for Sreytha Curtain showcasing custom living room &amp; bedroom curtain installations and contact details.</p>
                  </div>
                </article>
              </div>
            </section>

            <!-- SECTION 03: DOUBLE-SIDED FLYERS -->
            <section class="mm-video-section">
              <div class="mm-section-head">
                <span class="eng-card-num">03 · INTERACTIVE 3D PRINT</span>
                <h3>Flyers</h3>
              </div>

              <div class="mm-flyer-grid">
              <article class="mm-flyer-showcase">
                <div class="mm-flyer-copy">
                  <span class="eng-card-num">01 · DOUBLE-SIDED FLYER · 3D FLIP</span>
                  <h3>Augment Promotional Flyer</h3>
                  <p>Double-sided promotional print flyer designed for <strong>Augment (Major Project 2)</strong> at Limkokwing University—combining a 3D mascot collage front cover with a feature breakdown, app sneak peek, and QR code on the back.</p>
                  <button type="button" class="mm-flip-btn" data-flip-target="mmFlyerAugment">FLIP TO BACK SIDE ↻</button>
                  <span class="mm-flip-hint">Click the flyer or button to flip between Front &amp; Back</span>
                </div>

                <div class="mm-flyer-scene" data-flip-target="mmFlyerAugment" role="button" tabindex="0" aria-label="Flip Augment Flyer">
                  <div class="mm-flyer-card" id="mmFlyerAugment">
                    <div class="mm-flyer-face mm-flyer-front">
                      <span class="mm-side-pill">FRONT</span>
                      <img src="./assets/augment-flyer-front.jpg?v=20261203w" alt="Augment Flyer Front" />
                    </div>
                    <div class="mm-flyer-face mm-flyer-back">
                      <span class="mm-side-pill">BACK</span>
                      <img src="./assets/augment-flyer-back.jpg?v=20261203w" alt="Augment Flyer Back" />
                    </div>
                  </div>
                </div>
              </article>

              <article class="mm-flyer-showcase">
                <div class="mm-flyer-copy">
                  <span class="eng-card-num">02 · DOUBLE-SIDED FLYER · 3D FLIP</span>
                  <h3>Evolve Promotional Flyer</h3>
                  <p>Double-sided print flyer for <strong>Evolve — Explore, Grow, Decide</strong>, showcasing Cambodia's student growth &amp; career exploration platform with head-to-head field comparisons, scholarship tools, and QR access.</p>
                  <button type="button" class="mm-flip-btn" data-flip-target="mmFlyerEvolve">FLIP TO BACK SIDE ↻</button>
                  <span class="mm-flip-hint">Click the flyer or button to flip between Front &amp; Back</span>
                </div>

                <div class="mm-flyer-scene" data-flip-target="mmFlyerEvolve" role="button" tabindex="0" aria-label="Flip Evolve Flyer">
                  <div class="mm-flyer-card" id="mmFlyerEvolve">
                    <div class="mm-flyer-face mm-flyer-front">
                      <span class="mm-side-pill">FRONT</span>
                      <img src="./assets/mm-evolve-flyer-front.jpg?v=20261203x" alt="Evolve Flyer Front" />
                    </div>
                    <div class="mm-flyer-face mm-flyer-back">
                      <span class="mm-side-pill">BACK</span>
                      <img src="./assets/mm-evolve-flyer-back.jpg?v=20261203x" alt="Evolve Flyer Back" />
                    </div>
                  </div>
                </div>
              </article>

              <article class="mm-flyer-showcase">
                <div class="mm-flyer-copy">
                  <span class="eng-card-num">03 · TRI-FOLD BROCHURE · 3D FLIP</span>
                  <h3>Innisfree Green Tea Brochure</h3>
                  <p>Double-sided tri-fold skincare brochure designed for <strong>Innisfree Green Tea</strong>—featuring brand heritage &amp; Jeju green tea story on the outside, and a numbered 01–04 product &amp; ingredient guide on the inside.</p>
                  <button type="button" class="mm-flip-btn" data-flip-target="mmFlyerInnisfree">FLIP TO BACK SIDE ↻</button>
                  <span class="mm-flip-hint">Click the brochure or button to flip between Outside &amp; Inside</span>
                </div>

                <div class="mm-flyer-scene mm-flyer-scene-landscape" data-flip-target="mmFlyerInnisfree" role="button" tabindex="0" aria-label="Flip Innisfree Brochure">
                  <div class="mm-flyer-card" id="mmFlyerInnisfree">
                    <div class="mm-flyer-face mm-flyer-front">
                      <span class="mm-side-pill">OUTSIDE</span>
                      <img src="./assets/mm-innisfree-front.png?v=20261203ab" alt="Innisfree Green Tea Brochure Outside" />
                    </div>
                    <div class="mm-flyer-face mm-flyer-back">
                      <span class="mm-side-pill">INSIDE</span>
                      <img src="./assets/mm-innisfree-back.png?v=20261203ab" alt="Innisfree Green Tea Brochure Inside" />
                    </div>
                  </div>
                </div>
              </article>
              </div>
            </section>

            <!-- SECTION 04: CATALOGUE (REAL 3D FLIPBOOK) -->
            <section class="mm-video-section">
              <div class="mm-section-head">
                <span class="eng-card-num">04 · EDITORIAL PUBLICATION · 22-PAGE FLIPBOOK</span>
                <h3>Catalogue</h3>
              </div>

              <div class="cat-book-wrapper">
                <div class="cat-book-top">
                  <div>
                    <h4>MINGA LONDON — Lookbook Catalogue</h4>
                    <p>22-page streetwear fashion lookbook &amp; product catalogue. Click any page or use the controls to flip through the book.</p>
                  </div>
                  <div class="cat-book-controls">
                    <button type="button" class="cat-book-btn" id="catPrevBtn">← PREV</button>
                    <span class="cat-book-status" id="catPageStatus">COVER (1 / 22)</span>
                    <button type="button" class="cat-book-btn" id="catNextBtn">NEXT →</button>
                  </div>
                </div>

                <div class="cat-book-stage" id="catBookStage">
                  <div class="cat-book" id="catFlipBook"></div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    `;

    // Build 11 double-sided 3D leaves for the 22-page Minga London Catalogue
    const flipBook = document.getElementById("catFlipBook");
    const prevBtn = document.getElementById("catPrevBtn");
    const nextBtn = document.getElementById("catNextBtn");
    const statusEl = document.getElementById("catPageStatus");
    const TOTAL_LEAVES = 11;
    let currentLeaf = 0; // 0 = closed front cover, 11 = closed back cover

    if (flipBook) {
      const leafEls = [];
      for (let i = 0; i < TOTAL_LEAVES; i++) {
        const frontNum = String(i * 2 + 1).padStart(2, "0");
        const backNum = String(i * 2 + 2).padStart(2, "0");
        const leaf = document.createElement("div");
        leaf.className = "cat-leaf";
        leaf.style.zIndex = String(TOTAL_LEAVES - i);
        leaf.innerHTML = `
          <div class="cat-leaf-face cat-leaf-front">
            <img src="./assets/minga/page-${frontNum}.jpg?v=20261203ac" alt="Minga Catalogue Page ${i * 2 + 1}" loading="lazy" />
          </div>
          <div class="cat-leaf-face cat-leaf-back">
            <img src="./assets/minga/page-${backNum}.jpg?v=20261203ac" alt="Minga Catalogue Page ${i * 2 + 2}" loading="lazy" />
          </div>
        `;
        leaf.addEventListener("click", () => {
          if (i >= currentLeaf) {
            flipNext();
          } else {
            flipPrev();
          }
        });
        flipBook.appendChild(leaf);
        leafEls.push(leaf);
      }

      function syncBookUI() {
        leafEls.forEach((leaf, i) => {
          const isTurned = i < currentLeaf;
          leaf.classList.toggle("is-turned", isTurned);
          leaf.style.zIndex = isTurned ? String(i + 1) : String(TOTAL_LEAVES - i);
        });
        flipBook.classList.toggle("is-open", currentLeaf > 0 && currentLeaf < TOTAL_LEAVES);
        flipBook.classList.toggle("is-closed-back", currentLeaf === TOTAL_LEAVES);

        if (statusEl) {
          if (currentLeaf === 0) statusEl.textContent = "COVER (1 / 22)";
          else if (currentLeaf === TOTAL_LEAVES) statusEl.textContent = "BACK COVER (22 / 22)";
          else statusEl.textContent = `PAGES ${currentLeaf * 2}–${currentLeaf * 2 + 1} / 22`;
        }
        if (prevBtn) prevBtn.disabled = currentLeaf === 0;
        if (nextBtn) nextBtn.disabled = currentLeaf === TOTAL_LEAVES;
      }

      function flipNext() {
        if (currentLeaf >= TOTAL_LEAVES) return;
        currentLeaf += 1;
        playPaperCrunch(0.42);
        syncBookUI();
      }

      function flipPrev() {
        if (currentLeaf <= 0) return;
        currentLeaf -= 1;
        playPaperCrunch(0.42);
        syncBookUI();
      }

      prevBtn?.addEventListener("click", flipPrev);
      nextBtn?.addEventListener("click", flipNext);
      syncBookUI();
    }

    document.querySelectorAll("[data-flip-target]").forEach((el) => {
      const targetId = el.getAttribute("data-flip-target");
      const toggle = () => {
        const card = targetId ? document.getElementById(targetId) : null;
        if (!card) return;
        playPaperCrunch(0.45);
        const flipped = card.classList.toggle("is-flipped");
        const btn = document.querySelector(`.mm-flip-btn[data-flip-target="${targetId}"]`);
        if (btn) btn.textContent = flipped ? "FLIP TO FRONT SIDE ↻" : "FLIP TO BACK SIDE ↻";
      };
      el.addEventListener("click", toggle);
      if (el.classList.contains("mm-flyer-scene")) {
        el.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggle();
          }
        });
      }
    });
  }

  const PROJ_REEL_META = [
    {
      tag: "01 · E-COMMERCE · WWW.SREYTHACURTAIN.STORE",
      title: "SREYTHA CURTAIN",
      body: "Full-stack custom curtain & home textile e-commerce storefront featuring fabric collections, free measurement booking via Telegram, checkout, order tracking, and an admin inventory dashboard.",
      url: "https://www.sreythacurtain.store",
      linkText: "Visit www.sreythacurtain.store ↗",
    },
    {
      tag: "02 · POS SYSTEM · GITHUB",
      title: "PRISM POS",
      body: "Sleek dark-mode Point-of-Sale & inventory system featuring barcode scanning, real-time cart summary, Cash/Visa/ABA payment methods, and a companion Flutter mobile scanner.",
      url: "https://github.com/kaazumiip/Prism_Pos",
      linkText: "View on GitHub ↗",
    },
    {
      tag: "03 · FLUTTER MUSIC APP · GITHUB",
      title: "AUGMENT",
      body: "Mobile music companion built with Flutter featuring audio-to-sheet-music generation, a built-in metronome, tuner, and practice tools designed for musicians to create, practice, and perform.",
      url: "https://github.com/kaazumiip/Augment",
      linkText: "View on GitHub ↗",
    },
    {
      tag: "04 · PRODUCT LANDING PAGE · AUGMENT-LANDING.VERCEL.APP",
      title: "AUGMENT LANDING",
      body: "Dedicated web landing page showcasing the Augment music app, its AI sheet-generation workflow, and core musician tools.",
      url: "https://augment-landing.vercel.app/",
      linkText: "Visit augment-landing.vercel.app ↗",
    },
    {
      tag: "05 · FLUTTER CAREER APP · GITHUB",
      title: "EVOLVE",
      body: "Career & interest exploration app built with Flutter that lets students compare fields side-by-side—like STEM & Tech vs. Business—with insights on average salary, market demand, and work-life balance.",
      url: "https://github.com/kaazumiip/Evolve",
      linkText: "View on GitHub ↗",
    },
    {
      tag: "06 · WEB PARTY GAME · JOKHMORNG.ONRENDER.COM",
      title: "CHOK HMONG",
      body: "Interactive online party question card game built for friends and group hangouts—featuring curated prompt decks, playful rounds, and instant web play.",
      url: "https://jokhmorng.onrender.com",
      linkText: "Play at jokhmorng.onrender.com ↗",
    },
    {
      tag: "07 · 3D WEB GAME · CHILLY-FARM.VERCEL.APP",
      title: "CHILLY FARM",
      body: "Cozy 3D orchard & jam artisan browser game where players harvest fruit, craft artisan jams, and manage a relaxing interactive 3D farm right in the browser.",
      url: "https://chilly-farm.vercel.app/",
      linkText: "Play at chilly-farm.vercel.app ↗",
    },
  ];

  function updateProjSideDesc(modIdx) {
    if (modIdx === projLastActiveMod) return;
    projLastActiveMod = modIdx;
    const box = document.getElementById("projSideDesc");
    const item = PROJ_REEL_META[modIdx];
    if (!box || !item) return;
    box.innerHTML = `
      <div class="psd-anim">
        <span class="psd-tag">${item.tag}</span>
        <h3 class="psd-title">${item.title}</h3>
        <p class="psd-body">${item.body}</p>
        ${item.url ? `<a class="psd-link" href="${item.url}" target="_blank" rel="noopener noreferrer">${item.linkText}</a>` : ""}
      </div>
    `;
  }

  function snapProjToCenter(cards) {
    if (!cards.length || !pageScrollWrap) return;
    const midY = (window.innerHeight || 900) * 0.5;
    let bestDelta = Infinity;
    cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      const delta = (rect.top + rect.height * 0.5) - midY;
      if (Math.abs(delta) < Math.abs(bestDelta)) {
        bestDelta = delta;
      }
    });
    if (Math.abs(bestDelta) > 4 && Math.abs(bestDelta) < 420) {
      pageScrollWrap.scrollTo({
        top: pageScrollWrap.scrollTop + bestDelta,
        behavior: "smooth",
      });
    }
  }

  function renderProjReelPhysics() {
    const cards = document.querySelectorAll("#projReelTrack .proj-curved-card");
    if (!cards.length || !pageScrollWrap) {
      projRafId = null;
      return;
    }

    const track = document.getElementById("projReelTrack");
    if (track) {
      const cycleH = track.scrollHeight / 3;
      if (cycleH > 0) {
        if (pageScrollWrap.scrollTop < cycleH * 0.45) {
          pageScrollWrap.scrollTop += cycleH;
          projSmoothOffset += cycleH;
        } else if (pageScrollWrap.scrollTop > cycleH * 1.55) {
          pageScrollWrap.scrollTop -= cycleH;
          projSmoothOffset -= cycleH;
        }
      }
    }

    const targetY = pageScrollWrap.scrollTop;
    const diff = targetY - projSmoothOffset;
    projSmoothOffset += diff * 0.13;
    const velocity = Math.max(-45, Math.min(45, diff * 0.12));

    const vh = window.innerHeight || 900;
    const midY = vh * 0.5;
    let closestIdx = 0;
    let closestDist = Infinity;

    cards.forEach((card, idx) => {
      const rect = card.getBoundingClientRect();
      const cardMid = rect.top + rect.height * 0.5;
      const norm = Math.max(-1.25, Math.min(1.25, (cardMid - midY) / (vh * 0.52)));
      const absN = Math.abs(norm);
      if (absN < closestDist) {
        closestDist = absN;
        closestIdx = idx;
      }

      const rotX = -norm * 24 + velocity * 0.18;
      const rotY = norm * -9;
      const skewY = velocity * 0.045;
      const scale = 1 - absN * 0.12;
      const shiftX = absN * absN * 38;
      card.style.transform = `perspective(1100px) translate3d(${shiftX.toFixed(1)}px, 0, 0) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) skewY(${skewY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      card.style.opacity = String(Math.max(0.38, 1 - absN * 0.42));
    });

    const activeMod = closestIdx % PROJ_REEL_META.length;
    document.querySelectorAll("#projReelIndex li").forEach((li, i) => {
      li.classList.toggle("is-active", i === activeMod);
    });
    updateProjSideDesc(activeMod);

    if (Math.abs(diff) > 0.35) {
      projRafId = requestAnimationFrame(renderProjReelPhysics);
    } else {
      projRafId = null;
    }
  }

  function updateProjReel3D() {
    ensureProjWheelSnap();
    if (!projRafId) {
      projRafId = requestAnimationFrame(renderProjReelPhysics);
    }
    clearTimeout(projSnapTimer);
    projSnapTimer = setTimeout(() => {
      const cards = document.querySelectorAll("#projReelTrack .proj-curved-card");
      snapProjToCenter(cards);
    }, 140);
  }

  let eduFlyRafId = null;
  let eduFlyTimerId = null;

  function runEduFlyingPaper() {
    if (eduFlyRafId) {
      cancelAnimationFrame(eduFlyRafId);
      eduFlyRafId = null;
    }
    if (eduFlyTimerId) {
      clearTimeout(eduFlyTimerId);
      eduFlyTimerId = null;
    }

    const stage = document.querySelector(".edu-page-stage");
    const stack = stage?.querySelector(".mag-a4-overlap");
    const firstPage = stack?.querySelector(".mag-a4-page");
    if (!stage || !stack || !firstPage) {
      initMagScrollReveals();
      return;
    }

    // Keep Page 01 content crisp and visible throughout the entire flight
    firstPage.querySelectorAll(".mag-reveal").forEach((el) => el.classList.add("in-view"));

    // Start the REAL magazine page solid (no fade!) far back behind "Education"
    firstPage.style.opacity = "1";
    firstPage.style.transform =
      "perspective(2000px) translate3d(0px, -240px, -1400px) scale(0.06) rotateX(40deg) rotateY(-2deg) rotateZ(0deg)";

    // Wait 320ms so the film-frame zoomPortal has dissolved
    eduFlyTimerId = setTimeout(() => {
      if (!document.body.contains(firstPage)) return;
      playPaperCrunch(0.5);

      const DURATION = 1850;
      const startTime = performance.now();
      let playedMidFlutter = false;

      function tick(now) {
        if (!document.body.contains(firstPage)) return;
        const u = Math.min(1, (now - startTime) / DURATION);
        const easeOut = 1 - Math.pow(1 - u, 3);
        const damp = Math.pow(1 - u, 1.85);

        if (!playedMidFlutter && u > 0.42) {
          playedMidFlutter = true;
          playPaperCrunch(0.32);
        }

        // Glides straight out from behind "Education" to the front (100% solid, zero fade)
        const z = -1400 * Math.pow(1 - u, 2.25);
        const x = 60 * Math.sin(u * Math.PI * 2.0) * damp;
        const y = -240 * Math.pow(1 - u, 2.0) - 26 * Math.sin(u * Math.PI * 2.0) * damp;
        const scale = 0.06 + 0.94 * easeOut;

        const rotX = damp * (40 * Math.cos(u * Math.PI * 1.8));
        const rotY = damp * (-16 * Math.sin(u * Math.PI * 2.0));
        const rotZ = damp * (-8 * Math.sin(u * Math.PI * 2.0));
        const skewX = damp * (-4.5 * Math.sin(u * Math.PI * 2.5));
        const skewY = damp * (2.5 * Math.cos(u * Math.PI * 2.0));

        firstPage.style.transform =
          `perspective(2000px) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) ` +
          `scale(${scale.toFixed(4)}) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) ` +
          `rotateZ(${rotZ.toFixed(2)}deg) skewX(${skewX.toFixed(2)}deg) skewY(${skewY.toFixed(2)}deg)`;

        if (u < 1) {
          eduFlyRafId = requestAnimationFrame(tick);
        } else {
          firstPage.style.opacity = "1";
          firstPage.style.transform = "";
          initMagScrollReveals();
          eduFlyRafId = null;
        }
      }

      eduFlyRafId = requestAnimationFrame(tick);
    }, 340);
  }

  function initMagScrollReveals() {
    const items = document.querySelectorAll(".mag-vertical-book .mag-reveal");
    if (!items.length || !pageScrollWrap) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
          }
        });
      },
      { root: pageScrollWrap, threshold: 0.02 }
    );
    items.forEach((el, i) => {
      el.style.transitionDelay = `${(i % 4) * 90}ms`;
      obs.observe(el);
    });
  }

  // Smooth 60fps lerped scroll choreography for About Me:
  //   0.00 -> 0.30: Portrait glides center -> right + "HI, I'M MONYROTH" enters on left
  //   0.34 -> 0.58: Portrait, text, newspapers & doodles fly UP out of frame at staggered speeds
  //   0.56 -> 0.96: Scrapbook Pinboard Journey cards + purple yarn pop up strictly 1 by 1!
  let aboutTargetProg = 0;
  let aboutSmoothProg = 0;
  let aboutRafId = null;

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }
  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }
  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function renderAboutProgress(p) {
    const mover = document.getElementById("rothPortraitMover");
    const introCopy = document.getElementById("rothIntroCopy");
    const doodleBg = document.getElementById("rothDoodleBg");
    const heroStage = document.getElementById("rothHeroStage");
    const journeyScene = document.getElementById("aboutJourneyScene");
    if (!mover || !heroStage || !journeyScene) return;

    // Phase 1 (0.02 -> 0.18): Slide portrait center -> right (+21vw) & reveal "HI, I'M MONYROTH"
    const pSlide = easeInOutCubic(clamp01((p - 0.02) / 0.16));
    // Phase 2 (0.20 -> 0.34): Sweep ALL hero elements UP out of frame!
    const pExit = easeInOutCubic(clamp01((p - 0.20) / 0.14));

    const portraitX = pSlide * 21; // vw
    const portraitY = -pExit * 115; // vh
    mover.style.transform = `translate3d(${portraitX.toFixed(2)}vw, ${portraitY.toFixed(2)}vh, 0)`;

    if (introCopy) {
      const copyIn = easeOutCubic(clamp01((p - 0.08) / 0.22));
      const copyY = -pExit * 122;
      const copyX = (1 - copyIn) * -44;
      introCopy.style.opacity = (copyIn * (1 - pExit * 1.15)).toFixed(3);
      introCopy.style.transform = `translate3d(${copyX.toFixed(1)}px, calc(-50% + ${copyY.toFixed(2)}vh), 0)`;
    }

    if (doodleBg) {
      doodleBg.style.transform = `translate3d(0, ${(-pExit * 95).toFixed(2)}vh, 0)`;
      doodleBg.style.opacity = String(Math.max(0, 1 - pExit * 1.25));
    }

    // Staggered upward flight for each of the 15 scattered newspapers + gentle parting on left!
    document.querySelectorAll("#rothBgNewspapers .paper-exit-wrap").forEach((wrap) => {
      const spd = parseFloat(wrap.getAttribute("data-speed") || "1");
      const side = parseFloat(wrap.getAttribute("data-side") || "1");
      const shiftX = side < 0 ? pSlide * -6 : pSlide * 3;
      const flyY = -pExit * 125 * spd;
      wrap.style.transform = `translate3d(${shiftX.toFixed(2)}vw, ${flyY.toFixed(2)}vh, 0)`;
      wrap.style.opacity = String(Math.max(0, 1 - pExit * 1.15));
    });

    heroStage.style.pointerEvents = pExit >= 0.98 ? "none" : "auto";

    // Phase 3 (0.33 -> 0.56): Pinboard Tech Stack scene enters + cards & yarn pop in 1 by 1!
    // Phase 4 (0.58 -> 0.66): Tech Stack slides LEFT out of frame while Projects slides in from RIGHT!
    // Phase 5 (0.66 -> 1.00): Melon-style scroll-driven Projects switcher (cycles 01 -> 06 as you scroll!)
    const boardFade = clamp01((p - 0.32) / 0.06);
    const pHoriz = easeInOutCubic(clamp01((p - 0.58) / 0.08));
    journeyScene.style.opacity = boardFade.toFixed(3);
    journeyScene.style.transform = `translate3d(${(-pHoriz * 100).toFixed(2)}vw, 0, 0)`;
    journeyScene.style.pointerEvents = boardFade > 0.5 && pHoriz < 0.5 ? "auto" : "none";

    const projSlide = document.getElementById("aboutProjectsSlide");
    if (projSlide) {
      projSlide.style.transform = `translate3d(${((1 - pHoriz) * 100).toFixed(2)}vw, 0, 0)`;
      projSlide.style.opacity = clamp01(pHoriz * 1.4).toFixed(3);
      projSlide.style.pointerEvents = pHoriz > 0.5 ? "auto" : "none";

      // Scroll-driven active project index (0..3)
      if (p >= 0.65) {
        const projProg = clamp01((p - 0.66) / 0.32);
        const activeIdx = Math.min(3, Math.floor(projProg * 4));
        setActiveMelonProject(activeIdx);
      }
    }

    // Sequential 1-by-1 thresholds for the 5 Tech Stack category panels + pins + connecting yarn segments
    const cardStarts = [0.34, 0.39, 0.44, 0.49, 0.54];
    cardStarts.forEach((st, idx) => {
      const cp = easeOutCubic(clamp01((p - st) / 0.045));
      const cardEl = document.getElementById(`jbCard${idx + 1}`);
      const pinEl = document.getElementById(`jbPin${idx + 1}`);
      if (cardEl) {
        cardEl.style.opacity = cp.toFixed(3);
        const sc = 0.82 + 0.18 * cp;
        const liftY = (1 - cp) * 42;
        cardEl.style.transform = `translate(-50%, calc(-50% + ${liftY.toFixed(1)}px)) rotate(var(--rot, 0deg)) scale(${sc.toFixed(3)})`;
      }
      if (pinEl) {
        pinEl.style.opacity = cp.toFixed(3);
        pinEl.style.transform = `translate(-50%, -50%) scale(${(0.3 + 0.7 * cp).toFixed(3)})`;
      }
    });

    const segStarts = [0.37, 0.42, 0.47, 0.52];
    segStarts.forEach((st, idx) => {
      const sp = clamp01((p - st) / 0.04);
      const segEl = document.getElementById(`yarnSeg${idx + 1}`);
      if (segEl) {
        segEl.style.strokeDashoffset = String(((1 - sp) * 600).toFixed(1));
      }
    });
  }

  // Big Full-Height Wave Burn Reveal sweeping left -> right, with its leading crest aligned to the active row (top -> middle -> bottom)!
  let currentMelonIdx = 0;
  let currentBurnIdx = 0;
  let isBurnTransitioning = false;
  let pendingMelonIdx = null;
  let pfxAnimId = null;

  function waveXAtY(y, baseX, leadY, tilt, wavePhase, amp, h) {
    const ny = y / h;
    // Tighter, punchier wave bulge centered at leadY + per-project directional tilt
    const dist = ny - leadY;
    const bulge = Math.exp(-(dist * dist) / 0.08) * (amp * 1.45);
    const angledOffset = (ny - 0.5) * tilt;
    const ripple =
      Math.sin(ny * Math.PI * 3.0 + wavePhase) * (amp * 0.45) +
      Math.cos(ny * Math.PI * 6.2 - wavePhase * 1.3) * (amp * 0.22);
    return baseX + bulge + angledOffset + ripple;
  }

  function runOrganicBurnTransition(prevEl, nextEl, rowIdx) {
    const canvas = document.getElementById("pfxCanvas");
    if (!nextEl) return;
    if (pfxAnimId) cancelAnimationFrame(pfxAnimId);

    // Leading crest height & distinct angle per project: 01 = top, 02 = upper-mid, 03 = lower-mid, 04 = bottom
    const leadStops = [0.12, 0.38, 0.64, 0.88];
    const tiltStops = [75, 25, -25, -75];
    const idxClamped = Math.min(3, Math.max(0, rowIdx));
    const leadY = leadStops[idxClamped];
    const tilt = tiltStops[idxClamped];

    const w = canvas ? canvas.width : 400;
    const h = canvas ? canvas.height : 500;
    const ctx = canvas ? canvas.getContext("2d") : null;
    if (canvas) {
      canvas.style.visibility = "visible";
      canvas.style.opacity = "1";
    }

    const seedPhase = rowIdx * 2.1 + performance.now() * 0.002;
    const start = performance.now();
    const dur = 680;
    const SAMPLES = 48;

    function tickBurn(now) {
      const rawT = Math.min(1, (now - start) / dur);
      const easeT = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
      const amp = Math.sin(rawT * Math.PI) * 32 + 8;
      const baseX = -115 + easeT * (w + 230);
      const wavePhase = seedPhase + rawT * 3.8;

      // 1. Full-height wave polygon clipping from left edge (0%) to the angled wave frontier
      const pts = ["0% 0%", "0% 100%"];
      for (let i = SAMPLES; i >= 0; i--) {
        const y = (i / SAMPLES) * h;
        const x = waveXAtY(y, baseX, leadY, tilt, wavePhase, amp, h);
        const px = Math.max(-12, Math.min(112, (x / w) * 100));
        const py = (y / h) * 100;
        pts.push(`${px.toFixed(2)}% ${py.toFixed(2)}%`);
      }
      nextEl.style.clipPath = `polygon(${pts.join(",")})`;

      // 2. Render the Stippled / Pixelated Bright-Red (#ff0800) Burn Rim along the angled wave!
      if (ctx) {
        ctx.clearRect(0, 0, w, h);

        ctx.save();
        ctx.beginPath();
        for (let i = 0; i <= SAMPLES; i++) {
          const y = (i / SAMPLES) * h;
          const x = waveXAtY(y, baseX, leadY, tilt, wavePhase, amp, h);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.lineWidth = 7;
        ctx.strokeStyle = "#ff1100";
        ctx.shadowColor = "#ff2a00";
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.restore();

        const PIX = 3;
        const STEPS = 150;
        for (let s = 0; s <= STEPS; s++) {
          const y = (s / STEPS) * h;
          const edgeX = waveXAtY(y, baseX, leadY, tilt, wavePhase, amp, h);

          for (let b = 0; b < 5; b++) {
            const h1 = Math.sin(s * 12.9898 + b * 78.233 + Math.floor(rawT * 24) * 3.1) * 43758.5453;
            const frac = h1 - Math.floor(h1);
            const offset = (frac - 0.42) * 30;
            const px = Math.round((edgeX + offset) / PIX) * PIX;
            const py = Math.round(y / PIX) * PIX;
            if (px < -PIX || px > w + PIX) continue;

            ctx.fillStyle = b === 0 ? "#ff4d2a" : "#ff0800";
            ctx.globalAlpha = (1 - Math.abs(offset) / 19) * 0.95;
            ctx.fillRect(px, py, PIX, PIX);
          }
        }
        ctx.globalAlpha = 1;
      }

      if (rawT < 1) {
        pfxAnimId = requestAnimationFrame(tickBurn);
      } else {
        nextEl.style.clipPath = "none";
        if (prevEl && prevEl !== nextEl) {
          prevEl.classList.remove("is-prev");
        }
        if (ctx && canvas) {
          ctx.clearRect(0, 0, w, h);
          canvas.style.visibility = "hidden";
        }
        pfxAnimId = null;
        isBurnTransitioning = false;
        currentBurnIdx = rowIdx;
        if (pendingMelonIdx !== null && pendingMelonIdx !== currentBurnIdx) {
          const nextQueued = pendingMelonIdx;
          pendingMelonIdx = null;
          startBurnToProject(nextQueued);
        } else {
          pendingMelonIdx = null;
        }
      }
    }

    pfxAnimId = requestAnimationFrame(tickBurn);
  }

  function startBurnToProject(targetIdx) {
    const layers = Array.from(document.querySelectorAll("#melonPeekFrame .pfx__l"));
    if (!layers.length) return;
    const canvas = document.getElementById("pfxCanvas");
    if (canvas) canvas.style.visibility = "hidden";

    const prevIdx = currentBurnIdx;
    currentBurnIdx = targetIdx;
    isBurnTransitioning = false;
    pendingMelonIdx = null;

    const fanSlots = [
      { x: -32, y: 12, z: -55, rotY: 8, rotZ: -7.5, scale: 0.9, op: 0.88 },
      { x: 32, y: 18, z: -95, rotY: -8, rotZ: 7.5, scale: 0.86, op: 0.78 },
      { x: -6, y: 26, z: -135, rotY: 3, rotZ: -2.5, scale: 0.82, op: 0.68 },
    ];

    // Initial mount: show ONLY the active project
    if (targetIdx === prevIdx) {
      layers.forEach((lEl, i) => {
        lEl.style.clipPath = "none";
        gsap.killTweensOf(lEl);
        if (i === targetIdx) {
          lEl.classList.add("is-on");
          gsap.set(lEl, { zIndex: 20, x: 0, y: 0, z: 0, rotationY: 0, rotationZ: 0, scale: 1, opacity: 1 });
        } else {
          lEl.classList.remove("is-on");
          gsap.set(lEl, { zIndex: 1, x: 0, y: 0, z: 0, rotationY: 0, rotationZ: 0, scale: 0.92, opacity: 0 });
        }
      });
      return;
    }

    playPaperCrunch(0.34);

    // Seamless cross-dissolve + gentle depth glide
    layers.forEach((lEl, i) => {
      lEl.style.clipPath = "none";
      lEl.classList.remove("is-prev");
      gsap.killTweensOf(lEl);

      if (i === targetIdx) {
        lEl.classList.add("is-on");
        gsap.set(lEl, { x: 0, y: 18, z: 0, rotationY: 0, rotationZ: 0, scale: 0.97, opacity: 0, zIndex: 20 });
        gsap.to(lEl, {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.42,
          ease: "power3.out",
        });
      } else if (i === prevIdx) {
        lEl.classList.remove("is-on");
        gsap.set(lEl, { zIndex: 14 });
        gsap.to(lEl, {
          y: -10,
          scale: 0.985,
          opacity: 0,
          duration: 0.28,
          ease: "power2.out",
        });
      } else {
        lEl.classList.remove("is-on");
        gsap.set(lEl, { zIndex: 1, opacity: 0 });
      }
    });
  }

  function syncSharedBarImmediate(idx) {
    const bar = document.getElementById("hbSharedBar");
    const rows = document.querySelectorAll("#melonProjectRows .hb1-row:not(.hb1-row--end)");
    const targetRow = rows[idx];
    if (!bar || !targetRow) return;
    gsap.set(bar, { top: targetRow.offsetTop, height: targetRow.offsetHeight });
  }

  function setActiveMelonProject(idx) {
    if (idx === currentMelonIdx) return;
    const prevIdx = currentMelonIdx;
    currentMelonIdx = idx;

    const listEl = document.getElementById("melonProjectRows");
    const bar = document.getElementById("hbSharedBar");
    const rows = listEl ? listEl.querySelectorAll(".hb1-row:not(.hb1-row--end)") : [];
    const prevRow = rows[prevIdx];
    const nextRow = rows[idx];

    document.querySelectorAll("#melonProjectRows .hb1-a").forEach((aEl, i) => {
      aEl.classList.toggle("is-hot", i === idx);
    });

    // Connected elastic red bar: stretches to the destination row first, then the trailing edge catches up!
    if (bar && prevRow && nextRow) {
      gsap.killTweensOf(bar);
      const pTop = prevRow.offsetTop;
      const pBot = pTop + prevRow.offsetHeight;
      const nTop = nextRow.offsetTop;
      const nBot = nTop + nextRow.offsetHeight;

      const minTop = Math.min(pTop, nTop);
      const maxBot = Math.max(pBot, nBot);

      const tl = gsap.timeline();
      tl.to(bar, {
        top: minTop,
        height: maxBot - minTop,
        duration: 0.22,
        ease: "power2.out"
      });
      tl.to(
        bar,
        {
          top: nTop,
          height: nBot - nTop,
          duration: 0.28,
          ease: "expo.out"
        },
        0.13
      );
    } else if (bar && nextRow) {
      gsap.set(bar, { top: nextRow.offsetTop, height: nextRow.offsetHeight });
    }

    if (isBurnTransitioning) {
      pendingMelonIdx = idx;
    } else if (idx !== currentBurnIdx) {
      startBurnToProject(idx);
    }
  }

  function initAboutMediaParallax() {
    const sec = document.getElementById("aboutMediaParallax");
    if (!sec || !pageScrollWrap) return;

    const track = document.getElementById("ampCarouselTrack");
    const slides = track ? Array.from(track.querySelectorAll(".amp-slide")) : [];
    const dots = Array.from(sec.querySelectorAll(".amp-dot"));
    const labelEl = document.getElementById("ampSlideLabel");
    const prevBtn = document.getElementById("ampPrevBtn");
    const nextBtn = document.getElementById("ampNextBtn");
    const vid = document.getElementById("ampAugmentVideo");
    const total = slides.length;
    let cur = 0;

    function applySlide(idx) {
      if (!track || !total) return;
      cur = Math.max(0, Math.min(total - 1, idx));
      if (cur !== 0 && vid && !vid.paused) vid.pause();
      track.style.transform = `translate3d(${-cur * 100}%, 0, 0)`;
      if (labelEl) labelEl.textContent = slides[cur].getAttribute("data-label") || "";
      slides.forEach((s, i) => s.classList.toggle("is-pop", i === cur));
      dots.forEach((d, i) => d.classList.toggle("is-on", i === cur));
    }

    function scrollToSlide(idx) {
      const clamped = Math.max(0, Math.min(total - 1, idx));
      const secTop = sec.offsetTop;
      const scrollSpan = Math.max(1, sec.offsetHeight - window.innerHeight);
      const targetY = secTop + (clamped / (total - 1)) * scrollSpan;
      playSingleClick();
      pageScrollWrap.scrollTo({ top: targetY, behavior: "smooth" });
    }

    prevBtn?.addEventListener("click", () => scrollToSlide(cur - 1));
    nextBtn?.addEventListener("click", () => scrollToSlide(cur + 1));
    dots.forEach((d) => d.addEventListener("click", () => scrollToSlide(Number(d.getAttribute("data-sidx") || "0"))));

    const onScroll = () => {
      if (!document.body.contains(sec)) {
        pageScrollWrap.removeEventListener("scroll", onScroll);
        return;
      }
      const rect = sec.getBoundingClientRect();
      const inner = sec.querySelector(".amp-inner");
      if (inner && rect.top < (window.innerHeight || 900) * 0.78) {
        inner.classList.add("is-entered");
      }
      const secTop = sec.offsetTop;
      const scrollSpan = Math.max(1, sec.offsetHeight - window.innerHeight);
      const raw = (pageScrollWrap.scrollTop - secTop) / scrollSpan;
      const clamped = Math.max(0, Math.min(1, raw));
      const idx = Math.round(clamped * (total - 1));
      if (idx !== cur) {
        applySlide(idx);
      }
    };

    pageScrollWrap.addEventListener("scroll", onScroll, { passive: true });
    applySlide(0);
  }

  let ccCleanup = null;

  function initAboutConnectedCarousel() {
    if (ccCleanup) {
      ccCleanup();
      ccCleanup = null;
    }
    const stage = document.getElementById("ccStage");
    const tabsEl = document.getElementById("ccTabs");
    if (!stage || !tabsEl) return;

    const items = [
      {
        title: "Augment",
        desc: "All-in-one music companion with audio-to-sheet conversion, tuning, metronome, and practice tools for musicians.",
        stack: "Dart · Flutter",
        linkLabel: "Visit augment-landing.vercel.app ↗",
        href: "https://augment-landing.vercel.app/",
        image: "./assets/augment-landing-reel.jpg?v=20261203g",
      },
      {
        title: "Evolve",
        desc: "Career & interest exploration app helping students compare fields side-by-side with salary and market insights.",
        stack: "Dart · Flutter",
        linkLabel: "View on GitHub ↗",
        href: "https://github.com/kaazumiip/Evolve",
        image: "./assets/evolve-reel.jpg?v=20261203a",
      },
      {
        title: "Prism POS",
        desc: "Dark-mode point-of-sale and inventory management system paired with a companion Flutter mobile barcode scanner.",
        stack: "JavaScript · Flutter",
        linkLabel: "View on GitHub ↗",
        href: "https://github.com/kaazumiip/Prism_Pos",
        image: "./assets/prism-pos-reel.png?v=20261202h",
      },
      {
        title: "Sreytha Curtain",
        desc: "Live custom curtain & home textile e-commerce storefront featuring fabric collections and Telegram measurement booking.",
        stack: "Full-Stack Web",
        linkLabel: "Visit www.sreythacurtain.store ↗",
        href: "https://www.sreythacurtain.store",
        image: "./assets/sitha-curtain-ui.jpg?v=20261128at",
      },
    ];

    const total = items.length;
    const OFFSETS = [-2, -1, 0, 1, 2];
    const INTERVAL = 6000;
    let activeIdx = 0;
    let elapsed = 0;
    let lastTs = null;
    let rafId = 0;

    function getGeom(offset) {
      const vw = window.innerWidth;
      if (vw < 768) {
        const aw = Math.min(340, vw - 48);
        if (offset === 0) return { x: -aw / 2, y: -230, w: aw, h: 460, op: 1, z: 20 };
        if (offset === -1) return { x: -aw / 2 - 74, y: -185, w: 58, h: 370, op: 1, z: 30 };
        if (offset === 1) return { x: aw / 2 + 16, y: -185, w: 58, h: 370, op: 1, z: 30 };
        return { x: offset < 0 ? -aw - 120 : aw + 120, y: -150, w: 58, h: 300, op: 0, z: 0 };
      }
      if (vw < 1120) {
        if (offset === 0) return { x: -280, y: -220, w: 560, h: 440, op: 1, z: 20 };
        if (offset === -1) return { x: -398, y: -170, w: 100, h: 340, op: 1, z: 30 };
        if (offset === 1) return { x: 298, y: -170, w: 100, h: 340, op: 1, z: 30 };
        return { x: offset < 0 ? -520 : 446, y: -110, w: 74, h: 220, op: 0, z: 0 };
      }
      if (offset === 0) return { x: -381, y: -245, w: 762, h: 490, op: 1, z: 20 };
      if (offset === -1) return { x: -506, y: -172, w: 105, h: 344, op: 1, z: 30 };
      if (offset === 1) return { x: 401, y: -172, w: 105, h: 344, op: 1, z: 30 };
      if (offset === -2) return { x: -596, y: -102.5, w: 74, h: 205, op: 1, z: 30 };
      return { x: 522, y: -102.5, w: 74, h: 205, op: 1, z: 30 };
    }

    function render() {
      stage.innerHTML = OFFSETS.map((offset) => {
        const idx = ((activeIdx + offset) % total + total) % total;
        const item = items[idx];
        const g = getGeom(offset);
        const isActive = offset === 0;
        const bridgeLeft = offset === -1
          ? `<div class="cc-bridge cc-bridge-r" aria-hidden="true"><svg viewBox="0 0 20 37.3338" preserveAspectRatio="none"><path d="M0 0C0 0 1.2422 13.5759 10 13.5759C18.7578 13.5759 20 0 20 0V37.3338C20 37.3338 18.7578 23.7578 10 23.7578C1.2422 23.7578 0 37.3338 0 37.3338V0Z"/></svg></div>`
          : offset === -2
          ? `<div class="cc-bridge cc-bridge-r cc-bridge-sm" aria-hidden="true"><svg viewBox="0 0 16 28" preserveAspectRatio="none"><path d="M0 0C0 0 0.993759 10.1818 8 10.1818C15.0062 10.1818 16 0 16 0V28C16 28 15.0062 17.8182 8 17.8182C0.993759 17.8182 0 28 0 28V0Z"/></svg></div>`
          : "";
        const bridgeRight = offset === 1
          ? `<div class="cc-bridge cc-bridge-l" aria-hidden="true"><svg viewBox="0 0 20 37.3338" preserveAspectRatio="none"><path d="M0 0C0 0 1.2422 13.5759 10 13.5759C18.7578 13.5759 20 0 20 0V37.3338C20 37.3338 18.7578 23.7578 10 23.7578C1.2422 23.7578 0 37.3338 0 37.3338V0Z"/></svg></div>`
          : offset === 2
          ? `<div class="cc-bridge cc-bridge-l cc-bridge-sm" aria-hidden="true"><svg viewBox="0 0 16 28" preserveAspectRatio="none"><path d="M0 0C0 0 0.993759 10.1818 8 10.1818C15.0062 10.1818 16 0 16 0V28C16 28 15.0062 17.8182 8 17.8182C0.993759 17.8182 0 28 0 28V0Z"/></svg></div>`
          : "";

        return `
          <div class="cc-card ${isActive ? "is-active" : "is-side"}" data-offset="${offset}" style="transform:translate3d(${g.x}px,${g.y}px,0);width:${g.w}px;height:${g.h}px;opacity:${g.op};z-index:${g.z};">
            ${bridgeLeft}${bridgeRight}
            <div class="cc-card-inner">
              ${isActive ? `
                <div class="cc-active-body">
                  <div class="cc-copy">
                    <span class="cc-num">0${idx + 1} / 0${total}</span>
                    <h3 class="cc-title">${item.title}</h3>
                    <p class="cc-desc">${item.desc}</p>
                    <div class="cc-pill-stack">
                      <span class="cc-pill-top">${item.stack}</span>
                      <a class="cc-pill-link" href="${item.href}" target="_blank" rel="noopener noreferrer">${item.linkLabel}</a>
                    </div>
                  </div>
                  <a class="cc-media" href="${item.href}" target="_blank" rel="noopener noreferrer">
                    <img src="${item.image}" alt="${item.title}" />
                  </a>
                </div>
              ` : `
                <div class="cc-side-thumb">
                  <img src="${item.image}" alt="${item.title}" />
                </div>
              `}
            </div>
          </div>
        `;
      }).join("");

      stage.querySelectorAll(".cc-card.is-side").forEach((el) => {
        el.addEventListener("click", () => {
          const off = Number(el.getAttribute("data-offset") || "0");
          if (off !== 0) goTo(activeIdx + off);
        });
      });

      tabsEl.innerHTML = items.map((_, i) => `
        <button type="button" class="cc-tab ${i === activeIdx ? "is-on" : ""}" data-idx="${i}" aria-label="Project ${i + 1}">
          ${i === activeIdx ? `<span class="cc-tab-bar" id="ccTabBar"></span>` : ""}
        </button>
      `).join("");

      tabsEl.querySelectorAll(".cc-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          goTo(Number(btn.getAttribute("data-idx") || "0"));
        });
      });
    }

    function goTo(nextIdx) {
      activeIdx = ((nextIdx % total) + total) % total;
      elapsed = 0;
      lastTs = null;
      render();
    }

    function tick(ts) {
      if (!document.body.contains(stage)) return;
      if (lastTs === null) lastTs = ts;
      elapsed += ts - lastTs;
      lastTs = ts;
      if (elapsed >= INTERVAL) {
        goTo(activeIdx + 1);
      } else {
        const bar = document.getElementById("ccTabBar");
        if (bar) bar.style.transform = `scaleX(${Math.min(1, elapsed / INTERVAL)})`;
      }
      rafId = requestAnimationFrame(tick);
    }

    const onResize = () => render();
    window.addEventListener("resize", onResize);
    render();
    rafId = requestAnimationFrame(tick);

    ccCleanup = () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    };
  }

  let arcGalleryCleanup = null;

  function initAboutArcGallery() {
    if (arcGalleryCleanup) {
      arcGalleryCleanup();
      arcGalleryCleanup = null;
    }
    const pane = document.getElementById("arcGalleryPane");
    const el = document.getElementById("arcGalleryCanvas");
    const dot = document.getElementById("arcCursorDot");
    if (!pane || !el) return;

    const gl = el.getContext("webgl2", { premultipliedAlpha: true, antialias: true });
    if (!gl) return;

    const items = [
      { image: "./assets/augment-landing-reel.jpg?v=20261203g", title: "Augment", caption: "All-in-one music companion with audio-to-sheet generation, tuner & metronome.", href: "https://augment-landing.vercel.app/" },
      { image: "./assets/evolve-reel.jpg?v=20261203a", title: "Evolve", caption: "Career & interest exploration app helping students compare paths side-by-side.", href: "https://github.com/kaazumiip/Evolve" },
      { image: "./assets/prism-pos-reel.png?v=20261202h", title: "Prism POS", caption: "Dark-mode point-of-sale & inventory system with companion Flutter scanner.", href: "https://github.com/kaazumiip/Prism_Pos" },
      { image: "./assets/sitha-curtain-ui.jpg?v=20261128at", title: "Sreytha Curtain", caption: "Custom curtain & home textile e-commerce storefront with Telegram booking.", href: "https://www.sreythacurtain.store" },
    ];

    const n = items.length;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

    const VERT = `#version 300 es
in vec2 aPos;
uniform vec2 uView;
uniform vec2 uCenter;
uniform vec2 uSize;
uniform float uBend;
uniform float uDist;
uniform float uReveal;
out vec2 vUv;
out float vBack;
void main() {
  vec2 p = uCenter + aPos * uSize + vec2(0.0, (1.0 - uReveal) * uSize.y * 0.22);
  float nx = p.x / (uView.x * 0.5);
  float g = exp(-pow(nx / 0.5, 2.0));
  float z = uBend * uDist * (0.2 * g - 0.1);
  float s = uDist / (uDist - z);
  gl_Position = vec4(p.x * s / (uView.x * 0.5), -p.y * s / (uView.y * 0.5), 0.0, 1.0);
  vUv = aPos + 0.5;
  vBack = clamp(-z / (uDist * 0.2), 0.0, 1.0);
}`;

    const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uText;
uniform sampler2D uPhoto;
uniform vec2 uSize;
uniform vec4 uImg;
uniform float uRadius;
uniform float uPhotoAspect;
uniform float uPar;
uniform float uSplit;
uniform float uReveal;
in vec2 vUv;
in float vBack;
out vec4 o;
vec2 photoUv(vec2 local) {
  float rect = uImg.z / uImg.w;
  vec2 scale = rect > uPhotoAspect ? vec2(rect / uPhotoAspect, 1.0) : vec2(1.0, uPhotoAspect / rect);
  return (local - 0.5) * scale + 0.5 + vec2(uPar * 0.025, 0.0);
}
void main() {
  float edge = 1.0 - uReveal * 1.12;
  float shown = smoothstep(edge - 0.06, edge + 0.06, vUv.y);
  if (shown <= 0.0) discard;
  vec2 split = vec2(uSplit, 0.0);
  vec4 tc = texture(uText, vUv);
  vec4 text = vec4(texture(uText, vUv + split).r, tc.g, texture(uText, vUv - split).b, tc.a);
  text.a = max(text.a, max(text.r, text.b));
  vec2 px = vUv * uSize;
  vec2 hs = uImg.zw * 0.5;
  vec2 q = abs(px - (uImg.xy + hs)) - hs + uRadius;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
  float inside = 1.0 - smoothstep(-0.75, 0.75, d);
  vec2 local = (px - uImg.xy) / uImg.zw;
  vec2 puv = photoUv(local);
  float inImg = step(0.0, puv.x) * step(puv.x, 1.0) * step(0.0, puv.y) * step(puv.y, 1.0);
  vec3 sampled = vec3(texture(uPhoto, puv + split * 1.4).r, texture(uPhoto, puv).g, texture(uPhoto, puv - split * 1.4).b);
  vec3 photo = mix(vec3(0.086, 0.078, 0.075), sampled, inImg);
  vec4 col = vec4(photo, 1.0) * inside + text * (1.0 - inside);
  col.rgb *= 1.0 - vBack * 0.3;
  o = col * shown;
}`;

    const shader = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const vs = shader(gl.VERTEX_SHADER, VERT);
    const fs = shader(gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);

    const SX = 48, SY = 6;
    const verts = [];
    for (let j = 0; j <= SY; j++) for (let i = 0; i <= SX; i++) verts.push(i / SX - 0.5, j / SY - 0.5);
    const idx = [];
    for (let j = 0; j < SY; j++) for (let i = 0; i < SX; i++) {
      const a = j * (SX + 1) + i;
      idx.push(a, a + 1, a + SX + 1, a + 1, a + SX + 2, a + SX + 1);
    }

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);

    const u = (name) => gl.getUniformLocation(prog, name);
    const U = { view: u("uView"), center: u("uCenter"), size: u("uSize"), bend: u("uBend"), dist: u("uDist"), split: u("uSplit"), reveal: u("uReveal"), text: u("uText"), photo: u("uPhoto"), img: u("uImg"), radius: u("uRadius"), aspect: u("uPhotoAspect"), par: u("uPar") };

    const pictures = items.map((it) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.decoding = "async";
      img.src = it.image;
      return img;
    });
    const textures = items.map(() => gl.createTexture());
    const photos = items.map(() => gl.createTexture());
    let disposed = false;

    const upload = (i) => {
      const img = pictures[i];
      if (disposed || !img.complete || !img.naturalWidth) return;
      gl.bindTexture(gl.TEXTURE_2D, photos[i]);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };

    const titleFont = '"Playfair Display", Georgia, serif';
    const bodyFont = getComputedStyle(document.body).fontFamily || "Inter, sans-serif";
    let W = 0, H = 0, dpr = 1, size = { w: 0, h: 0, img: 0, top: 0, name: 0, cap: 0, wrap: 0 }, gap = 0;

    const paint = (i) => {
      if (disposed) return;
      const it = items[i];
      const cw = Math.round(size.w * dpr), ch = Math.round(size.h * dpr);
      if (!cw || !ch) return;
      const c = document.createElement("canvas");
      c.width = cw; c.height = ch;
      const g = c.getContext("2d");
      const name = size.name * dpr;
      g.font = `700 ${name}px ${titleFont}`;
      g.fillStyle = "#161413";
      g.textBaseline = "top";
      g.fillText(it.title, 0, 0);
      const top = size.top * dpr, ih = size.img * dpr;
      if (it.caption) {
        const fsz = size.cap * dpr;
        g.font = `400 ${fsz}px ${bodyFont}`;
        g.fillStyle = "rgba(22,20,19,0.74)";
        let line = "", y = top + ih + fsz * 1.1;
        for (const word of it.caption.split(" ")) {
          const test = line ? `${line} ${word}` : word;
          if (g.measureText(test).width > size.wrap * dpr && line) {
            g.fillText(line, 0, y);
            line = word;
            y += fsz * 1.35;
          } else line = test;
        }
        if (line) g.fillText(line, 0, y);
      }
      gl.bindTexture(gl.TEXTURE_2D, textures[i]);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };
    const paintAll = () => items.forEach((_, i) => paint(i));

    const layout = () => {
      W = pane.clientWidth || window.innerWidth;
      H = pane.clientHeight || window.innerHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      el.width = Math.round(W * dpr);
      el.height = Math.round(H * dpr);
      const ratio = 1.55;
      const phone = W < 640;
      const upright = !phone && W < 1024 && H > W;
      const w = phone ? Math.min(W * 0.86, 420) : upright ? Math.min(W * 0.72, 620) : Math.min(W * 0.48, 760, (H * 0.78) / (0.044 * 1.6 + 1 / ratio + 0.03 * 4.5));
      const name = Math.max(w * 0.044, 18);
      const cap = Math.max(w * 0.028, 14);
      const wrap = phone ? w * 0.94 : w * 0.82;
      const top = name * 1.55;
      const img = w / ratio;
      size = { w, h: top + img + cap * (1.1 + 1.35 * 3), img, top, name, cap, wrap };
      gap = phone ? 18 : upright ? 24 : 32;
      paintAll();
    };

    let raf = 0, then = performance.now(), started = false, running = false, visible = true;
    const pos = { x: 0, v: 0 }, bend = { x: 0, v: 0 };
    const drag = { off: 0, vel: 0, down: false, x: 0, t: 0, v: 0, moved: 0, id: -1 };
    let born = performance.now();
    const ptr = { x: 0, y: 0, tx: 0, ty: 0, on: 0, inside: false };
    let hovered = -1;
    const hits = [];

    const frame = (now) => {
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      const stepPx = size.w + gap;
      if (!drag.down) {
        drag.off = clamp(drag.off + drag.vel * dt, 0, n - 1);
        drag.vel *= Math.exp(-dt * 2.4);
      }
      const goal = clamp(drag.off, 0, n - 1);
      if (!started) { pos.x = goal; started = true; }
      const sub = Math.ceil(dt / 0.008);
      for (let q = 0; q < sub; q++) {
        const h = dt / sub;
        pos.v += (34 * (goal - pos.x) - 2 * Math.sqrt(34) * 0.95 * pos.v) * h;
        pos.x += pos.v * h;
        const target = reduced ? 0 : Math.min(1.4, Math.abs(pos.v) * 0.55);
        bend.v += (28 * (target - bend.x) - 2 * Math.sqrt(28) * 0.8 * bend.v) * h;
        bend.x += bend.v * h;
      }
      const spl = reduced ? 0 : clamp(pos.v * 0.0022, -0.008, 0.008);

      gl.viewport(0, 0, el.width, el.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      gl.uniform2f(U.view, W, H);
      gl.uniform2f(U.size, size.w, size.h);
      gl.uniform1f(U.bend, bend.x);
      gl.uniform1f(U.dist, Math.max(900, W * 1.1));
      gl.uniform1f(U.split, spl);
      gl.uniform1i(U.text, 0);
      gl.uniform1i(U.photo, 1);
      gl.uniform4f(U.img, 0, size.top, size.w, size.img);
      gl.uniform1f(U.radius, 10);

      const cy = H * 0.075;
      hovered = -1;
      hits.length = 0;
      let cursorMoving = false;
      const since = reduced ? 99 : (performance.now() - born) / 1000;
      for (let i = 0; i < n; i++) {
        const x = (i - pos.x) * stepPx;
        if (Math.abs(x) > W / 2 + size.w) continue;
        const t = clamp((since - 0.15 - ((x + W / 2) / W) * 0.45) / 1.1);
        const rv = 1 - (1 - t) ** 3;
        if (rv <= 0) continue;
        gl.uniform1f(U.reveal, rv);
        gl.uniform1f(U.par, reduced ? 0 : clamp(x / (W * 0.5), -1.4, 1.4));
        gl.uniform1f(U.aspect, pictures[i].naturalWidth ? pictures[i].naturalWidth / pictures[i].naturalHeight : 1.55);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, photos[i]);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, textures[i]);
        gl.uniform2f(U.center, x, cy);
        hits.push({ x, i });
        gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
        const top = cy - size.h / 2 + size.top;
        if (ptr.inside && !drag.down && Math.abs(ptr.tx - x) < size.w / 2 && ptr.ty > top && ptr.ty < top + size.img) hovered = i;
      }

      if (dot) {
        const k = 1 - Math.exp(-dt * 10);
        ptr.x += (ptr.tx - ptr.x) * k;
        ptr.y += (ptr.ty - ptr.y) * k;
        const onGoal = hovered >= 0 && !reduced ? 1 : 0;
        if (Math.abs(ptr.tx - ptr.x) + Math.abs(ptr.ty - ptr.y) > 0.3 || Math.abs(onGoal - ptr.on) > 1e-3) cursorMoving = true;
        ptr.on += (onGoal - ptr.on) * (1 - Math.exp(-dt * 9));
        dot.style.transform = `translate3d(${(W / 2 + ptr.x).toFixed(1)}px, ${(H / 2 + ptr.y).toFixed(1)}px, 0) translate(-50%, -50%) scale(${ptr.on.toFixed(3)})`;
      }
      el.style.cursor = hovered >= 0 && items[hovered].href ? "pointer" : "";

      const moving = (Number.isFinite(since) && since < 2) || Math.abs(goal - pos.x) > 1e-4 || Math.abs(pos.v) > 1e-3 || bend.x > 1e-3 || Math.abs(bend.v) > 1e-3 || drag.down || Math.abs(drag.vel) > 1e-3 || cursorMoving;
      if (visible && moving) raf = requestAnimationFrame(frame);
      else running = false;
    };

    const wake = () => {
      if (running || !visible) return;
      running = true;
      then = performance.now();
      raf = requestAnimationFrame(frame);
    };

    layout();
    const loaders = pictures.map((img, i) => {
      const fn = () => { upload(i); wake(); };
      img.addEventListener("load", fn);
      return fn;
    });
    Promise.all([document.fonts.ready, ...pictures.map((img) => img.decode().catch(() => undefined))]).then(() => {
      if (disposed) return;
      paintAll();
      items.forEach((_, i) => upload(i));
      born = performance.now();
      wake();
    });

    const onMove = (e) => {
      if (e.pointerType === "touch") return;
      const b = pane.getBoundingClientRect();
      ptr.tx = e.clientX - b.left - b.width / 2;
      ptr.ty = e.clientY - b.top - b.height / 2;
      if (!ptr.inside) { ptr.x = ptr.tx; ptr.y = ptr.ty; }
      ptr.inside = true;
      wake();
    };
    const onLeave = () => { ptr.inside = false; wake(); };
    const onDown = (e) => {
      if (reduced || e.button !== 0) return;
      drag.down = true; drag.id = e.pointerId; drag.x = e.clientX; drag.t = performance.now(); drag.v = 0; drag.vel = 0; drag.moved = 0;
      wake();
    };
    const onDrag = (e) => {
      if (!drag.down || e.pointerId !== drag.id) return;
      const now = performance.now(), dx = e.clientX - drag.x;
      drag.moved += Math.abs(dx);
      if (drag.moved > 6 && !pane.hasPointerCapture(e.pointerId)) pane.setPointerCapture(e.pointerId);
      const step = Math.max(1, size.w + gap);
      drag.off = clamp(drag.off - dx / step, 0, n - 1);
      const v = -dx / step / Math.max(0.008, (now - drag.t) / 1000);
      drag.v += (v - drag.v) * 0.35;
      drag.x = e.clientX; drag.t = now;
    };
    const onUp = (e) => {
      if (!drag.down || e.pointerId !== drag.id) return;
      drag.down = false; drag.vel = clamp(drag.v, -6, 6);
      wake();
    };
    const onClick = (e) => {
      if (drag.moved > 6) return;
      let at = hovered;
      if (at < 0) {
        const b = pane.getBoundingClientRect();
        const tx = e.clientX - b.left - b.width / 2;
        const ty = e.clientY - b.top - b.height / 2;
        const top = H * 0.075 - size.h / 2 + size.top;
        const hit = hits.find((h) => Math.abs(tx - h.x) < size.w / 2 && ty > top && ty < top + size.img);
        if (hit) at = hit.i;
      }
      const href = at >= 0 ? items[at].href : undefined;
      if (href) window.open(href, "_blank", "noopener,noreferrer");
    };
    const onWheel = (e) => {
      if (reduced) return;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? H : 1;
      const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * unit;
      if (d < 0 && drag.off <= 0.01) return; // allow scrolling back up to Tech Stack Pinboard
      if (d > 0 && drag.off >= n - 1 - 0.01) return;
      e.preventDefault();
      e.stopPropagation();
      drag.vel = 0;
      drag.off = clamp(drag.off + (d / Math.max(1, size.w + gap)) * 0.9, 0, n - 1);
      wake();
    };

    pane.addEventListener("wheel", onWheel, { passive: false });
    pane.addEventListener("pointermove", onMove);
    pane.addEventListener("pointerleave", onLeave);
    pane.addEventListener("pointerdown", onDown);
    pane.addEventListener("pointermove", onDrag);
    pane.addEventListener("pointerup", onUp);
    pane.addEventListener("pointercancel", onUp);
    el.addEventListener("click", onClick);

    arcGalleryCleanup = () => {
      disposed = true;
      pictures.forEach((img, i) => img.removeEventListener("load", loaders[i]));
      cancelAnimationFrame(raf);
      pane.removeEventListener("wheel", onWheel);
      pane.removeEventListener("pointermove", onMove);
      pane.removeEventListener("pointerleave", onLeave);
      pane.removeEventListener("pointerdown", onDown);
      pane.removeEventListener("pointermove", onDrag);
      pane.removeEventListener("pointerup", onUp);
      pane.removeEventListener("pointercancel", onUp);
      el.removeEventListener("click", onClick);
    };
  }

  function bindMelonRowHovers() {
    document.querySelectorAll("#melonProjectRows .hb1-a").forEach((aEl) => {
      aEl.addEventListener("mouseenter", () => {
        const idx = parseInt(aEl.getAttribute("data-pidx") || "0", 10);
        setActiveMelonProject(idx);
      });
    });
  }

  function tickAboutSmooth() {
    const diff = aboutTargetProg - aboutSmoothProg;
    if (Math.abs(diff) > 0.0005) {
      aboutSmoothProg += diff * 0.14;
      renderAboutProgress(aboutSmoothProg);
      aboutRafId = requestAnimationFrame(tickAboutSmooth);
    } else {
      aboutSmoothProg = aboutTargetProg;
      renderAboutProgress(aboutSmoothProg);
      aboutRafId = null;
    }
  }

  function updateAboutChoreography(immediate = false) {
    if (!pageScrollWrap) return;
    const track = document.getElementById("aboutScrollTrack");
    if (!track) return;
    const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
    aboutTargetProg = clamp01(pageScrollWrap.scrollTop / maxScroll);
    if (immediate) {
      aboutSmoothProg = aboutTargetProg;
      renderAboutProgress(aboutSmoothProg);
      return;
    }
    if (!aboutRafId) {
      aboutRafId = requestAnimationFrame(tickAboutSmooth);
    }
  }

  if (pageScrollWrap) {
    pageScrollWrap.addEventListener(
      "scroll",
      () => {
        const sy = pageScrollWrap.scrollTop;
        if (pageHeroImg) {
          const pScale = 1 + Math.min(0.18, sy * 0.00025);
          pageHeroImg.style.transform = `translate3d(0, ${(sy * 0.38).toFixed(1)}px, 0) scale(${pScale.toFixed(3)})`;
        }
        if (pageHeroCenter) {
          pageHeroCenter.style.opacity = String(Math.max(0, 1 - sy / 380));
          pageHeroCenter.style.transform = `translate3d(0, ${(-sy * 0.2).toFixed(1)}px, 0)`;
        }

        updateAboutChoreography(false);
        updateProjReel3D();

        if (sy > 8) topOverscrollAccum = 0;
      },
      { passive: true }
    );

    // When at the very top (scrollTop <= 2) of the full-screen image, scrolling UP zooms seamlessly back out to the film strip!
    pageScrollWrap.addEventListener(
      "wheel",
      (e) => {
        if (!isPageOpen || isZoomTransitioning) return;
        if (performance.now() - pageOpenTimestamp < 450) return;

        if (pageScrollWrap.scrollTop <= 2 && e.deltaY < 0) {
          topOverscrollAccum += Math.abs(e.deltaY);
          if (topOverscrollAccum > 45) {
            topOverscrollAccum = 0;
            zoomOutBackToReel();
          }
        } else {
          topOverscrollAccum = 0;
        }
      },
      { passive: true }
    );

    let pageTouchStartY = 0;
    pageScrollWrap.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length > 0) pageTouchStartY = e.touches[0].clientY;
      },
      { passive: true }
    );
    pageScrollWrap.addEventListener(
      "touchmove",
      (e) => {
        if (!isPageOpen || isZoomTransitioning) return;
        const dy = e.touches[0].clientY - pageTouchStartY; // positive = pulling down (scrolling up)
        if (pageScrollWrap.scrollTop <= 2 && dy > 55) {
          zoomOutBackToReel();
        }
      },
      { passive: true }
    );
  }

  // Find the active centered section frame element in the middle cycle [20..39]
  function getCenteredSectionFrameEl(secIdx) {
    const targetReelIdx = CYCLE_LEN + secIdx * FRAMES_PER_SECTION;
    return filmFramesColumn?.querySelector(`[data-reel-idx="${targetReelIdx}"]`);
  }

  function zoomIntoSectionPage(secId, clickedSecIdx) {
    if (isZoomTransitioning || isPageOpen) return;

    const curModSec = ((unboundedStep % NUM_SECTIONS) + NUM_SECTIONS) % NUM_SECTIONS;
    if (clickedSecIdx !== undefined && clickedSecIdx !== curModSec) {
      let diff = clickedSecIdx - curModSec;
      if (diff > Math.floor(NUM_SECTIONS / 2)) diff -= NUM_SECTIONS;
      if (diff < -Math.floor(NUM_SECTIONS / 2)) diff += NUM_SECTIONS;
      unboundedStep += diff;
      animReelState.rawFrame = unboundedStep * FRAMES_PER_SECTION;
      syncActiveSectionUI();
    }

    const activeModSec = ((unboundedStep % NUM_SECTIONS) + NUM_SECTIONS) % NUM_SECTIONS;
    const frameMeta = DATA.filmFrames[activeModSec] || DATA.filmFrames[0];
    activeOpenFrameEl = getCenteredSectionFrameEl(activeModSec);
    const imgEl = activeOpenFrameEl?.querySelector(".cinema-frame-img") || activeOpenFrameEl;
    const rect = imgEl
      ? imgEl.getBoundingClientRect()
      : { left: window.innerWidth * 0.2, top: window.innerHeight * 0.2, width: window.innerWidth * 0.6, height: window.innerHeight * 0.6 };

    isZoomTransitioning = true;
    topOverscrollAccum = 0;
    populateDedicatedPageContent(secId);
    if (pageScrollWrap) pageScrollWrap.scrollTop = 0;
    if (pageHeroImg) pageHeroImg.style.transform = "translate3d(0,0,0) scale(1)";
    if (pageHeroCenter) {
      pageHeroCenter.style.opacity = "1";
      pageHeroCenter.style.transform = "translate3d(0,0,0)";
    }

    document.body.classList.add("zooming-into-page", "page-open");
    playSingleClick();

    // Place the FLIP Zoom Portal at the EXACT pixel coordinates of the clicked film frame image!
    if (zoomPortal && zoomPortalImg && zoomPortalTitle) {
      zoomPortalImg.src = frameMeta.photo;
      zoomPortalTitle.textContent = frameMeta.title;
      gsap.killTweensOf(zoomPortal);
      gsap.set(zoomPortal, {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        borderRadius: 10,
        opacity: 1
      });
      zoomPortal.classList.add("active");
    }

    // Simultaneously push the 3D film strip forward while zooming the frame and dissolving cleanly into the blank page!
    gsap.killTweensOf(animReelState);
    gsap.to(animReelState, {
      zoomScale: 2.35,
      zoomStraighten: 1,
      duration: 0.68,
      ease: "expo.inOut"
    });

    const zoomInTl = gsap.timeline({
      onComplete: () => {
        zoomPortal?.classList.remove("active");
        gsap.set(zoomPortal, { clearProps: "opacity" });
        isPageOpen = true;
        isZoomTransitioning = false;
        pageOpenTimestamp = performance.now();
        history.pushState({ secId }, "", `#${secId}`);
      }
    });

    zoomInTl.to(
      zoomPortal,
      {
        left: 0,
        top: 0,
        width: window.innerWidth,
        height: window.innerHeight,
        borderRadius: 0,
        duration: 0.68,
        ease: "expo.inOut"
      },
      0
    );

    // Dissolve the zoomed image away mid-zoom so it's completely gone the instant the blank page lands!
    zoomInTl.call(
      () => {
        dedicatedPage.classList.add("active");
        dedicatedPage.setAttribute("aria-hidden", "false");
        if (secId === "about") {
          updateAboutChoreography(true);
        }
      },
      null,
      0.24
    );

    zoomInTl.to(
      zoomPortal,
      {
        opacity: 0,
        duration: 0.36,
        ease: "power2.out"
      },
      0.28
    );
  }

  function zoomOutBackToReel() {
    if (isZoomTransitioning || !isPageOpen) return;
    isZoomTransitioning = true;
    playSingleClick();

    // Temporarily reset film strip scale to 1 cleanly behind the scenes to measure exact target frame rect!
    const activeModSec = ((unboundedStep % NUM_SECTIONS) + NUM_SECTIONS) % NUM_SECTIONS;
    const frameMeta = DATA.filmFrames[activeModSec] || DATA.filmFrames[0];

    // Activate portal at 100vw x 100vh, fade it in smoothly as the blank page fades out, and shrink back into the film strip!
    if (zoomPortal && zoomPortalImg && zoomPortalTitle) {
      zoomPortalImg.src = frameMeta.photo;
      zoomPortalTitle.textContent = frameMeta.title;
      gsap.killTweensOf(zoomPortal);
      gsap.set(zoomPortal, {
        left: 0,
        top: 0,
        width: window.innerWidth,
        height: window.innerHeight,
        borderRadius: 0,
        opacity: 0
      });
      zoomPortal.classList.add("active");
    }

    dedicatedPage.classList.remove("active");
    dedicatedPage.setAttribute("aria-hidden", "true");

    // Measure where the resting centered film frame sits on screen when zoomScale=1
    const targetW = Math.min(window.innerWidth * 0.74, 760) - 12;
    const targetH = Math.min(window.innerHeight * 0.56, 470) - 44;
    const targetLeft = (window.innerWidth - targetW) / 2;
    const targetTop = (window.innerHeight - targetH) / 2;

    gsap.to(animReelState, {
      zoomScale: 1,
      zoomStraighten: 0,
      duration: 0.72,
      ease: "expo.inOut"
    });

    const zoomOutTl = gsap.timeline({
      onComplete: () => {
        zoomPortal?.classList.remove("active");
        gsap.set(zoomPortal, { clearProps: "opacity" });
        document.body.classList.remove("zooming-into-page", "page-open");
        isPageOpen = false;
        isZoomTransitioning = false;
        wheelCooldownUntil = performance.now() + 350;
        if (location.hash) {
          history.pushState({}, "", location.pathname);
        }
      }
    });

    zoomOutTl.to(
      zoomPortal,
      {
        opacity: 1,
        duration: 0.22,
        ease: "power2.out"
      },
      0
    );

    zoomOutTl.to(
      zoomPortal,
      {
        left: targetLeft,
        top: targetTop,
        width: targetW,
        height: targetH,
        borderRadius: 10,
        duration: 0.72,
        ease: "expo.inOut"
      },
      0
    );
  }

  window.addEventListener("popstate", () => {
    if (isPageOpen && !location.hash) {
      zoomOutBackToReel();
    }
  });

  // --------------------------------------------------------------------------
  // 3. WEB AUDIO: PAPER CRUNCH + SLOWER 5-CLICK PROJECTOR RATCHET
  // --------------------------------------------------------------------------
  let audioCtx = null;
  let lastCrunchTime = 0;
  const crunchedSheets = new Set();

  function unlockAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  }

  function playPaperCrunch(intensity = 1) {
    unlockAudio();
    if (!audioCtx || audioCtx.state !== "running") return;
    const now = audioCtx.currentTime;
    if (now - lastCrunchTime < 0.085) return;
    lastCrunchTime = now;

    const duration = 0.16 + Math.random() * 0.08;
    const sampleCount = Math.floor(audioCtx.sampleRate * duration);
    const buffer = audioCtx.createBuffer(1, sampleCount, audioCtx.sampleRate);
    const channel = buffer.getChannelData(0);

    for (let i = 0; i < sampleCount; i++) {
      const env = Math.pow(1 - i / sampleCount, 1.5);
      const crackle = Math.random() < 0.14 ? 1.8 : 0.45;
      channel[i] = (Math.random() * 2 - 1) * env * crackle;
    }

    const src = audioCtx.createBufferSource();
    src.buffer = buffer;

    const band = audioCtx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.setValueAtTime(1600 + Math.random() * 1400, now);
    band.Q.setValueAtTime(1.1, now);

    const highShelf = audioCtx.createBiquadFilter();
    highShelf.type = "highpass";
    highShelf.frequency.setValueAtTime(750, now);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.24 * intensity, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(band);
    band.connect(highShelf);
    highShelf.connect(gain);
    gain.connect(audioCtx.destination);
    src.start(now);
  }

  function playSingleClick() {
    unlockAudio();
    if (!audioCtx || audioCtx.state !== "running") return;
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(240, t);
    osc.frequency.exponentialRampToValueAtTime(65, t + 0.035);
    gain.gain.setValueAtTime(0.09, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.045);
  }

  // 5 paced mechanical sprocket clicks matching the slower 1.32s 4-frame skip!
  function playPacedFilmSkipClicks() {
    unlockAudio();
    if (!audioCtx || audioCtx.state !== "running") return;
    const base = audioCtx.currentTime;
    [0.05, 0.28, 0.52, 0.78, 1.08].forEach((offset, idx) => {
      const t = base + offset;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(idx === 4 ? 250 : 185, t);
      osc.frequency.exponentialRampToValueAtTime(58, t + 0.034);
      gain.gain.setValueAtTime(idx === 4 ? 0.1 : 0.06, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.038);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + 0.042);
    });
  }

  // --------------------------------------------------------------------------
  // 4. DIMMED 18-SHEET NEWSPAPER COLLAGE DOOR
  // --------------------------------------------------------------------------
  const renderer = new THREE.WebGLRenderer({
    canvas: worldCanvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance"
  });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    55,
    window.innerWidth / window.innerHeight,
    0.5,
    120
  );
  camera.position.set(0, 4.4, 18);
  camera.lookAt(0, 4.4, 0);

  scene.add(new THREE.HemisphereLight(0xd9ceba, 0x3d342b, 0.85));
  const dirLight = new THREE.DirectionalLight(0xe4d7be, 0.55);
  dirLight.position.set(12, 24, 28);
  scene.add(dirLight);

  const texLoader = new THREE.TextureLoader();
  const realSheetTextures = [
    texLoader.load("./assets/newspaper-1.jpg"),
    texLoader.load("./assets/newspaper-2.jpg"),
    texLoader.load("./assets/newspaper-3.jpg")
  ];
  realSheetTextures.forEach((t) => (t.anisotropy = 4));

  function createCurvedSheetGeo(w, h, curveAmt = 0.3) {
    const geo = new THREE.PlaneGeometry(w, h, 10, 10);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const bend =
        Math.sin((vx / w) * Math.PI) * curveAmt +
        Math.cos((vy / h) * Math.PI * 0.8) * (curveAmt * 0.45);
      pos.setZ(i, bend);
    }
    geo.computeVertexNormals();
    return geo;
  }

  const collageWallGroup = new THREE.Group();
  scene.add(collageWallGroup);
  const collageSheets = [];

  const gateLayoutSpecs = [
    { x: -1.8, y: 4.5, z: 8.8, w: 7.4, h: 9.2, rz: -0.14, texIdx: 1 },
    { x: 1.9, y: 4.3, z: 8.6, w: 7.4, h: 9.2, rz: 0.12, texIdx: 0 },
    { x: 0.0, y: 5.9, z: 8.4, w: 8.2, h: 6.8, rz: 0.05, texIdx: 2 },
    { x: -0.3, y: 2.6, z: 8.5, w: 8.2, h: 6.8, rz: -0.07, texIdx: 0 },
    { x: -5.4, y: 6.8, z: 7.9, w: 8.0, h: 9.4, rz: 0.2, texIdx: 2 },
    { x: 5.5, y: 6.6, z: 7.8, w: 8.0, h: 9.4, rz: -0.18, texIdx: 1 },
    { x: -5.6, y: 2.1, z: 8.0, w: 7.8, h: 8.8, rz: -0.22, texIdx: 1 },
    { x: 5.7, y: 2.2, z: 7.7, w: 7.8, h: 8.8, rz: 0.2, texIdx: 2 },
    { x: -10.2, y: 8.0, z: 7.0, w: 9.4, h: 10.6, rz: -0.14, texIdx: 0 },
    { x: 10.2, y: 7.8, z: 6.9, w: 9.4, h: 10.6, rz: 0.16, texIdx: 2 },
    { x: -10.4, y: 1.4, z: 7.1, w: 9.4, h: 10.2, rz: 0.13, texIdx: 2 },
    { x: 10.4, y: 1.6, z: 6.8, w: 9.4, h: 10.2, rz: -0.15, texIdx: 0 },
    { x: 0.0, y: 9.4, z: 6.6, w: 10.4, h: 7.8, rz: -0.04, texIdx: 1 },
    { x: 0.2, y: 0.6, z: 6.5, w: 10.4, h: 7.6, rz: 0.06, texIdx: 1 },
    { x: -4.0, y: 4.8, z: 5.8, w: 8.6, h: 9.8, rz: 0.16, texIdx: 0 },
    { x: 4.1, y: 4.6, z: 5.7, w: 8.6, h: 9.8, rz: -0.15, texIdx: 1 },
    { x: -2.6, y: 7.6, z: 5.4, w: 7.8, h: 8.2, rz: -0.2, texIdx: 2 },
    { x: 2.8, y: 2.0, z: 5.3, w: 7.8, h: 8.2, rz: 0.22, texIdx: 2 }
  ];

  gateLayoutSpecs.forEach((spec, i) => {
    const shade = 0.84 + (i % 3) * 0.04;
    const mesh = new THREE.Mesh(
      createCurvedSheetGeo(spec.w, spec.h, 0.3),
      new THREE.MeshStandardMaterial({
        map: realSheetTextures[spec.texIdx],
        color: new THREE.Color(shade, shade * 0.98, shade * 0.95),
        roughness: 0.85,
        metalness: 0.02,
        side: THREE.DoubleSide
      })
    );
    mesh.position.set(spec.x, spec.y, spec.z);
    mesh.rotation.set(0, 0, spec.rz);
    collageWallGroup.add(mesh);

    const dx = spec.x === 0 ? (i % 2 === 0 ? -1 : 1) * 2.5 : spec.x;
    const dy = spec.y - 4.4;
    const len = Math.hypot(dx, dy) || 1;
    const dirX = dx / len;
    const dirY = dy / len;

    collageSheets.push({
      mesh,
      baseX: spec.x,
      baseY: spec.y,
      baseZ: spec.z,
      baseRz: spec.rz,
      burstX: dirX * (28 + (i % 4) * 5),
      burstY: dirY * (22 + (i % 3) * 4) + 2,
      burstZ: 6 + (i % 5) * 2,
      spinX: (dirY >= 0 ? -1 : 1) * (1.1 + (i % 3) * 0.3),
      spinY: (dirX >= 0 ? 1 : -1) * (1.3 + (i % 4) * 0.25),
      spinZ: (i % 2 === 0 ? 1 : -1) * 0.85
    });
  });

  // --------------------------------------------------------------------------
  // 5. SCROLL CONTROLLER:
  //    - Whenever `currentModSec === 0` (About Me) — even after looping forward! —
  //      scrolling UP smoothly re-closes the newspapers back to the Intro!
  //    - Slower `1.32s` tween across 4 intermediate B-roll frames (+5 frame jump)!
  // --------------------------------------------------------------------------
  let introAndDoorTarget = 0;
  let introAndDoorSmooth = 0;

  let unboundedStep = 0;
  let isReelTweening = false;
  let wheelCooldownUntil = 0;
  let leakTimeout = null;

  function triggerWarmLightLeak() {
    if (!lightLeakFlash) return;
    lightLeakFlash.style.opacity = "0.38";
    clearTimeout(leakTimeout);
    leakTimeout = setTimeout(() => {
      lightLeakFlash.style.opacity = "0";
    }, 340);
  }

  function syncActiveSectionUI() {
    const modSec = ((unboundedStep % NUM_SECTIONS) + NUM_SECTIONS) % NUM_SECTIONS;
    document
      .querySelectorAll(".cinema-film-frame.section-frame")
      .forEach((el) => {
        const sIdx = parseInt(el.getAttribute("data-sec-idx") || "0", 10);
        el.classList.toggle("is-active", sIdx === modSec);
      });
    document.querySelectorAll(".film-nav-pill").forEach((pill, idx) => {
      pill.classList.toggle("active", idx === modSec);
    });
  }

  function stepReelBy(deltaSteps) {
    if (deltaSteps === 0) return;
    const dir = deltaSteps > 0 ? 1 : -1;
    unboundedStep += deltaSteps;
    const targetRawFrame = unboundedStep * FRAMES_PER_SECTION; // Jumps 5 frames (skips 4 B-rolls!)

    isReelTweening = true;
    wheelCooldownUntil = performance.now() + 1250; // Slower, deliberate pacing

    playPacedFilmSkipClicks();
    triggerWarmLightLeak();
    mainFilmStrip?.classList.add("whipping");

    gsap.killTweensOf(animReelState, "rawFrame,whipTilt");
    gsap.to(animReelState, {
      rawFrame: targetRawFrame,
      duration: 1.32, // Slower, richer roll so you visibly watch the 4 B-roll frames glide past!
      ease: "power3.inOut",
      onComplete: () => {
        isReelTweening = false;
        mainFilmStrip?.classList.remove("whipping");
      }
    });

    gsap.fromTo(
      animReelState,
      { whipTilt: 0 },
      {
        whipTilt: dir * 1,
        duration: 0.64,
        yoyo: true,
        repeat: 1,
        ease: "sine.inOut"
      }
    );

    syncActiveSectionUI();
  }

  window.addEventListener(
    "wheel",
    (e) => {
      unlockAudio();
      // Let dedicated page scroll naturally when open!
      if (isPageOpen || isZoomTransitioning) return;

      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 6) return;

      const currentModSec = ((unboundedStep % NUM_SECTIONS) + NUM_SECTIONS) % NUM_SECTIONS;

      // Key Fix: Whenever you are on ABOUT ME (`currentModSec === 0`) — even after looping! —
      // scrolling UP immediately closes the newspaper door back to the Beginning Intro!
      if (
        introAndDoorTarget < 1 ||
        (delta < 0 && currentModSec === 0 && !isReelTweening)
      ) {
        // Snap unboundedStep cleanly to 0 modulo base so there's zero offset
        if (unboundedStep !== 0 && introAndDoorTarget >= 1) {
          unboundedStep = 0;
          animReelState.rawFrame = 0;
        }
        introAndDoorTarget = Math.max(
          0,
          Math.min(1, introAndDoorTarget + delta * 0.00038)
        );
        return;
      }

      if (performance.now() < wheelCooldownUntil) return;

      if (delta > 18) {
        stepReelBy(1);
      } else if (delta < -18) {
        stepReelBy(-1);
      }
    },
    { passive: true }
  );

  let touchStartY = 0;
  window.addEventListener(
    "touchstart",
    (e) => {
      unlockAudio();
      if (e.touches.length > 0) touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );
  window.addEventListener(
    "touchmove",
    (e) => {
      if (isPageOpen || isZoomTransitioning) return;
      const dy = touchStartY - e.touches[0].clientY;
      touchStartY = e.touches[0].clientY;

      const currentModSec = ((unboundedStep % NUM_SECTIONS) + NUM_SECTIONS) % NUM_SECTIONS;
      if (introAndDoorTarget < 1 || (dy < 0 && currentModSec === 0 && !isReelTweening)) {
        if (unboundedStep !== 0 && introAndDoorTarget >= 1) {
          unboundedStep = 0;
          animReelState.rawFrame = 0;
        }
        introAndDoorTarget = Math.max(0, Math.min(1, introAndDoorTarget + dy * 0.0018));
      } else if (performance.now() >= wheelCooldownUntil) {
        if (dy > 22) stepReelBy(1);
        else if (dy < -22) stepReelBy(-1);
      }
    },
    { passive: true }
  );

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isPageOpen) {
      zoomOutBackToReel();
      return;
    }
    if (isPageOpen || isZoomTransitioning) return;

    const currentModSec = ((unboundedStep % NUM_SECTIONS) + NUM_SECTIONS) % NUM_SECTIONS;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      if (introAndDoorTarget < 1) introAndDoorTarget = Math.min(1, introAndDoorTarget + 0.22);
      else if (!isReelTweening) stepReelBy(1);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      if (introAndDoorTarget < 1 || (currentModSec === 0 && !isReelTweening)) {
        unboundedStep = 0;
        animReelState.rawFrame = 0;
        introAndDoorTarget = Math.max(0, introAndDoorTarget - 0.22);
      } else if (!isReelTweening) {
        stepReelBy(-1);
      }
    }
  });

  document.getElementById("tapToEnterBtn")?.addEventListener("click", () => {
    unlockAudio();
    gsap.to(
      { p: introAndDoorTarget },
      {
        p: 0.28,
        duration: 0.75,
        ease: "power2.out",
        onUpdate: function () {
          introAndDoorTarget = this.targets()[0].p;
        }
      }
    );
  });

  // Top-left "↑ Intro Cover" pill smoothly rewinds newspapers back to Beginning anytime!
  document.getElementById("brandHomeBtn")?.addEventListener("click", () => {
    unboundedStep = 0;
    gsap.to(animReelState, { rawFrame: 0, duration: 0.85, ease: "power2.inOut" });
    syncActiveSectionUI();
    gsap.to(
      { d: introAndDoorTarget },
      {
        d: 0,
        duration: 1.15,
        ease: "power3.inOut",
        onUpdate: function () {
          introAndDoorTarget = this.targets()[0].d;
        }
      }
    );
  });

  document.getElementById("backToFilmReelBtn")?.addEventListener("click", () => {
    if (activeProjSubView) {
      zoomOutToCategoryGate();
    } else {
      zoomOutBackToReel();
    }
  });

  document.getElementById("filmNavPills")?.addEventListener("click", (e) => {
    const btn = e.target.closest(".film-nav-pill");
    if (!btn || isReelTweening) return;
    const targetSec = parseInt(btn.getAttribute("data-sec") || "0", 10);
    introAndDoorTarget = 1;
    const curSec = ((unboundedStep % NUM_SECTIONS) + NUM_SECTIONS) % NUM_SECTIONS;
    let diff = targetSec - curSec;
    if (diff < 0) diff += NUM_SECTIONS;
    if (diff > 0) stepReelBy(diff);
  });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    updateAboutChoreography(true);
  });

  // --------------------------------------------------------------------------
  // 6. 60FPS RENDER LOOP
  // --------------------------------------------------------------------------
  function animate() {
    requestAnimationFrame(animate);

    introAndDoorSmooth += (introAndDoorTarget - introAndDoorSmooth) * 0.095;

    // 1) Reversible Film-Noir Introduction
    const introFadeT = Math.max(0, Math.min(1, introAndDoorSmooth / 0.22));
    if (entryGate) {
      entryGate.style.opacity = (1 - introFadeT).toFixed(3);
      entryGate.style.transform = `scale(${(1 + introFadeT * 0.07).toFixed(3)})`;
      entryGate.style.pointerEvents = introFadeT > 0.7 ? "none" : "auto";
      entryGate.style.visibility = introFadeT >= 0.995 ? "hidden" : "visible";
    }
    if (hud) {
      hud.classList.toggle("on", introFadeT > 0.65 && !isPageOpen);
    }

    // 2) Reversible 18-Sheet Dimmed Newspaper Door
    const doorP = Math.max(0, Math.min(1, (introAndDoorSmooth - 0.16) / 0.84));
    const totalSheets = collageSheets.length;
    for (let i = 0; i < totalSheets; i++) {
      const s = collageSheets[i];
      const sheetStart = (i / totalSheets) * 0.74;
      const sheetSpan = 0.26;
      const rawT = (doorP - sheetStart) / sheetSpan;
      const t = Math.max(0, Math.min(1, rawT));

      if (t > 0.08 && !crunchedSheets.has(i)) {
        crunchedSheets.add(i);
        playPaperCrunch(0.95);
      } else if (t < 0.02 && crunchedSheets.has(i)) {
        crunchedSheets.delete(i);
        playPaperCrunch(0.75);
      }

      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      s.mesh.position.x = s.baseX + s.burstX * ease;
      s.mesh.position.y = s.baseY + s.burstY * ease;
      s.mesh.position.z = s.baseZ + s.burstZ * ease;
      s.mesh.rotation.x = s.spinX * ease;
      s.mesh.rotation.y = s.spinY * ease;
      s.mesh.rotation.z = s.baseRz + s.spinZ * ease;
      s.mesh.visible = t < 0.999;
    }

    worldCanvas.style.visibility = doorP > 0.99 ? "hidden" : "visible";

    // 3) Seamless Infinite Looping 35mm Film Strip + Zoom-Through-Frame Camera!
    if (filmCameraRig && mainFilmStrip && filmFramesColumn) {
      const entrySwoop = Math.max(0, Math.min(1, (doorP - 0.52) / 0.48));
      const easeSwoop = 1 - Math.pow(1 - entrySwoop, 3);
      const whip = animReelState.whipTilt;
      const straighten = 1 - animReelState.zoomStraighten;

      const rotX = ((1 - easeSwoop) * 24 + whip * 8.5) * straighten;
      const rotY = ((1 - easeSwoop) * 10 - whip * 6.0) * straighten;
      const rotZ = ((1 - easeSwoop) * -21 + easeSwoop * -1.6 - whip * 5.5) * straighten;
      const baseScale = 0.85 + easeSwoop * 0.16 - Math.abs(whip) * 0.06;
      const finalScale = baseScale * animReelState.zoomScale;

      filmCameraRig.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(
        2
      )}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${finalScale.toFixed(3)})`;

      const allFrames = filmFramesColumn.querySelectorAll(".cinema-film-frame");
      if (allFrames.length > 0) {
        const frameH = allFrames[0].offsetHeight;
        const totalStripH = filmFramesColumn.offsetHeight;

        const modFrame =
          ((animReelState.rawFrame % CYCLE_LEN) + CYCLE_LEN) % CYCLE_LEN;
        const wrappedIndex = CYCLE_LEN + modFrame;

        const currentCenterY = (wrappedIndex + 0.5) * frameH;
        const offsetY = totalStripH / 2 - currentCenterY;

        mainFilmStrip.style.transform = `translate3d(0, ${offsetY.toFixed(1)}px, 0)`;

        if (bgStripLeft) {
          bgStripLeft.style.transform = `translate3d(-740px, ${(
            -offsetY * 0.45
          ).toFixed(1)}px, -220px)`;
        }
        if (bgStripRight) {
          bgStripRight.style.transform = `translate3d(740px, ${(
            -offsetY * 0.4
          ).toFixed(1)}px, -220px)`;
        }
      }
    }

    const modSec = ((unboundedStep % NUM_SECTIONS) + NUM_SECTIONS) % NUM_SECTIONS;
    const totalPct =
      introAndDoorSmooth * 0.35 + (doorP > 0.9 ? ((modSec + 1) / NUM_SECTIONS) * 0.65 : 0);
    if (hudProgressFill) {
      hudProgressFill.style.width = `${(totalPct * 100).toFixed(1)}%`;
    }

    if (doorP <= 0.99) {
      renderer.render(scene, camera);
    }
  }

  const rothGlobalLogo = document.getElementById("rothGlobalLogo");
  if (rothGlobalLogo) {
    rothGlobalLogo.addEventListener("click", () => {
      if (isPageOpen) {
        if (backToFilmReelBtn) {
          backToFilmReelBtn.click();
        } else {
          zoomOutBackToReel();
        }
      } else {
        targetScroll = 0;
      }
    });
  }

  renderLoopingCinemaReel();
  animate();
})();
