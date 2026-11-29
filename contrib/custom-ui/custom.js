/**
 * Miniflux Custom UI — Companion UX Enhancement Script
 * Paste into: Miniflux -> Settings -> Custom JavaScript
 *
 * Features:
 *  - Theme switcher (Auto / Light / Dark) persisted in localStorage
 *  - Reader typography controls (Font size A-/A+ and Serif/Sans toggle)
 *  - Reading progress bar on article pages
 *  - Smart auto-hide sticky header on scroll
 *  - Instant client-side filter bar on list views (Ctrl/Cmd+K, Esc to clear)
 *  - One-click Copy button for code blocks in articles
 *  - Accessible fullscreen image lightbox in articles
 *  - Smooth Back-to-Top button & auto-dismissing success alerts
 *
 * Strictly CSP & Trusted Types compliant (no innerHTML, no inline styles/handlers).
 */

const STORAGE_KEYS = {
    theme: "mf-custom-theme",
    fontSize: "mf-custom-font-size",
    fontFamily: "mf-custom-font-family",
};

const SVG_NS = "http://www.w3.org/2000/svg";

function createSvgIcon(paths, size = 16) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    for (const d of paths) {
        const path = document.createElementNS(SVG_NS, "path");
        path.setAttribute("d", d);
        svg.appendChild(path);
    }
    return svg;
}

const ICONS = {
    sun: () =>
        createSvgIcon([
            "M12 3v2",
            "M12 19v2",
            "M4.93 4.93l1.41 1.41",
            "M17.66 17.66l1.41 1.41",
            "M3 12h2",
            "M19 12h2",
            "M4.93 19.07l1.41-1.41",
            "M17.66 6.34l1.41-1.41",
            "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
        ]),
    moon: () => createSvgIcon(["M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"]),
    auto: () =>
        createSvgIcon([
            "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z",
            "M12 2v20",
            "M12 7l5 5-5 5",
        ]),
    up: () => createSvgIcon(["M18 15l-6-6-6 6"]),
    search: () =>
        createSvgIcon([
            "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z",
            "M21 21l-4.35-4.35",
        ]),
};

function readStorage(key, fallback) {
    try {
        const val = localStorage.getItem(key);
        return val === null ? fallback : val;
    } catch {
        return fallback;
    }
}

function writeStorage(key, value) {
    try {
        if (value === null) {
            localStorage.removeItem(key);
        } else {
            localStorage.setItem(key, value);
        }
    } catch {
        // Ignore storage quota or private-mode errors
    }
}

/* --------------------------------------------------------------------------
   1. Theme & Typography Preferences
   -------------------------------------------------------------------------- */
function applyTheme(mode) {
    const root = document.documentElement;
    if (mode === "light" || mode === "dark") {
        root.dataset.mfTheme = mode;
    } else {
        delete root.dataset.mfTheme;
    }
}

function applyTypography() {
    const root = document.documentElement;
    const savedSize = readStorage(STORAGE_KEYS.fontSize, "0");
    const savedFamily = readStorage(STORAGE_KEYS.fontFamily, "sans");
    root.dataset.mfFontSize = savedSize;
    root.dataset.mfFontFamily = savedFamily;
}

/* --------------------------------------------------------------------------
   2. Reading Progress Bar (Entry View)
   -------------------------------------------------------------------------- */
