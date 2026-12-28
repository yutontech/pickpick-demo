# PickPick 預約系統 Demo

匹克球館線上預約系統的提案示意，由宇桐科技製作。

- 網址：https://pickpick-booking-demo.yutontech.com
- 純靜態網站，沒有後端；資料存在瀏覽器（localStorage），按畫面上方「重置」即可還原。
- 場地與價目取自公開頁面，會員、訂單與課程皆為範例資料，不會真的扣款。

## 檔案

- `index.html`：頁面骨架
- `data.js`、`front.js`、`admin.js`、`main.js`：範例資料、客人前台、店家後台、操作流程
- `app.css`：樣式
- `logo.png`、`*.jpg`：Logo 與場館照片
- `CNAME`：自訂網域設定，請勿刪除

更新 JS 或 CSS 後，請把 `index.html` 裡的 `?v=1` 一起加 1，避免瀏覽器讀到舊檔。
