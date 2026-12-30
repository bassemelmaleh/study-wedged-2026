/* مكتبة المذاكرة — app logic */
(function () {
  "use strict";

  var DATA_URL = "data.json";
  var MONTHS_AR = [
    "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
    "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
  ];

  var TYPES = {
    video: {
      label: "فيديو",
      icon: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M10 8.6l5.4 3.4L10 15.4z" fill="currentColor" stroke="none"/></svg>'
    },
    pdf: {
      label: "PDF",
      icon: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/></svg>'
    },
    link: {
      label: "لينك",
      icon: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 13.5a4 4 0 0 0 5.7 0l2.6-2.6a4 4 0 0 0-5.7-5.7L11.8 6.5"/><path d="M13.5 10.5a4 4 0 0 0-5.7 0l-2.6 2.6a4 4 0 0 0 5.7 5.7l1.3-1.3"/></svg>'
    }
  };

  var state = { data: null, filter: "all" };

  var app = document.getElementById("app");
  var headerStats = document.getElementById("headerStats");
  var modal = document.getElementById("modal");
  var modalBody = document.getElementById("modalBody");
  var modalTitle = document.getElementById("modalTitle");
  var modalOpen = document.getElementById("modalOpen");

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function fmtDate(iso) {
    if (!iso) return "";
    var parts = String(iso).split("-").map(Number);
    if (parts.length < 3 || !parts[1] || !parts[2]) return String(iso);
    return parts[2] + " " + MONTHS_AR[parts[1] - 1] + " " + parts[0];
  }

  function driveView(id) {
    return "https://drive.google.com/file/d/" + encodeURIComponent(id) + "/view";
  }

  function drivePreview(id) {
    return "https://drive.google.com/file/d/" + encodeURIComponent(id) + "/preview";
  }

  function itemsCount(course) {
    return course.items ? course.items.length : 0;
  }

  function countLabel(n) {
    if (!n) return "مفيش عناصر";
    if (n === 1) return "عنصر واحد";
    if (n <= 10) return n + " عناصر";
    return n + " عنصر";
  }

  function totalItems() {
    return state.data.courses.reduce(function (sum, course) {
      return sum + itemsCount(course);
    }, 0);
  }

  function renderHeaderStats() {
    var courses = state.data.courses.length;
    var filled = state.data.courses.filter(function (c) { return itemsCount(c) > 0; }).length;
    headerStats.innerHTML =
      '<span class="stat-pill"><b>' + totalItems() + "</b> عنصر</span>" +
      '<span class="stat-pill"><b>' + filled + "</b> من " + courses + " كورسات</span>";
  }

  function courseCard(course) {
    var count = itemsCount(course);
    var isEmpty = count === 0;
    return (
      '<a class="course-card' + (isEmpty ? " is-empty" : "") + '" href="#/c/' + esc(course.id) + '" style="--accent:' + esc(course.accent) + '">' +
        '<div class="course-card-top">' +
          '<span class="code-chip">' + esc(course.code) + "</span>" +
          (count === 0
            ? '<span class="count-badge">مفيش عناصر</span>'
            : count === 1
              ? '<span class="count-badge">عنصر واحد</span>'
              : '<span class="count-badge"><b>' + count + "</b> " + (count <= 10 ? "عناصر" : "عنصر") + "</span>") +
        "</div>" +
        '<div class="course-name">' +
          '<span class="ar">' + esc(course.nameAr) + "</span>" +
          '<span class="en">' + esc(course.nameEn) + "</span>" +
        "</div>" +
        '<div class="course-card-foot">' +
          "<span>" + (isEmpty ? "لسه مفيش حاجة" : "افتح المادة") + "</span>" +
          '<span class="go">' +
            '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 6l-6 6 6 6"/></svg>' +
          "</span>" +
        "</div>" +
      "</a>"
    );
  }

  function renderHome() {
    var d = state.data;
    document.title = d.site.title + " — " + d.site.semester;
    var cards = d.courses.map(courseCard).join("");
    app.innerHTML =
      '<section class="hero">' +
        '<span class="eyebrow"><span class="dot"></span>' + esc(d.site.semester) + "</span>" +
        "<h1>" + esc(d.site.title) + "</h1>" +
        "<p>" + esc(d.site.subtitle) + "</p>" +
      "</section>" +
      '<div class="section-head"><h2>الكورسات</h2></div>' +
      '<section class="course-grid" aria-label="الكورسات">' + cards + "</section>";
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function itemCard(item, course) {
    var meta = TYPES[item.type] || TYPES.link;
    var metaLine =
      '<span class="meta-type">' + meta.label + "</span>" +
      '<span class="meta-sep">•</span>' +
      "<span>" + esc(fmtDate(item.date)) + "</span>";

    var inner =
      '<span class="item-icon" aria-hidden="true">' + meta.icon + "</span>" +
      '<span class="item-main">' +
        '<span class="item-title">' + esc(item.title) + "</span>" +
        '<span class="item-meta">' + metaLine + "</span>" +
        '<span class="item-desc">' + esc(item.desc) + "</span>" +
      "</span>";

    if (item.type === "video" && item.driveId) {
      return (
        '<button type="button" class="item-card" style="--accent:' + esc(course.accent) + '"' +
          ' data-video-id="' + esc(item.driveId) + '"' +
          ' data-video-title="' + esc(item.title) + '">' + inner + "</button>"
      );
    }

    var href = item.type === "pdf" && item.driveId ? driveView(item.driveId) : item.url;
    return (
      '<a class="item-card" style="--accent:' + esc(course.accent) + '"' +
        ' href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' + inner + "</a>"
    );
  }

  function renderItems(course) {
    var list = document.getElementById("itemList");
    if (!list) return;
    var items = course.items || [];
    var filtered = state.filter === "all"
      ? items
      : items.filter(function (item) { return item.type === state.filter; });

    if (!filtered.length) {
      list.innerHTML =
        '<div class="empty">' +
          '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/></svg>' +
          "<h3>لسه مفيش حاجة</h3>" +
          "<p>مفيش عناصر من النوع ده في الكورس ده لحد دلوقتي.</p>" +
        "</div>";
      return;
    }

    list.innerHTML = filtered.map(function (item) { return itemCard(item, course); }).join("");
  }

  function renderFilters(course) {
    var box = document.getElementById("filters");
    if (!box) return;
    var items = course.items || [];
    if (!items.length) { box.innerHTML = ""; return; }

    var present = ["all"];
    ["video", "pdf", "link"].forEach(function (type) {
      if (items.some(function (item) { return item.type === type; })) present.push(type);
    });

    if (present.length <= 2) { box.innerHTML = ""; return; }

    box.innerHTML = present.map(function (type) {
      var label = type === "all" ? "الكل" : TYPES[type].label;
      return '<button type="button" class="chip" data-filter="' + type + '" aria-pressed="' +
        (state.filter === type ? "true" : "false") + '">' + label + "</button>";
    }).join("");
  }

  function renderCourse(course) {
    document.title = course.nameAr + " — " + state.data.site.title;
    var count = itemsCount(course);
    var note = course.note
      ? '<div class="course-note">' +
          '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/></svg>' +
          "<span>" + esc(course.note) + "</span>" +
        "</div>"
      : "";

    var body = count
      ? '<div class="filters" id="filters" role="group" aria-label="فلترة حسب النوع"></div>' +
        '<section class="item-grid" id="itemList" aria-label="عناصر الكورس"></section>'
      : '<div class="empty">' +
          '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/></svg>' +
          "<h3>لسه مفيش حاجة</h3>" +
          "<p>مفيش مادة متجمعة للكورس ده لحد دلوقتي. أول ما تبقى في حاجة، هتلاقيها هنا.</p>" +
        "</div>";

    app.innerHTML =
      '<section class="course-page" style="--accent:' + esc(course.accent) + '">' +
        '<a class="back-link" href="#/">' +
          '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 6l6 6-6 6"/></svg>' +
          "كل الكورسات" +
        "</a>" +
        '<div class="course-head">' +
          "<div>" +
            '<span class="code-chip">' + esc(course.code) + "</span>" +
            "<h1>" + esc(course.nameAr) + "</h1>" +
            '<div class="en">' + esc(course.nameEn) + "</div>" +
          "</div>" +
          '<div class="course-head-side">' +
            '<span class="stat-pill">' + esc(countLabel(count)) + "</span>" +
          "</div>" +
        "</div>" +
        note +
        body +
      "</section>";

    renderFilters(course);
    renderItems(course);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function renderNotFound() {
    document.title = "مش موجود — " + state.data.site.title;
    app.innerHTML =
      '<section class="course-page"><div class="empty">' +
        "<h3>الصفحة دي مش موجودة</h3>" +
        "<p>يمكن اللينك قديم. ارجع للصفحة الرئيسية واختار الكورس.</p>" +
        '<a class="back-link" href="#/" style="margin:14px 0 0">كل الكورسات</a>' +
      "</div></section>";
  }

  function route() {
    if (!state.data) return;
    var hash = location.hash.replace(/^#/, "");
    var match = /^\/c\/(.+)$/.exec(hash);
    if (match) {
      var id = decodeURIComponent(match[1]);
      var course = state.data.courses.filter(function (c) { return c.id === id; })[0];
      if (!course) { renderNotFound(); return; }
      state.filter = "all";
      renderCourse(course);
      return;
    }
    renderHome();
  }

  /* ---------- video modal ---------- */

  var lastFocus = null;

  function openVideo(id, title) {
    lastFocus = document.activeElement;
    modalTitle.textContent = title || "";
    modalOpen.href = driveView(id);
    modalBody.innerHTML =
      '<iframe src="' + esc(drivePreview(id)) + '" title="' + esc(title || "فيديو") +
      '" allow="autoplay; fullscreen" allowfullscreen loading="eager"></iframe>';
    modal.hidden = false;
    document.body.classList.add("no-scroll");
    var closeBtn = modal.querySelector("[data-close].btn-icon");
    if (closeBtn) closeBtn.focus();
  }

  function closeVideo() {
    modal.hidden = true;
    modalBody.innerHTML = "";
    document.body.classList.remove("no-scroll");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    lastFocus = null;
  }

  /* ---------- events ---------- */

  document.addEventListener("click", function (event) {
    var videoCard = event.target.closest("[data-video-id]");
    if (videoCard) {
      event.preventDefault();
      openVideo(videoCard.getAttribute("data-video-id"), videoCard.getAttribute("data-video-title"));
      return;
    }

    var closer = event.target.closest("[data-close]");
    if (closer && !modal.hidden) {
      event.preventDefault();
      closeVideo();
      return;
    }

    var chip = event.target.closest("[data-filter]");
    if (chip) {
      var filter = chip.getAttribute("data-filter");
      if (filter === state.filter) return;
      state.filter = filter;
      var chips = document.querySelectorAll("[data-filter]");
      Array.prototype.forEach.call(chips, function (el) {
        el.setAttribute("aria-pressed", el.getAttribute("data-filter") === filter ? "true" : "false");
      });
      var hash = location.hash.replace(/^#/, "");
      var match = /^\/c\/(.+)$/.exec(hash);
      if (match) {
        var course = state.data.courses.filter(function (c) {
          return c.id === decodeURIComponent(match[1]);
        })[0];
        if (course) renderItems(course);
      }
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !modal.hidden) closeVideo();
  });

  window.addEventListener("hashchange", route);

  /* ---------- boot ---------- */

  fetch(DATA_URL, { cache: "no-cache" })
    .then(function (response) {
      if (!response.ok) throw new Error("HTTP " + response.status);
      return response.json();
    })
    .then(function (data) {
      state.data = data;
      renderHeaderStats();
      route();
    })
    .catch(function (error) {
      app.innerHTML =
        '<div class="loading">مش قادر أحمل بيانات المادة (' + esc(error.message) + "). جرّب تحديث الصفحة.</div>";
    });
})();