function initReadingProgressBar() {
    const content = document.querySelector(".entry-content");
    if (!content) return;

    const bar = document.createElement("div");
    bar.className = "mf-progress-bar";
    bar.setAttribute("aria-hidden", "true");

    const fill = document.createElement("div");
    fill.className = "mf-progress-fill";
    bar.appendChild(fill);
    document.body.appendChild(bar);

    let ticking = false;
    const update = () => {
        ticking = false;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
        fill.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    window.addEventListener(
        "scroll",
        () => {
            if (!ticking) {
                ticking = true;
                requestAnimationFrame(update);
            }
        },
        { passive: true },
    );
    update();
}

/* --------------------------------------------------------------------------
   3. Smart Auto-Hide Sticky Header
   -------------------------------------------------------------------------- */
function initAutoHideHeader() {
    const header = document.querySelector(".header");
    if (!header) return;

    let lastY = window.scrollY;
    let ticking = false;

    const onScroll = () => {
        ticking = false;
        const currentY = window.scrollY;
        const menuOpen = Boolean(document.querySelector("#header-menu.js-menu-show"));

        if (menuOpen || currentY < 80) {
            header.classList.remove("mf-header-hidden");
        } else if (currentY > lastY + 12) {
            header.classList.add("mf-header-hidden");
        } else if (currentY < lastY - 8) {
            header.classList.remove("mf-header-hidden");
        }
        lastY = currentY;
    };

    window.addEventListener(
        "scroll",
        () => {
            if (!ticking) {
                ticking = true;
                requestAnimationFrame(onScroll);
            }
        },
        { passive: true },
    );
}

/* --------------------------------------------------------------------------
   4. Instant Client-Side Filter Bar (List Views)
   -------------------------------------------------------------------------- */
function initListFilterBar() {
    const itemsContainer = document.querySelector("main .items");
    if (!itemsContainer) return;

    const items = Array.from(itemsContainer.querySelectorAll(":scope > .item"));
    if (items.length < 2) return;

    const bar = document.createElement("div");
    bar.className = "mf-filter-bar";
    bar.setAttribute("role", "search");

    const icon = ICONS.search();
    icon.classList.add("mf-filter-icon");

    const input = document.createElement("input");
    input.type = "search";
    input.className = "mf-filter-input";
    input.placeholder = "Filter this page by title, feed, or category… (Ctrl+K)";
    input.setAttribute("aria-label", "Filter items on this page");
    input.autocomplete = "off";

    const countEl = document.createElement("span");
    countEl.className = "mf-filter-count";

    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "mf-filter-clear";
    clearBtn.textContent = "Clear";
    clearBtn.hidden = true;

    bar.append(icon, input, countEl, clearBtn);
    itemsContainer.parentElement.insertBefore(bar, itemsContainer);

    const indexed = items.map((el) => ({
        el,
        text: (el.textContent || "").toLowerCase(),
    }));

    const applyFilter = () => {
        const query = input.value.trim().toLowerCase();
        const terms = query ? query.split(/\s+/) : [];
        let visible = 0;

        for (const entry of indexed) {
            const matched = terms.every((term) => entry.text.includes(term));
            entry.el.classList.toggle("mf-filtered-out", !matched);
            if (matched) visible += 1;
        }

        clearBtn.hidden = query.length === 0;
        countEl.textContent = query ? `${visible} / ${indexed.length}` : `${indexed.length} items`;
    };

    input.addEventListener("input", applyFilter);
    input.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            input.value = "";
            applyFilter();
            input.blur();
        }
    });

    clearBtn.addEventListener("click", () => {
        input.value = "";
        applyFilter();
        input.focus();
    });

    document.addEventListener("keydown", (event) => {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
            event.preventDefault();
            input.focus();
            input.select();
        }
    });

    applyFilter();
}

/* --------------------------------------------------------------------------
   5. Floating Quick Dock (Theme, Reader Typography, Back-to-Top)
   -------------------------------------------------------------------------- */
function initFloatingDock() {
    // Skip on login / unauthenticated pages without header
    if (!document.querySelector(".header")) return;

    const isEntryView = Boolean(document.querySelector(".entry-content"));
    const dock = document.createElement("div");
    dock.className = "mf-floating-dock";
    dock.setAttribute("role", "toolbar");
    dock.setAttribute("aria-label", "Display and navigation controls");

    // Reader Typography Controls (Entry view only)
    if (isEntryView) {
        const sizes = ["-1", "0", "1", "2"];

        const decBtn = document.createElement("button");
        decBtn.type = "button";
        decBtn.className = "mf-dock-btn";
        decBtn.textContent = "A−";
        decBtn.title = "Decrease font size";
        decBtn.setAttribute("aria-label", "Decrease font size");

        const incBtn = document.createElement("button");
        incBtn.type = "button";
        incBtn.className = "mf-dock-btn";
        incBtn.textContent = "A+";
        incBtn.title = "Increase font size";
        incBtn.setAttribute("aria-label", "Increase font size");

        const stepFontSize = (delta) => {
            const current = readStorage(STORAGE_KEYS.fontSize, "0");
            const idx = Math.max(0, sizes.indexOf(current));
            const next = sizes[Math.min(sizes.length - 1, Math.max(0, idx + delta))];
            writeStorage(STORAGE_KEYS.fontSize, next);
            applyTypography();
        };

        decBtn.addEventListener("click", () => stepFontSize(-1));
        incBtn.addEventListener("click", () => stepFontSize(1));

        const serifBtn = document.createElement("button");
        serifBtn.type = "button";
        serifBtn.className = "mf-dock-btn";
        serifBtn.textContent = "Serif";
        serifBtn.title = "Toggle Serif / Sans-serif reading font";

        const syncSerifBtn = () => {
            const isSerif = readStorage(STORAGE_KEYS.fontFamily, "sans") === "serif";
            serifBtn.setAttribute("aria-pressed", String(isSerif));
        };

        serifBtn.addEventListener("click", () => {
            const next = readStorage(STORAGE_KEYS.fontFamily, "sans") === "serif" ? "sans" : "serif";
            writeStorage(STORAGE_KEYS.fontFamily, next);
            applyTypography();
            syncSerifBtn();
        });
        syncSerifBtn();

        const sep = document.createElement("span");
        sep.className = "mf-dock-sep";
        sep.setAttribute("aria-hidden", "true");

        dock.append(decBtn, incBtn, serifBtn, sep);
    }

    // Theme Toggle Button (Auto -> Light -> Dark)
    const themeModes = ["auto", "light", "dark"];
    const themeLabels = {
        auto: "Theme: Auto (System)",
        light: "Theme: Light",
        dark: "Theme: Dark",
    };

    const themeBtn = document.createElement("button");
    themeBtn.type = "button";
    themeBtn.className = "mf-dock-btn";

    const renderThemeBtn = (mode) => {
        themeBtn.replaceChildren();
        const iconFn = mode === "light" ? ICONS.sun : mode === "dark" ? ICONS.moon : ICONS.auto;
        themeBtn.appendChild(iconFn());
        themeBtn.title = themeLabels[mode];
        themeBtn.setAttribute("aria-label", themeLabels[mode]);
    };

    let currentTheme = readStorage(STORAGE_KEYS.theme, "auto");
    if (!themeModes.includes(currentTheme)) currentTheme = "auto";
    applyTheme(currentTheme);
    renderThemeBtn(currentTheme);

    themeBtn.addEventListener("click", () => {
        const nextIdx = (themeModes.indexOf(currentTheme) + 1) % themeModes.length;
        currentTheme = themeModes[nextIdx];
        writeStorage(STORAGE_KEYS.theme, currentTheme === "auto" ? null : currentTheme);
        applyTheme(currentTheme);
        renderThemeBtn(currentTheme);
    });

    dock.appendChild(themeBtn);

    // Back-to-Top Button (appears after scrolling down)
    const topBtn = document.createElement("button");
    topBtn.type = "button";
    topBtn.className = "mf-dock-btn";
    topBtn.appendChild(ICONS.up());
    topBtn.title = "Back to top";
    topBtn.setAttribute("aria-label", "Back to top");
    topBtn.hidden = true;

    topBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    dock.appendChild(topBtn);
    document.body.appendChild(dock);

    window.addEventListener(
        "scroll",
        () => {
            topBtn.hidden = window.scrollY < 320;
        },
        { passive: true },
    );
}

