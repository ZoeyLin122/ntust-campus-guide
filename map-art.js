/*
 * 以 buildings.js 的圖面座標繪製扁平 2D 校園圖。
 * 建物外框、設施標記與互動點共用 buildings.js 的 area，縮放與定位一致。
 */
(function () {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const palette = [
    "#f3d3b4", "#d2e5e7", "#f4d8a7", "#d9e9c8", "#e6d7ed", "#c8e1d6",
    "#edc8bd", "#d1e4ef", "#e9dda9", "#c9e1dc", "#d5dbef", "#f0d0a8",
    "#d8ead1", "#eed2c7", "#c7dfe2", "#e4d7ec", "#d9d4c2", "#d9e4f0",
  ];

  function el(tag, attributes = {}, text) {
    const node = document.createElementNS(NS, tag);
    for (const [key, value] of Object.entries(attributes)) {
      node.setAttribute(key, String(value));
    }
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function group(parent, className) {
    const node = el("g", { class: className, "aria-hidden": "true" });
    parent.append(node);
    return node;
  }

  function rect(parent, x, y, width, height, rx, className, fill) {
    return parent.appendChild(el("rect", {
      x, y, width, height, rx,
      class: className,
      ...(fill ? { fill } : {}),
    }));
  }

  function path(parent, d, className, extra = {}) {
    return parent.appendChild(el("path", { d, class: className, ...extra }));
  }

  function text(parent, x, y, value, className, extra = {}) {
    return parent.appendChild(el("text", { x, y, class: className, ...extra }, value));
  }

  function polygon(parent, points, className, extra = {}) {
    return parent.appendChild(el("polygon", {
      points: points.map((point) => point.join(",")).join(" "),
      class: className,
      ...extra,
    }));
  }

  function bounds(area) {
    if (area.type === "circle") {
      return {
        x: area.cx - area.r,
        y: area.cy - area.r,
        width: area.r * 2,
        height: area.r * 2,
        cx: area.cx,
        cy: area.cy,
      };
    }
    const xs = area.points.map(([x]) => x);
    const ys = area.points.map(([, y]) => y);
    const x = Math.min(...xs);
    const y = Math.min(...ys);
    const width = Math.max(...xs) - x;
    const height = Math.max(...ys) - y;
    return { x, y, width, height, cx: x + width / 2, cy: y + height / 2 };
  }

  function drawTree(parent, x, y, scale = 1) {
    const tree = group(parent, "map-tree");
    tree.append(el("path", { d: `M ${x} ${y + 9 * scale} v ${8 * scale}`, class: "map-tree-trunk" }));
    tree.append(el("circle", { cx: x, cy: y, r: 9 * scale, class: "map-tree-crown" }));
    tree.append(el("circle", { cx: x - 4 * scale, cy: y + 2 * scale, r: 4.5 * scale, class: "map-tree-light" }));
    tree.append(el("circle", { cx: x + 3 * scale, cy: y - 3 * scale, r: 3.5 * scale, class: "map-tree-highlight" }));
  }

  function drawStreet(parent, x, y, width, height, horizontal = true) {
    rect(parent, x, y, width, height, Math.min(18, height / 2), "map-street-shadow");
    rect(parent, x + 2, y + 2, width - 4, height - 4, Math.min(15, height / 2), "map-street");
    if (horizontal) {
      path(parent, `M ${x + 15} ${y + height / 2} H ${x + width - 15}`, "map-street-centerline");
    } else {
      path(parent, `M ${x + width / 2} ${y + 15} V ${y + height - 15}`, "map-street-centerline");
    }
  }

  function drawBackground(art) {
    rect(art, 0, 0, 1222, 720, 0, "map-paper");

    // Surrounding streets and the school site.
    drawStreet(art, 36, 631, 796, 54, true);
    drawStreet(art, 43, 243, 38, 378, false);
    drawStreet(art, 316, 195, 490, 35, true);
    path(art, "M 69 615 Q 76 598 90 595 L 795 595 Q 812 596 817 613", "map-sidewalk");

    art.append(el("path", {
      d: "M 75 239 Q 84 226 108 226 L 790 226 Q 803 231 808 249 L 807 590 Q 804 614 779 617 L 104 617 Q 76 615 72 588 Z",
      class: "map-campus-ground",
    }));

    rect(art, 487, 137, 188, 57, 14, "map-lawn map-residence-ground");

    // Soft green quads and pedestrian paths preserve the source map's campus blocks.
    path(art, "M 92 285 C 188 270 247 276 306 286 M 476 289 C 559 278 626 284 771 273", "map-walkway");
    path(art, "M 105 449 C 172 443 238 451 298 449 S 432 442 516 450 S 668 446 783 452", "map-walkway");
    path(art, "M 289 285 C 276 344 282 394 291 453 S 298 543 291 594", "map-walkway");
    path(art, "M 509 295 C 511 347 510 396 508 455 S 510 542 514 593", "map-walkway");
    path(art, "M 622 286 C 610 337 609 400 619 452 S 627 541 629 590", "map-walkway");
    path(art, "M 105 611 C 220 603 280 612 382 610 S 612 609 791 603", "map-walkway");

    // Small planted quads between the buildings.
    rect(art, 493, 292, 109, 184, 16, "map-lawn");
    rect(art, 488, 489, 118, 111, 16, "map-lawn map-lawn-soft");
    rect(art, 657, 459, 45, 38, 12, "map-lawn map-lawn-soft");
    rect(art, 250, 286, 31, 55, 10, "map-lawn map-lawn-soft");

    const trees = [
      [94, 253, 0.9], [116, 286, 0.8], [240, 270, 0.85], [274, 356, 0.7],
      [305, 273, 0.75], [333, 357, 0.8], [487, 332, 0.75], [489, 471, 0.85],
      [603, 318, 0.8], [603, 454, 0.8], [697, 459, 0.7], [773, 264, 0.8],
      [777, 460, 0.7], [92, 451, 0.85], [167, 523, 0.7], [292, 514, 0.7],
      [311, 592, 0.8], [483, 600, 0.75], [608, 585, 0.7], [756, 585, 0.85],
    ];
    for (const [x, y, scale] of trees) drawTree(art, x, y, scale);

    // North arrow and contextual landmarks around the campus.
    const compass = group(art, "map-compass");
    text(compass, 799, 154, "N", "map-compass-letter", { "text-anchor": "middle" });
    polygon(compass, [[799, 164], [789, 191], [799, 184], [809, 191]], "map-compass-arrow");
    text(art, 10, 378, "臺大癌醫中心", "map-nearby-label", { "text-anchor": "start" });
    text(art, 10, 392, "NTU Cancer Center", "map-nearby-en", { "text-anchor": "start" });
    text(art, 10, 540, "臺大動物醫院", "map-nearby-label", { "text-anchor": "start" });
    text(art, 10, 554, "NTU Veterinary Hospital", "map-nearby-en", { "text-anchor": "start" });
    text(art, 360, 119, "公館國小", "map-nearby-label", { "text-anchor": "middle" });
    text(art, 360, 133, "Gongguan Elementary School", "map-nearby-en", { "text-anchor": "middle" });
    text(art, 742, 149, "軍營", "map-nearby-label", { "text-anchor": "middle" });
    text(art, 742, 163, "Military Base", "map-nearby-en", { "text-anchor": "middle" });
    text(art, 811, 342, "臺電大樓", "map-nearby-label", { "text-anchor": "end" });
    text(art, 811, 356, "Taiwan Power Company", "map-nearby-en", { "text-anchor": "end" });

    text(art, 95, 59, "臺科大校園", "map-main-title");
    text(art, 96, 82, "平面導覽圖  Campus map", "map-main-subtitle");
    text(art, 96, 103, "10607 臺北市大安區基隆路四段 43 號", "map-address");
    text(art, 54, 706, "基隆 Keelung", "map-direction-label");
    text(art, 437, 706, "基隆路四段  Keelung Rd., Sec. 4", "map-road-label", { "text-anchor": "middle" });
    text(art, 814, 706, "公館 Gongguan  →", "map-direction-label", { "text-anchor": "end" });
    path(art, "M 75 696 H 22 l 10 -6 M 814 696 H 840 l -10 -6", "map-direction-arrow");
    text(art, 541, 615, "正門  Main gate", "map-gate-label", { "text-anchor": "middle" });
    path(art, "M 523 603 V 618 M 559 603 V 618", "map-gate-post");
  }

  function drawSports(art) {
    const sports = group(art, "map-sports");

    // Outdoor courts and oval track from the source plan.
    rect(sports, 151, 410, 83, 42, 7, "map-court map-volleyball");
    path(sports, "M 192.5 412 V 450 M 154 431 H 231", "map-court-line");
    text(sports, 192, 463, "排球場", "map-sports-label", { "text-anchor": "middle" });

    rect(sports, 121, 468, 82, 44, 7, "map-court map-basketball");
    path(sports, "M 162 469 V 511 M 121 490 H 203 M 122 480 Q 140 490 122 501 M 202 480 Q 184 490 202 501", "map-court-line");
    text(sports, 162, 523, "籃球場", "map-sports-label", { "text-anchor": "middle" });

    rect(sports, 211, 468, 79, 44, 7, "map-court map-tennis");
    path(sports, "M 250.5 470 V 510 M 213 490 H 288", "map-court-line");
    text(sports, 250, 523, "網球場", "map-sports-label", { "text-anchor": "middle" });

    sports.append(el("ellipse", { cx: 224, cy: 568, rx: 77, ry: 32, class: "map-track" }));
    sports.append(el("ellipse", { cx: 224, cy: 568, rx: 63, ry: 22, class: "map-track-inner" }));
    sports.append(el("ellipse", { cx: 224, cy: 568, rx: 49, ry: 15, class: "map-field" }));
    text(sports, 224, 574, "田徑場", "map-sports-label map-track-label", { "text-anchor": "middle" });
  }

  function drawBuilding(art, place, index) {
    const box = bounds(place.area);
    const x = box.x + 1.5;
    const y = box.y + 1.5;
    const width = Math.max(8, box.width - 3);
    const height = Math.max(8, box.height - 3);
    const roof = palette[index % palette.length];
    const base = group(art, "map-building-group");

    rect(base, x + 1, y + 2, width, height, Math.min(9, height / 5), "map-building-shadow");
    rect(base, x, y, width, height, Math.min(9, height / 5), "map-building", roof);
    rect(base, x + 4, y + 4, Math.max(3, width - 8), Math.max(3, height - 8), Math.min(6, height / 6), "map-building-roof", "#fffdf4");

    if (width > 58 && height > 42) {
      const windowY = y + Math.min(11, height * 0.23);
      const dot = group(base, "map-building-windows");
      for (let i = 0; i < 4; i += 1) {
        dot.append(el("rect", {
          x: x + 8 + i * ((width - 23) / 3),
          y: windowY,
          width: 4,
          height: 3,
          rx: 1,
          class: "map-window",
        }));
        dot.append(el("rect", {
          x: x + 8 + i * ((width - 23) / 3),
          y: y + height - 10,
          width: 4,
          height: 3,
          rx: 1,
          class: "map-window",
        }));
      }
    }

    const codeSize = Math.max(7, Math.min(15, width * 0.22, height * 0.42));
    const centerY = box.cy + (height >= 38 ? -2 : 3);
    const code = text(base, box.cx, centerY, place.code || String(place.id), "map-building-code", {
      "text-anchor": "middle",
      "font-size": codeSize,
      textLength: Math.min(width - 8, Math.max(15, (place.code || String(place.id)).length * codeSize * 0.74)),
      lengthAdjust: "spacingAndGlyphs",
    });
    if (width >= 49 && height >= 34) {
      text(base, box.cx, box.cy + Math.min(12, height * 0.24), place.name, "map-building-name", {
        "text-anchor": "middle",
        textLength: Math.min(width - 8, place.name.length * 8),
        lengthAdjust: "spacingAndGlyphs",
      });
    }
  }

  function drawPool(art, place) {
    const box = bounds(place.area);
    const pool = group(art, "map-pool-group");
    rect(pool, box.x, box.y, box.width, box.height, 11, "map-pool-deck");
    rect(pool, box.x + 6, box.y + 6, box.width - 12, box.height - 12, 8, "map-pool-water");
    for (let i = 0; i < 4; i += 1) {
      const x = box.x + 13 + i * 17;
      path(pool, `M ${x} ${box.y + 11} q 5 5 0 10 t 0 10 t 0 10`, "map-pool-wave");
    }
    text(pool, box.cx, box.cy + 4, "游泳池", "map-pool-label", {
      "text-anchor": "middle",
      textLength: Math.min(box.width - 14, 28),
      lengthAdjust: "spacingAndGlyphs",
    });
  }

  function drawSmallFacility(art, place) {
    const box = bounds(place.area);
    const marker = group(art, "map-facility-group");
    const r = Math.min(12, Math.max(7, box.width * 0.44));
    marker.append(el("circle", { cx: box.cx, cy: box.cy, r: r + 2, class: "map-facility-halo" }));
    marker.append(el("circle", { cx: box.cx, cy: box.cy, r, class: "map-facility-dot" }));
    const markerLabel = place.id === 25 ? "P" : String(place.id);
    text(marker, box.cx, box.cy + 3, markerLabel, "map-facility-number", {
      "text-anchor": "middle",
      "font-size": place.id > 9 && place.id !== 25 ? 7 : 9,
    });
  }

  function drawLegend(art, places) {
    const panel = group(art, "map-legend");
    rect(panel, 846, 20, 356, 680, 22, "map-legend-panel");
    text(panel, 868, 52, "校園圖例", "map-legend-title");
    text(panel, 868, 74, "點選圖面區域，查看校方公開資料", "map-legend-subtitle");
    path(panel, "M 868 91 H 1180", "map-legend-rule");
    text(panel, 870, 112, "建築與公共空間", "map-legend-column-title");
    text(panel, 1046, 112, "服務與宿舍", "map-legend-column-title");
    path(panel, "M 1028 101 V 651", "map-legend-divider");

    const sorted = [...places].sort((a, b) => a.id - b.id);
    const columns = [sorted.filter((place) => place.id <= 17), sorted.filter((place) => place.id >= 18)];
    const xs = [868, 1044];
    columns.forEach((column, columnIndex) => {
      column.forEach((place, rowIndex) => {
        const y = 139 + rowIndex * 30;
        const categoryColor = place.id <= 6 ? "#c48354" : place.id <= 16 ? "#3a8b8c" : place.id <= 25 ? "#709e6b" : "#8f80ad";
        panel.append(el("circle", { cx: xs[columnIndex] + 9, cy: y - 3, r: 9, fill: categoryColor, class: "map-legend-number-bg" }));
        text(panel, xs[columnIndex] + 9, y, String(place.id), "map-legend-number", {
          "text-anchor": "middle",
          "font-size": place.id > 9 ? 7 : 8,
        });
        text(panel, xs[columnIndex] + 23, y, place.name, "map-legend-name");
      });
    });
    text(panel, 868, 670, "北向上  ·  區域比例依原圖保留", "map-legend-footnote");
  }

  function drawMapArt(places) {
    const art = document.getElementById("campus-illustration");
    if (!art) return;
    for (const child of [...art.children]) {
      if (child.id !== "campus-map-title" && child.id !== "campus-map-description") child.remove();
    }

    drawBackground(art);
    drawSports(art);

    for (const place of places) {
      if ([18, 20, 21, 22, 23, 24, 25].includes(place.id)) continue;
      if (place.id === 19) {
        drawPool(art, place);
        continue;
      }
      drawBuilding(art, place, place.id - 1);
    }

    for (const place of places) {
      if ([18, 20, 21, 22, 23, 24, 25].includes(place.id)) drawSmallFacility(art, place);
    }

    // Parking, shuttle and entrance symbols shown on the source plan.
    const parkingPins = [[70, 476], [424, 612], [743, 384], [785, 198]];
    for (const [x, y] of parkingPins) {
      rect(art, x - 11, y - 11, 22, 22, 7, "map-parking-pin");
      text(art, x, y + 4, "P", "map-parking-letter", { "text-anchor": "middle" });
    }
    rect(art, 472, 581, 32, 17, 8, "map-shuttle");
    text(art, 488, 593, "接駁", "map-shuttle-label", { "text-anchor": "middle" });

    drawLegend(art, places);
  }

  window.drawCampusMapArt = drawMapArt;
})();
