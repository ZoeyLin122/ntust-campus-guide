(function () {
  "use strict";

  const places = window.CAMPUS_BUILDINGS || [];
  const map = window.CAMPUS_MAP || { width: 1222, height: 720 };
  const illustration = document.getElementById("campus-illustration");
  const svg = document.getElementById("map-hotspots");
  const viewport = document.getElementById("map-viewport");
  const stage = document.getElementById("map-stage");
  const zoomReadout = document.getElementById("zoom-readout");
  const dialog = document.getElementById("info-dialog");
  const closeButton = document.getElementById("dialog-close");
  const activeHotspotById = new Map();
  let zoom = 1;
  let selectedHotspot = null;

  const svgElement = (tag, attributes = {}) => {
    const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attributes)) {
      element.setAttribute(key, String(value));
    }
    return element;
  };

  function makeHotspot(place) {
    let shape;
    if (place.area?.type === "circle") {
      shape = svgElement("circle", {
        cx: place.area.cx,
        cy: place.area.cy,
        r: place.area.r,
      });
    } else if (place.area?.type === "polygon") {
      shape = svgElement("polygon", {
        points: place.area.points.map((point) => point.join(",")).join(" "),
      });
    } else {
      return null;
    }

    shape.classList.add("hotspot");
    shape.dataset.placeId = String(place.id);
    shape.setAttribute("tabindex", "0");
    shape.setAttribute("role", "button");
    shape.setAttribute("aria-pressed", "false");
    shape.setAttribute("aria-describedby", "map-help");
    shape.setAttribute(
      "aria-label",
      `${place.name}，地圖圖例編號 ${place.id}。按 Enter 或空白鍵查看資訊。`,
    );

    const title = svgElement("title");
    title.textContent = `${place.id}. ${place.name}`;
    shape.append(title);
    shape.addEventListener("click", () => openPlace(place, shape));
    shape.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openPlace(place, shape);
      }
    });
    return shape;
  }

  function addSources(place) {
    const sourceContainer = document.getElementById("source-links");
    sourceContainer.replaceChildren();
    const sources = [
      {
        label: "校內配置圖文字說明",
        href: map.textSource,
      },
      {
        label: "官方校內配置圖",
        href: map.imageSource,
      },
    ];

    for (const source of sources) {
      const link = document.createElement("a");
      link.href = source.href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = source.label;
      link.setAttribute("aria-label", `${place.name}：${source.label}（另開新分頁）`);
      sourceContainer.append(link);
    }
  }

  function openPlace(place, hotspot) {
    if (selectedHotspot && selectedHotspot !== hotspot) {
      selectedHotspot.classList.remove("is-selected");
      selectedHotspot.setAttribute("aria-pressed", "false");
    }
    selectedHotspot = hotspot || null;
    if (selectedHotspot) {
      selectedHotspot.classList.add("is-selected");
      selectedHotspot.setAttribute("aria-pressed", "true");
    }

    document.getElementById("dialog-kicker").textContent = `圖例編號 ${place.id}`;
    document.getElementById("dialog-title").textContent = place.name;
    document.getElementById("dialog-description").textContent = place.description;
    document.getElementById("area-note").textContent = `位置：${place.areaStatus || "待確認，請依平面圖修正。"}`;

    const unitSection = document.getElementById("unit-section");
    const unitList = document.getElementById("unit-list");
    unitList.replaceChildren();
    for (const unit of place.units || []) {
      const item = document.createElement("li");
      item.textContent = unit;
      unitList.append(item);
    }
    unitSection.hidden = !(place.units && place.units.length);
    addSources(place);
    if (!dialog.open) dialog.showModal();
  }

  function closeDialog() {
    if (dialog.open) dialog.close();
  }

  function resizeMap() {
    const baseWidth = viewport.clientWidth;
    stage.style.width = `${Math.round(baseWidth * zoom)}px`;
    zoomReadout.textContent = `${Math.round(zoom * 100)}%`;
  }

  function setZoom(nextZoom) {
    const boundedZoom = Math.min(2.6, Math.max(1, nextZoom));
    const wasAtStart = viewport.scrollLeft === 0 && viewport.scrollTop === 0;
    zoom = boundedZoom;
    resizeMap();
    if (wasAtStart && zoom === 1) {
      viewport.scrollTo({ left: 0, top: 0, behavior: "smooth" });
    }
  }

  function renderPlaceIndex() {
    const container = document.getElementById("place-index");
    if (!container) return;
    const categories = ["行政處室", "教學大樓", "公共區域", "宿舍區"];

    for (const category of categories) {
      const section = document.createElement("section");
      section.className = "index-group";
      const heading = document.createElement("h3");
      heading.textContent = category;
      const items = document.createElement("div");
      items.className = "index-items";

      for (const place of places.filter((item) => item.category === category)) {
        const button = document.createElement("button");
        button.className = "index-place";
        button.type = "button";
        const number = document.createElement("span");
        number.className = "index-place-number";
        number.textContent = String(place.id).padStart(2, "0");
        const name = document.createElement("span");
        name.textContent = place.name;
        button.append(number, name);
        button.setAttribute("aria-label", `地圖圖例 ${place.id}，${place.name}。開啟官方圖說。`);
        button.addEventListener("click", () => openPlace(place, activeHotspotById.get(place.id)));
        items.append(button);
      }

      section.append(heading, items);
      container.append(section);
    }
  }

  illustration?.setAttribute("viewBox", `0 0 ${map.width} ${map.height}`);
  for (const place of places) {
    const hotspot = makeHotspot(place);
    if (!hotspot) continue;
    svg.append(hotspot);
    activeHotspotById.set(place.id, hotspot);
  }

  window.drawCampusMapArt?.(places);
  svg.setAttribute("viewBox", `0 0 ${map.width} ${map.height}`);
  document.getElementById("place-count").textContent = String(activeHotspotById.size);
  renderPlaceIndex();
  document.getElementById("zoom-in").addEventListener("click", () => setZoom(zoom + 0.25));
  document.getElementById("zoom-out").addEventListener("click", () => setZoom(zoom - 0.25));
  document.getElementById("zoom-fit").addEventListener("click", () => setZoom(1));
  closeButton.addEventListener("click", closeDialog);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeDialog();
  });
  dialog.addEventListener("close", () => {
    if (selectedHotspot) {
      selectedHotspot.classList.remove("is-selected");
      selectedHotspot.setAttribute("aria-pressed", "false");
      selectedHotspot.focus({ preventScroll: true });
      selectedHotspot = null;
    }
  });
  window.addEventListener("resize", resizeMap, { passive: true });
  resizeMap();
})();