/* --------------------------------------------------------------------------
   6. Code Block Copy Button (Entry View)
   -------------------------------------------------------------------------- */
function initCodeCopyButtons() {
    const blocks = document.querySelectorAll(".entry-content pre");
    if (!blocks.length || !navigator.clipboard) return;

    for (const pre of blocks) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mf-copy-btn";
        btn.textContent = "Copy";
        btn.setAttribute("aria-label", "Copy code block");

        btn.addEventListener("click", async () => {
            const codeEl = pre.querySelector("code");
            const text = (codeEl || pre).textContent || "";
            try {
                await navigator.clipboard.writeText(text);
                btn.textContent = "Copied";
                btn.classList.add("mf-copied");
                setTimeout(() => {
                    btn.textContent = "Copy";
                    btn.classList.remove("mf-copied");
                }, 1600);
            } catch {
                btn.textContent = "Failed";
                setTimeout(() => {
                    btn.textContent = "Copy";
                }, 1600);
            }
        });

        pre.appendChild(btn);
    }
}

/* --------------------------------------------------------------------------
   7. Image Lightbox (Entry View)
   -------------------------------------------------------------------------- */
function initImageLightbox() {
    const content = document.querySelector(".entry-content");
    if (!content) return;

    const images = Array.from(content.querySelectorAll("img")).filter(
        (img) => !img.closest("a"),
    );
    if (!images.length) return;

    const overlay = document.createElement("div");
    overlay.className = "mf-lightbox";
    overlay.hidden = true;
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Image preview");

    const fullImg = document.createElement("img");
    fullImg.className = "mf-lightbox-img";

    const caption = document.createElement("p");
    caption.className = "mf-lightbox-caption";

    overlay.append(fullImg, caption);
    document.body.appendChild(overlay);

    const close = () => {
        overlay.hidden = true;
        fullImg.removeAttribute("src");
    };

    overlay.addEventListener("click", close);
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !overlay.hidden) {
            close();
        }
    });

    for (const img of images) {
        img.dataset.mfZoomable = "true";
        img.addEventListener("click", () => {
            fullImg.src = img.currentSrc || img.src;
            fullImg.alt = img.alt || "";
            const figCaption = img.closest("figure")?.querySelector("figcaption")?.textContent?.trim();
            caption.textContent = figCaption || img.alt || "";
            caption.hidden = !caption.textContent;
            overlay.hidden = false;
        });
    }
}

/* --------------------------------------------------------------------------
   8. Auto-Dismiss Success Flash Alerts
   -------------------------------------------------------------------------- */
function initAutoDismissAlerts() {
    const alerts = document.querySelectorAll(".flash-message.alert-success");
    for (const alert of alerts) {
        setTimeout(() => {
            alert.classList.add("mf-alert-dismissing");
            setTimeout(() => alert.remove(), 320);
        }, 4000);
    }
}

/* --------------------------------------------------------------------------
   Bootstrap
   -------------------------------------------------------------------------- */
function init() {
    applyTheme(readStorage(STORAGE_KEYS.theme, "auto"));
    applyTypography();
    initReadingProgressBar();
    initAutoHideHeader();
    initListFilterBar();
    initFloatingDock();
    initCodeCopyButtons();
    initImageLightbox();
    initAutoDismissAlerts();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
    init();
}
