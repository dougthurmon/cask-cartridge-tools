(function () {
  "use strict";

  var STORAGE_KEY = "cask-cartridge-gear-checklist-v1";
  var MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  var SECTION_NOTES = {
    "model-y-l-sunshades-and-privacy": "The Model Y L pieces in this section are roof shades. The Gear Shop post says a full window-curtain set for the L was not found.",
    "model-y-l-exterior-protection": "Mud flaps and precut paint-protection film named for the Model Y L. The film is not window tint.",
    "charging-power-and-road-trip-tools": "The adapter in this list is J1772 to NACS, for a Tesla at a J1772 Level 2 station.",
    "for-five-seat-model-y-juniper-only": "Five-seat Juniper gear from the Gear Shop post. These are not listed as Model Y L fits."
  };

  var GROUP_NOTES = {
    "Floor and cargo mats": "Fasten the driver’s mat so it stays clear of the pedals, and do not stack a second mat on it."
  };

  var filter = "all";
  var query = "";

  function $(id) {
    return document.getElementById(id);
  }

  function showError(message) {
    var el = $("load-error");
    if (!el) return;
    el.hidden = false;
    el.textContent = message;
    var summary = $("summary");
    if (summary) summary.textContent = "The checklist could not be built.";
    var progress = $("progress-count");
    if (progress) progress.textContent = "Checklist unavailable";
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
      return parsed;
    } catch (err) {
      return {};
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      var warning = $("storage-warning");
      if (warning) warning.hidden = false;
    }
  }

  function entryFor(state, id) {
    var entry = state[id];
    if (!entry || typeof entry !== "object") return { checked: false, note: "" };
    return {
      checked: entry.checked === true,
      note: typeof entry.note === "string" ? entry.note.slice(0, 160) : ""
    };
  }

  function fitmentClass(fitment) {
    if (fitment === "Model Y L (verified)") return "fit-verified";
    if (fitment === "Model Y 2025+ Juniper") return "fit-juniper";
    if (fitment === "Universal") return "fit-universal";
    return "";
  }

  function formatDay(iso) {
    if (!iso || iso.length < 10) return iso || "";
    var parts = iso.split("-");
    var month = MONTHS[Number(parts[1]) - 1];
    if (!month) return iso;
    return month + " " + Number(parts[2]) + ", " + parts[0];
  }

  function eachItem(data, fn) {
    data.categories.forEach(function (category) {
      category.groups.forEach(function (group) {
        group.items.forEach(function (item) {
          fn(item, group, category);
        });
      });
    });
  }

  function validItem(item) {
    return item &&
      typeof item.id === "string" &&
      typeof item.name === "string" &&
      typeof item.url === "string" &&
      /^https:\/\/www\.amazon\.com\/dp\/[A-Z0-9]{10}\?tag=caskcartridge-20$/.test(item.url) &&
      typeof item.fitment === "string";
  }

  function render(data) {
    var list = $("list");
    var jumps = $("jumps");
    var state = loadState();
    list.textContent = "";
    jumps.textContent = "";

    data.categories.forEach(function (category) {
      var section = document.createElement("section");
      section.className = "category" + (category.id === "for-five-seat-model-y-juniper-only" ? " is-juniper" : "");
      section.id = category.id;

      var heading = document.createElement("h2");
      var title = document.createElement("span");
      title.textContent = category.name;
      var count = document.createElement("span");
      count.className = "cat-count";
      count.dataset.categoryCount = category.id;
      heading.appendChild(title);
      heading.appendChild(count);
      section.appendChild(heading);

      if (SECTION_NOTES[category.id]) {
        var sectionNote = document.createElement("p");
        sectionNote.className = "section-note";
        sectionNote.textContent = SECTION_NOTES[category.id];
        section.appendChild(sectionNote);
      }

      category.groups.forEach(function (group) {
        var host = section;
        if (group.name) {
          var block = document.createElement("div");
          block.className = "group";
          var sub = document.createElement("h3");
          sub.textContent = group.name;
          block.appendChild(sub);
          if (GROUP_NOTES[group.name]) {
            var groupNote = document.createElement("p");
            groupNote.className = "group-note";
            groupNote.textContent = GROUP_NOTES[group.name];
            block.appendChild(groupNote);
          }
          section.appendChild(block);
          host = block;
        }

        var ul = document.createElement("ul");
        group.items.forEach(function (item) {
          ul.appendChild(renderItem(item, entryFor(state, item.id)));
        });
        host.appendChild(ul);
      });

      list.appendChild(section);

      var jump = document.createElement("a");
      jump.href = "#" + category.id;
      jump.textContent = category.name;
      jumps.appendChild(jump);
    });
  }

  function renderItem(item, entry) {
    var li = document.createElement("li");
    li.className = "item" + (entry.checked ? " is-marked" : "");
    li.dataset.id = item.id;
    li.dataset.fitment = item.fitment;
    var checkId = "owned-" + item.id;

    var box = document.createElement("input");
    box.type = "checkbox";
    box.id = checkId;
    box.className = "check";
    box.checked = entry.checked;
    box.dataset.field = "checked";

    var body = document.createElement("div");
    body.className = "item-body";
    var name = document.createElement("label");
    name.className = "name";
    name.htmlFor = checkId;
    var sr = document.createElement("span");
    sr.className = "sr-only";
    sr.textContent = "Owned or packed: ";
    name.appendChild(sr);
    name.appendChild(document.createTextNode(item.name));
    var meta = document.createElement("div");
    meta.className = "meta";
    var pill = document.createElement("span");
    pill.className = "pill " + fitmentClass(item.fitment);
    pill.textContent = item.fitment;
    var link = document.createElement("a");
    link.className = "listing";
    link.href = item.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Amazon listing";
    var linkSr = document.createElement("span");
    linkSr.className = "sr-only";
    linkSr.textContent = " (opens in a new tab)";
    link.appendChild(linkSr);
    meta.appendChild(pill);
    meta.appendChild(link);
    body.appendChild(name);
    body.appendChild(meta);

    var noteLabel = document.createElement("label");
    noteLabel.className = "note-field";
    var noteCaption = document.createElement("span");
    noteCaption.textContent = "Your note";
    var note = document.createElement("input");
    note.type = "text";
    note.maxLength = 160;
    note.value = entry.note;
    note.autocomplete = "off";
    note.placeholder = "Optional";
    note.setAttribute("aria-label", "Note for " + item.name);
    note.dataset.field = "note";
    noteLabel.appendChild(noteCaption);
    noteLabel.appendChild(note);

    li.appendChild(box);
    li.appendChild(body);
    li.appendChild(noteLabel);
    return li;
  }

  function readItem(id) {
    var state = loadState();
    var li = document.querySelector('.item[data-id="' + id + '"]');
    if (!li) return;
    var checked = li.querySelector('[data-field="checked"]').checked;
    var note = li.querySelector('[data-field="note"]').value;
    if (!checked && note.trim() === "") delete state[id];
    else state[id] = { checked: checked, note: note.slice(0, 160) };
    saveState(state);
    li.classList.toggle("is-marked", checked);
  }

  function updateProgress(data) {
    var marked = 0;
    var total = 0;
    var counts = {};
    eachItem(data, function (item, group, category) {
      total += 1;
      counts[category.id] = counts[category.id] || { marked: 0, total: 0 };
      counts[category.id].total += 1;
      var box = document.querySelector('.item[data-id="' + item.id + '"] [data-field="checked"]');
      if (box && box.checked) {
        marked += 1;
        counts[category.id].marked += 1;
      }
    });

    var progress = $("progress-count");
    progress.textContent = marked + " of " + total + " marked";
    var meter = $("meter");
    meter.setAttribute("aria-valuemax", String(total));
    meter.setAttribute("aria-valuenow", String(marked));
    $("meter-fill").style.width = total ? (marked / total) * 100 + "%" : "0";

    Object.keys(counts).forEach(function (id) {
      var el = document.querySelector('[data-category-count="' + id + '"]');
      if (el) el.textContent = counts[id].marked + " / " + counts[id].total;
    });
  }

  function applyFilter(data) {
    var visible = 0;
    var total = 0;
    var needle = query.trim().toLowerCase();

    data.categories.forEach(function (category) {
      var section = $(category.id);
      var sectionVisible = 0;
      category.groups.forEach(function (group) {
        var groupVisible = 0;
        var groupNode = null;
        if (group.name) {
          section.querySelectorAll(".group").forEach(function (el) {
            var heading = el.querySelector("h3");
            if (heading && heading.textContent === group.name) groupNode = el;
          });
        }
        group.items.forEach(function (item) {
          total += 1;
          var li = document.querySelector('.item[data-id="' + item.id + '"]');
          var checked = li.querySelector('[data-field="checked"]').checked;
          var nameMatch = !needle || item.name.toLowerCase().indexOf(needle) !== -1;
          var statusMatch = filter === "all" || (filter === "marked" ? checked : !checked);
          var show = nameMatch && statusMatch;
          li.hidden = !show;
          if (show) {
            groupVisible += 1;
            sectionVisible += 1;
            visible += 1;
          }
        });
        if (groupNode) groupNode.hidden = groupVisible === 0;
      });
      section.hidden = sectionVisible === 0;
    });

    $("empty").hidden = visible !== 0;
    var showing = $("showing");
    if (!needle && filter === "all") showing.textContent = "";
    else showing.textContent = "Showing " + visible + " of " + total;
  }

  function wire(data) {
    $("list").addEventListener("change", function (event) {
      var field = event.target.getAttribute("data-field");
      if (field !== "checked") return;
      var li = event.target.closest(".item");
      if (!li) return;
      readItem(li.dataset.id);
      updateProgress(data);
      applyFilter(data);
    });

    $("list").addEventListener("input", function (event) {
      if (event.target.getAttribute("data-field") !== "note") return;
      var li = event.target.closest(".item");
      if (!li) return;
      readItem(li.dataset.id);
    });

    $("search").addEventListener("input", function (event) {
      query = event.target.value;
      applyFilter(data);
    });

    document.querySelectorAll(".filters button").forEach(function (button) {
      button.addEventListener("click", function () {
        filter = button.getAttribute("data-filter");
        document.querySelectorAll(".filters button").forEach(function (other) {
          other.setAttribute("aria-pressed", other === button ? "true" : "false");
        });
        applyFilter(data);
      });
    });

    $("reset").addEventListener("click", function () {
      var ok = window.confirm("Remove every checkmark and note stored in this browser for this checklist?");
      if (!ok) return;
      saveState({});
      document.querySelectorAll(".item").forEach(function (li) {
        li.querySelector('[data-field="checked"]').checked = false;
        li.querySelector('[data-field="note"]').value = "";
        li.classList.remove("is-marked");
      });
      updateProgress(data);
      applyFilter(data);
    });

    window.addEventListener("storage", function (event) {
      if (event.key !== STORAGE_KEY) return;
      var state = loadState();
      document.querySelectorAll(".item").forEach(function (li) {
        var entry = entryFor(state, li.dataset.id);
        li.querySelector('[data-field="checked"]').checked = entry.checked;
        var note = li.querySelector('[data-field="note"]');
        if (document.activeElement !== note) note.value = entry.note;
        li.classList.toggle("is-marked", entry.checked);
      });
      updateProgress(data);
      applyFilter(data);
    });
  }

  function summarize(data) {
    var counts = { verified: 0, juniper: 0, universal: 0, total: 0 };
    eachItem(data, function (item) {
      counts.total += 1;
      if (item.fitment === "Model Y L (verified)") counts.verified += 1;
      else if (item.fitment === "Model Y 2025+ Juniper") counts.juniper += 1;
      else if (item.fitment === "Universal") counts.universal += 1;
    });
    $("summary").textContent =
      counts.total + " products from the Gear Shop post: " +
      counts.verified + " Model Y L (verified), " +
      counts.universal + " Universal, " +
      counts.juniper + " Juniper only.";
    var source = data.source || {};
    $("source-line").textContent =
      "List read from the public Gear Shop post on " + formatDay(source.readOn) +
      ". The post is dated " + formatDay(source.postDate) +
      ", and the page record’s updated timestamp was " + formatDay(source.updatedAt) + ".";
  }

  function init() {
    var data = window.GEAR_DATA;
    if (!data || !Array.isArray(data.categories) || !data.categories.length || !data.source) {
      showError("The product list did not load.");
      return;
    }

    var seen = {};
    var broken = false;
    eachItem(data, function (item) {
      if (!validItem(item) || seen[item.id]) broken = true;
      seen[item.id] = true;
    });
    if (broken) {
      showError("The product list is incomplete, so nothing was shown.");
      return;
    }

    render(data);
    summarize(data);
    wire(data);
    updateProgress(data);
    applyFilter(data);
    document.body.dataset.ready = "true";
    document.body.dataset.productCount = String(Object.keys(seen).length);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
