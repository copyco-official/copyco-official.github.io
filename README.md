# 副本商行 Copy Co. 網站（線上預覽版）

這是線上預覽的完整檔案，已包含 47 個生活習慣選項（可複選、至少 1 項）。中文字型為宙黑體（ZevHeiTC，可變字重 250–700，只收錄網站用到的字）。

- 打開方式：在這個資料夾執行 `python3 -m http.server 8000`，再用瀏覽器開 http://localhost:8000/index.html
  - 預設為直式 1080×1920；網址加 `?landscape` 可看橫式 1920×1080。
  - 直接雙擊 index.html 可能因瀏覽器安全限制無法運作，請用上面的方式。
- 後端是在瀏覽器內模擬的（backend.js），不需要伺服器、不需要網路。
- 這份不是含正式伺服器與自動測試的完整原始專案（COPY-CO-site.zip 原始碼版）。
- apply_habits.py：把同樣的 47 項修改套用到另一份預覽檔的腳本。

## 2026.12.17 共用設定更新
- 標語只用英文 YOUR DATA IS OUR BUSINESS.；品牌五色（#000、#00D200、#5A5A5A、#AAAAAA、#FFF）。
- 客服專線、營業時間、製造商、版權、產品標示、商品注意事項、資料成分、足跡構成、足跡分級規範：內容集中在 assets/brandinfo.js。
- 20 組新條碼（Code 128）已更新於 backend.js 與 barcodes/。
- 收據與數位收據不再印網址（QR 仍可掃描查詢）。
- 2026.12.17 起中文字型改用宙黑體：粗 700／中 350（內文）／細 250。新增文字後，需用原始 ZevHeiTC-N-VF.otf 重新產生 assets/ZevHeiTC-VF.woff2。
- 人物內容：CC-A001 林宇綸已上架（backend.js 內 CC-A001 內容、media/products/CC-A001.png 照片、copies/CC-A001.html 完整網頁資訊，解鎖與副本查詢時顯示）。之後的人物照同樣方式加入。

## 2026.12.17 視覺 v2（展場直式、黑／螢光綠、方塊小人）
- 展場螢幕：32 吋直式，1080×1920（約 42×71 cm）。index.html 會等比縮放；4K 直式螢幕同樣適用。
- assets/kiosk-v2.css：全部新視覺，載入於 kiosk.css 之後；拿掉 kiosk.html 裡那一行就會回到舊版配色。
- assets/man.js：小人元件。尺寸取自主視覺 SVG；`Man.svg(姿勢)`、`Man.scene(情境)`、`Man.crowd(欄,列)`、`Man.mosaic(亮的格子)`、`Man.morph()`。要加新動作，在 POSE 加角度即可。
- 小人由 48 格組成：47 項生活習慣各點亮一格，最後一格固定留空（仍未知）。
- assets/copy-dark.css：人物完整頁在展場的黑底樣式；copies/ 原檔沒有改，手機查詢頁維持原樣。
- 英文字型改用 Google Sans Flex（assets/GoogleSansFlex-wdth.woff2，OFL 授權），標題使用加寬字幅。
- 傳單券改為 0／1／2 三個大按鈕，觸控螢幕不需要鍵盤。
- 品牌影片：放入 media/brand-film.mp4 就會取代小人動畫。
- 模擬掃描已移除；掃描器設定成掃完自動送出 Enter。
- 待機小人：綠底黑人連續右滑。速度在 assets/kiosk-v2.css 的 `.run{animation:slideR 2.3s}`，數字越小越快；底部長條是 `ribR 40s`。

## 2026.12.17 視覺 v3（乾淨、留白、細字細線）
- assets/kiosk-v3.css 載入在 v2 之後；移除 kiosk.html 那一行即回到 v2。
- 待機：黑底、大型綠色小人連續往右滑。速度是 `.lane` 的 `2.3s`，數字越小越快。
- 手機：index.html 偵測到手機會直接用手機版面（不再縮放 1080×1920）；掃描步驟改成點「選這一位」。
- 現場以滑鼠操作：使用系統預設游標；「開始購物」靠近時逐字亮起，感應範圍是 kiosk.js `near()` 裡的 110（px）。

