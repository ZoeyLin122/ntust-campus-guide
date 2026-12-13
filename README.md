# 國立臺灣科技大學校園導覽

純 HTML、CSS、JavaScript 靜態網站。直接開啟 `index.html` 即可瀏覽，不需安裝套件、後端或建置流程。地圖改以 SVG 繪製成俯視 2D 插畫，採柔和色彩與圓角建築造型；建築和點擊區共用同一組座標。

## 檔案

- `index.html`：頁面結構與資訊卡。
- `styles.css`：桌機、手機、鍵盤焦點及資訊卡樣式。
- `map-art.js`：2D 地圖插畫；道路、綠地、建築、運動空間、地標和文字圖例。
- `app.js`：地圖點擊區、文字圖例、縮放與資訊卡互動。
- `buildings.js`：建築／設施名稱、官方圖說、來源連結與點擊區座標。

## 替換平面圖

目前網站以 SVG 在 `map-art.js` 繪製俯視 2D 地圖。若要替換或修正平面圖，先依官方新版資料更新 `map-art.js` 的道路、建築與設施，再按下方方式更新座標；若圖面比例改變，也要同步修改 `buildings.js` 的 `window.CAMPUS_MAP` 寬高與 `index.html` 兩個 SVG 的 `viewBox`。

## 修正建築名稱或點擊區

開啟 `buildings.js`，找到對應圖例編號：

- 修改 `name` 可更新顯示名稱。
- 修改 `description` 或 `units` 可更新資訊卡內容。
- `area.type: "polygon"` 使用 `points: [[x, y], ...]` 編輯建築外框。
- `area.type: "circle"` 使用 `cx`、`cy`、`r` 編輯小型設施的圖上編號點位。
- 座標以插畫左上角為原點，對應 `viewBox` 的 `1222 × 720` 座標系。建物造型會從同一個 `area` 座標繪製，縮放時插畫與點擊區同步縮放。
- 若名稱或位置無法從新圖確認，請將 `name` 設為「待確認」，並把 `areaStatus` 設為「待確認」；沒有可核對的位置時，先不要新增猜測座標。

道路、運動場地、綠地、附近地標與地圖圖例文字可直接在 `map-art.js` 調整。

## 更新官方介紹與來源

在 `buildings.js` 編輯 `description` 和 `units`。資訊卡目前會連到校方的[校內配置圖文字說明](https://www.ntust.edu.tw/p/404-1000-88778.php?Lang=zh-tw)及[官方校內配置圖](https://www.ntust.edu.tw/p/412-1000-102.php?Lang=zh-tw)。若有新的官方頁面，請同步更新 `window.CAMPUS_MAP` 中的 `textSource` 或 `imageSource`。

## 官方資料

- [國立臺灣科技大學：校內配置圖](https://www.ntust.edu.tw/p/412-1000-102.php?Lang=zh-tw)
- [國立臺灣科技大學：校內配置圖文字說明](https://www.ntust.edu.tw/p/404-1000-88778.php?Lang=zh-tw)

網站只使用官方平面圖和圖說中可核對的名稱、單位與設施資訊；未列出的樓層、用途及其他細節未加入。
