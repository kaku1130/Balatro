# Balatro

從 [共用導覽首頁](index.html) 開始瀏覽，預設顯示 Jokers。點選導覽列或漢堡選單會回到該頁頂端，並清除該頁的搜尋關鍵字與篩選條件。可使用瀏覽器的上一頁、下一頁，或直接開啟各分類 HTML。離線使用時，請將所有 HTML 和 assets/ 放在同一層，保留 assets/ 的子目錄。前往 Fandom 的外部連結需要網路。

## 目錄

| 路徑 | 內容 |
| --- | --- |
| assets/index/ | 共用首頁的導覽切換及內容區樣式 |
| assets/shared/ | 共用導覽列、搜尋、捲軸、版面樣式與共用圖片 |
| assets/頁名/ | 各頁專用的 images/、CSS 或瀏覽器 JavaScript |
| data/shared/navigation.json | 主導覽列和漢堡選單的名稱、順序及網址 |
| data/shared/pages.json | 各頁的輸出檔名、標題和 CSS、JavaScript 載入順序 |
| data/shared/header.html | 共用頁首範本 |
| data/頁名/content.html | 每頁內容與圖鑑插入位置 |
| data/頁名/catalog.json | Jokers、Tarot、Planet、Spectral、Vouchers 圖鑑資料，含保留配色與連結的 HTML 片段 |
| data/jokers/contents.json | 依 Joker 的 Wiki 網址對應卡片下方的英文介紹至 Trivia，未列 Trivia 的卡片保留正文與搭配說明 |
| scripts/build.cjs | 由 data/ 產生根目錄的 HTML |
| scripts/verify.cjs | 核對輸出、圖鑑數量、導覽連結、瀏覽器程式語法及本機資源 |

## 維護

請編輯 data/ 裡的來源檔。直接修改根目錄的 HTML 會在下次建置時被覆蓋。CSS、瀏覽器 JavaScript 和圖片可直接在 assets/ 修改。圖片檔名尾端的短碼用於區分同名圖片。

在專案根目錄使用 Node.js 執行下列指令。建置和驗證不需連網或安裝額外套件。

```sh
node scripts/build.cjs
node scripts/verify.cjs
```

資料來源為 [Balatro Wiki](https://balatrogame.fandom.com/wiki/Balatro_Wiki)。各頁頁尾保留原始來源與授權連結。