## 2026.12.17 展場收據、立體人物、單一語言
- **展場開啟**：Mac 點兩下「啟動展場_Mac.command」，Windows 點兩下「啟動展場_Windows.bat」（不用另外安裝東西；有 Chrome 用 Chrome，沒有就用內建的 Edge；要先把 zip 解壓縮）。會全螢幕開啟 Chrome，收據直接送到「系統預設印表機」，不跳列印視窗。Mac 第一次會被擋，請按右鍵 →「打開」。結束按 Cmd+Q（Windows 為 Alt+F4）。
- **展出前要改的設定**只有 assets/site-config.js：`siteUrl` 填網站公開網址（收據 QR 會連到「網址/lookup.html」）；`paperMm` 填收據紙寬 58 或 80。印表機驅動的紙張也要選同樣寬度，邊界設 0。
- 收據版面在 assets/receipt.js（取自 新版收據.svg 外框），日期、序號、金額、QR 會自動帶入。
- 收據序號從 0001 起算、存在展場電腦的瀏覽器；開展前用 `index.html?resetcount` 歸零一次。
- lookup.html：手機掃收據 QR 後輸入序號看完整副本。目前所有習慣、條碼、序號都對應一號人物 CC-A001。
- 立體壓克力人物：純 HTML／CSS（assets/figure3d.css、figure3d.js；單獨展示頁是「人物3D展示.html」）。直立、像展示轉盤往同一方向轉、12 秒一圈、滑鼠移上去暫停；大小改 `--size`，`7cm` 就是實物大小。
- 分析頁（解鎖後與手機查詢頁）：assets/dossier.js 版面、dossier.css 樣式、dossier-data.js 內容。新增人物照同樣欄位加一份即可。
- 結帳前被遮住的連貫檔案：assets/teaser.js，`{7}` 代表遮住 7 個字；被遮的原文不會出現在程式裡。
- 點線面：往下捲動時變化，總長度是 kiosk-v3.css `.pls{height:560vh}`，數字越大變化越慢。
- 網站只有一個版本（沒有英文切換）；資料成分、足跡構成等以中文在前、英文在後並列。紙本折扣券已移除。
- 收據機 芯燁 XP-Q90EC：先裝原廠 Windows 驅動並設為「預設印表機」；紙張選 58mm 寬、邊界 0、縮放 100%。Windows 設定要關掉「讓 Windows 管理我的預設印表機」，否則預設印表機可能自己換掉。
- 中英並列：中文在前、英文小字在後。介面文字來自 backend.js 字典，分析頁的英文對照在 assets/teaser.js 的 `CCEN`。
- 收據在按下「確認結帳」時列印，畫面同時播放出紙動畫（速度是 kiosk-v3.css `.paper.go` 的 5.6s）。
- 網站公開網址設為 https://copy.co（assets/site-config.js 的 `siteUrl`）；整個資料夾要放到這個網址，收據 QR 才打得開。
- 標誌：media/brand/logo-{g,w,k}.svg 為中英並列標準字（綠／白／黑），取自 1214專題標準字.svg 的左對齊版。
- 開場動畫 12 秒（backend.js `videoSeconds`）；拍好影片後存成 media/brand-film.mp4，就會自動取代動畫並完整播到結束；三句文案是 `kiosk.video.line1～3`，每一幕的時間在 kiosk.js `at`。
- 感謝光臨與回首頁的換頁是柔和交疊，速度在 kiosk-v3.css 的 `vtout`、`vtin`；感謝畫面停留 7 秒（kiosk.js `ended`）。
- 會員制：「開始之前」同意後輸入英文暱稱（A–Z、最多 10 字、CC Sans、螢幕小鍵盤），印在收據店名下方。暱稱只放在記憶體，不存檔，體驗結束就清除。

## v35 字體規範併入（取自 1221 版）
- 新增 assets/kiosk-v4.css（Figma 網頁準則）、type-tokens.css（字體規範 V1.0）、type-system.css／type-system.js（依字級自動套用規範）；kiosk.html 已載入。
- 宙黑體換成含字寬軸（wdth 100–125）的 woff2；app.css、kiosk.css、intro.html 的 @font-face 加上 font-stretch:100% 125%。
- 商品頁「HOT 熱銷」爆炸貼不套用寬字（kiosk-v3.css 最後幾行）。
- 只併入字體與規範；1221 版的其他內容（舊人物資料、舊開場動畫、客服電話等）沒有帶進來。

## v36
- 客服專線改為 02-5207-6520（backend.js 的數位收據頁尾、brandinfo.js、about.js）。
- 宙黑體 woff2 用 ZevHeiTC-N-VF.otf 重新輸出：收錄全站用到的字（2013 字，含全形標點與英數），字重 250–700、字寬 100–125、IDSP 固定 10。
- 之後新增文字，在網站資料夾執行：`python3 make_font.py . assets/ZevHeiTC-VF.woff2 assets/ZevHeiTC-VF.woff2`（需要 fonttools、brotli；make_font.py 裡的 otf 路徑改成你電腦上的檔案位置）。


## 展場用 GitHub 網址（門市模式）
- 展場螢幕開：https://copyco-official.github.io/store/ → 完整體驗（暱稱、交易須知、條碼槍、優惠、結帳、印收據）。
- 觀眾手機掃 QR 開的一般網址仍是公開版：只看品牌理念、商品製程、商品型錄（試閱版）、收據序號查詢。
- 用「啟動展場_線上版_Windows.bat」（或 Mac 版）開啟：全螢幕＋不跳列印視窗，收據直接送到預設印表機。需要網路。
- 沒網路時改用原本的「啟動展場_Windows.bat」（開本機檔案，離線也能用）。

## v140 展場開機步驟（掃描 → 結帳 → 印收據）
1. 收據機 XP-Q90EC：裝原廠 Windows 驅動 → 設為「預設印表機」→ 紙張 58mm、邊界 0、縮放 100%。Windows 設定關掉「讓 Windows 管理我的預設印表機」。
2. 條碼槍：USB 插上即可（鍵盤模式），設定成掃完自動送出 Enter。
3. 第一次：點兩下 SETUP_Print_Windows.bat → 跳出列印視窗 → 印表機選 XP-Q90EC、邊界「無」、取消「頁首和頁尾」、勾「背景圖形」→ 列印。Chrome 會記住，之後不再跳視窗。
4. 開展：有網路點「啟動展場_線上版_Windows.bat」（開 https://copyco-official.github.io/store/）；沒網路點「啟動展場_離線版_Windows.bat」（開本機檔案）。兩者都會全螢幕並直接送到預設印表機。
5. 每天開展前收據序號歸零（可省略）：網址加 ?resetcount 開一次。
6. 結束：Alt+F4（Mac 為 Cmd+Q）。
