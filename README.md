# ICPC Power Ranking

以隊名為 key，彙整多場 DOMjudge 成績，建立持續更新的競程隊伍戰力榜。

React + TypeScript + Vite，純靜態部署。沒有 API server、Elysia、資料庫、環境變數或第三方帳號依賴；Vercel 使用一般 Vite 專案設定即可。

## 開發

建議 Node.js 22+；使用 Bun 執行測試和選用的匯入腳本。

```sh
bun install --frozen-lockfile
bun run dev
```

```sh
bun test
bun run build
bun run preview
```

使用 Bun 管理依賴與執行指令，依賴由 `bun.lock` 鎖定。介面樣式透過 StyleX 編譯，主題與共用樣式位於 `src/styles/`。`src/reset.css` 提供全域瀏覽器重設與 Vite 的 CSS 輸出入口。

## 已收錄比賽

| 比賽                                                                                                      | 日期       | 隊數 | 題數 | 狀態 |
| --------------------------------------------------------------------------------------------------------- | ---------- | ---- | ---- | ---- |
| [NCPC 2026 決賽](https://ncpc.ntnu.edu.tw/ncpc2026php/NCPC_scorboard/ncpc2026_scoreboard_final.html)      | 2026-10-19 | 114  | 14   | 最終 |
| [TOPC 2026](https://web.archive.org/web/20260919040206/https://judge.icpc.tw/public)                      | 2026-09-19 | 178  | 12   | 最終 |
| [2026 ICPC 韓國初賽](https://static.icpckorea.net/2026/preliminary/scoreboard/)                           | 2026-10-17 | 213  | 11   | 最終 |
| [2026 ICPC 日本初賽](https://icpcsec.firebaseapp.com/standings/)                                          | 2026-07-03 | 353  | 10   | 最終 |
| [2026 ICPC 越南國家初賽（University）](https://icpc.vnoi.info/contest/icpc26_na/ranking/?tags=University) | 2026-11-08 | 265  | 13   | 最終 |
| [2026 ICPC 首爾區域賽](https://static.icpckorea.net/2026/regional/scoreboard/)                            | 2026-11-14 | 81   | 13   | 最終 |
| [2026 ICPC 印尼預賽（INC）](https://competition.binus.ac.id/inc/2026/)                                    | 2026-10-25 | 90   | 12   | 最終 |
| [2026 ICPC 雅加達區域賽](https://competition.binus.ac.id/contest/public)                                  | 2026-11-29 | 80   | 14   | 最終 |
| [2026 ICPC 橫濱區域賽](https://icpcsec.firebaseapp.com/standings/)                                        | 2026-12-06 | 61   | 13   | 最終 |
| [2026 ICPC 峴港區域賽](https://icpc.vnoi.info/contest/icpc/ranking/)                                    | 2026-12-11 | 136  | 13   | 最終 |
| [2026 ICPC 雲林區域賽](https://yunlin2026.icpc.tw/) | 2026-12-13 | 110 | 14 | 最終（戰力對照） |

雲林區域賽為最終站的戰力驗證，保留完整官方記分板，設定 `comparePrediction: true`。展開該場戰力對照即可查看賽前戰力分數、預測名次、實際對照名次及差距；預測與對照名次均限定有歷史戰力的參賽隊伍。無歷史紀錄的隊伍保留官方名次，戰力相關欄位留空。雲林站參與主戰力排行、隊伍歷史及學校指數的計算，記分板的預測戰力採用截至比賽前一日的比賽成績。

TOPC 採用指定的 Wayback 快照；雖然來源頁面仍顯示 preliminary，依專案擁有者指定視為最終成績。保留完整 178 隊、逐題 AC / 嘗試次數 / 時間，AC 總數為 635；每題 AC 數和所有隊伍的 20 分鐘罰時均已核對。學校英譯統一為中文，不自行合併標點或拼法不同的隊名。

## 匯入與持續更新

1. 開啟網站的「匯入記分板」，選擇完整 DOMjudge HTML、單場 Contest JSON，或完整 `rankings.json`。
2. 在預覽確認隊名、國別、比賽 ID、日期與賽站名稱。
3. 相同 ID 會取代該場比賽，避免重複計分。不同賽站或不同屆比賽請使用不同 ID。
4. 匯出完整 `rankings.json`，執行 `bun run publish-data ./rankings.json`，提交並推送到 Git。
5. Vercel 重新部署後，所有訪客就會看到新的正式資料。

匯入、國別、別名與參數修改只會存成目前瀏覽器的 localStorage 草稿，不會自動寫回 Git 或發布。草稿頁面會顯示提示；正式資料改版時，也會提醒本機草稿來自舊版。清除瀏覽器資料前，務必匯出備份。「回到正式資料」可清除草稿。多人後台或雲端自動發布需要另加儲存與認證，這版刻意保持靜態架構。

瀏覽器無法繞過來源網站 CORS，因此使用下載後的 HTML 或貼上完整原始碼，不提供不可靠的跨域 URL 抓取。上傳的 HTML 只經 parse5 解析，永不插入 DOM 或執行其中腳本。不同 DOMjudge 版本如果解析不完整，會報錯，請改用標準 JSON。

可選的 CLI 匯入方式：

```sh
bun run import-scoreboard ./topc.html \
  --id topc-2026 --name 'TOPC 2026' \
  --date 2026-09-19 --site '台灣 · TOPC' \
  --status final \
  --source 'https://web.archive.org/web/20260919040206/https://judge.icpc.tw/public'
```

腳本先驗證完整資料，再以原子方式寫入各個 JSON；支援拆檔清單與傳統完整備份。可用 `--output` 指向另一份既有資料。網址只作為來源註記，不會透過網路抓取。

## 正式資料拆檔

目前共 11 場、1681 筆隊伍成績，全部用於主戰力計算。正式資料按比賽存放在 `src/data/contests/`，避免每次更新都編輯大型的單一 JSON。`src/data/rankings.json` 僅保存共用設定、別名、國別及 `contestFiles` 清單；`index.ts` 由指令自動產生，供網站與測試共用。這是原始資料的組織方式調整，仍在網站啟動時載入全部比賽，不是按需下載。

瀏覽器的匯入／匯出格式仍是單一完整 Dataset JSON，不受拆檔影響。**請勿直接以匯出的備份覆蓋拆檔清單**，改用：

```sh
bun run publish-data ./rankings.json
```

指令會驗證備份、依比賽 ID 更新各場 JSON，並重新產生清單和匯入入口；同 ID 不重複新增。單場更新也可以直接編輯既有 `src/data/contests/<id>.json`。新增／移除比賽請使用指令同步清單與入口。舊檔案不自動刪除；不在清單內的檔案不會載入。

日本初賽使用官方 LiveSite 的公開 `feeds`，保存全部 353 隊、86 校、10 題，包含 7 隊零解；逐題 AC、嘗試次數、AC 時間與官方名次皆保留。總 AC 1237，各題 AC 數 `[345, 304, 223, 138, 141, 26, 38, 15, 5, 2]`，所有隊伍的 20 分鐘罰時均已核對。國別使用 `JP`；既有以隊名、學校與國別形成的身分 key 會避免跨校同名隊伍誤合併。站點難度可在比賽參數中人工校準，不因人數多自動加分。

越南國家初賽依使用者提供的 HTML 中 `window.RANKING_DATA`，只取 `University` 群組，排除高中組、虛擬、ghost 與取消資格的紀錄。保留該頁顯示的大學組名次與完整 265 隊、60 校、13 題，總 AC 938；以 AC 秒數向下取整至分鐘，逐隊核對 20 分鐘罰時。主辦公告列 263 隊大學隊伍，而 HTML 大學組列 265 隊，其中 7 隊零解、2 隊無提交；依指定榜單保留全部紀錄，不自行刪除零提交隊伍。可交叉核對[公開封存榜單](https://icpcvn.github.io/2026/national/scoreboard.html)。新匯入的越南站難度為未校準。

首爾區域賽使用官方公開 HTML 的 `publish-data` 快照（產生時間 2026-11-15），收錄完整 81 隊、50 校、13 題：韓國 74、日本 3、台灣 2、新加坡 1、泰國 1。原始總提交數保存在 `totalAttempts`，計分用 `attempts` 採計罰失敗次數加上 AC 那次，避免把不計罰提交算入 dirty。總 AC 339，各題 AC 數 `[9, 46, 26, 55, 38, 1, 54, 0, 18, 0, 78, 11, 3]`；所有罰時均核對。

首爾區域賽以「韓國 · 首爾」獨立收錄，不取代「韓國 · 國內初賽」。台大、陽明交大的學校名稱沿用既有中文名稱；來源的 `Hanbat National Unversity` 修正為 `Hanbat National University`，以銜接相同隊伍與學校。兩支台灣隊與 74 支韓國隊均可銜接既有成績，未猜測合併其他不同隊名。首爾站難度先留 `null`（未校準）；既有比賽難度不變。

印尼預賽採用 INC 2026 官方最終榜。原始榜單 General 85 隊、Supplementary 628 隊；依指定範圍只保留全部 General 85 隊與 Supplementary 前五名，共 90 隊、22 校、12 題。其餘 Supplementary 623 隊不寫入資料、不建立省略列，也不參與本站戰力百分位計算。兩組是同場同題，合併為一場比賽；每隊 `sourceGroup` 保留原分組，`rank` 保留組內名次，記分板會顯示分組，避免將兩組的第 1 名混淆。

Supplementary 保留 `pejuang travel hari rabu`、`Anchovy`、`Hopeless`、`sehari dihidup`、`Bersama Michael membangun negeri`。總 AC 368，各題 AC 數 `[88, 65, 0, 56, 10, 10, 35, 0, 23, 1, 17, 63]`，所有隊伍的 20 分鐘罰時均核對。難度係數先以 `1.00` 作為與 TOPC 相同的中性基準，屬保守人工設定，不宣稱兩場題目難度相同，也不因 Supplementary 只留前五而提高權重。這是印尼國內預賽，並非雅加達區域賽。

雅加達區域賽收錄 BINUS 官方最終榜的 80 隊、37 校、14 題，共 258 次 AC。台灣 8 隊的學校名稱沿用現有中文名稱，銜接各隊的既有戰績。逐隊核對 20 分鐘罰時。雅加達區域賽獨立計入戰）。

橫濱區域賽收錄官方 LiveSite 的 61 隊、42 校、13 題，共 323 次 AC。站點難度設為 `1.65`，保留官方名次並逐隊核對 20 分鐘罰時。台灣 5 隊的學校名稱沿用現有中文名稱，銜接各隊的既有戰績。[官方記分板快照](https://storage.googleapis.com/icpcsec/livesite-feeds/prod/standings.1796543209904.json)

峴港區域賽使用 VNOJ 官方記分板匯出的 CSV，收錄全部 136 隊、61 校、13 題，共 545 次 AC。保留官方名次與嘗試次數，AC 時間按榜單向下取整至分鐘。逐隊核對 20 分鐘罰時，各題 AC 數與官方記分板一致。國立成功大學和 Industrial University of Ho Chi Minh City 沿用既有校名，以銜接同隊戰績。東京大學 CCXX 標記為區域站冠軍。

## 排行榜分頁

隊伍戰力榜和學校戰力榜每頁 25 筆，提供頁碼、上一頁與下一頁，並顯示目前資料範圍。搜尋、切換國別／學校與清除篩選會回到第一頁；資料量縮減時頁碼自動調整至有效範圍。分頁只影響顯示，全體排名、學校最強六隊計分與台灣晉級看好名單仍以完整資料計算。學校的計分隊伍明細維持預設收合。

## 部署到 Vercel

將此目錄推送至自己的 Git repository，在 Vercel Import Project 選擇該 repository：

| 設定                  | 值              |
| --------------------- | --------------- |
| Framework             | Vite            |
| Install command       | `bun install --frozen-lockfile`        |
| Build command         | `bun run build` |
| Output directory      | `dist`          |
| Environment variables | 不需要          |

`vercel.json` 已設定 framework、build 與輸出目錄。此版沒有伺服器端功能，不依賴本機可寫磁碟。本次只完成本機專案與部署設定，未建立 Vercel deployment。

## 評分模型 v1.3：賽場表現優先

隊伍戰力為 0–100 分，預設 **80% 賽場表現 + 5% 跨站穩定度 + 15% 站點難度**。跨站穩定度獨立顯示，最多只占 5%。難度取剩餘比例。單站隊伍不因缺少多站紀錄而少拿戰力分。Dirty 不再是獨立得分項，只用於同題數隊伍的微調。

### 1. 賽場表現與 Dirty

依每場解題數降序、罰時升序比較全部隊伍（包含外國隊），同分同罰時採平均位置。位置從 0 開始。

```text
P₀ = 1 - ICPC 平均位置 / (N - 1)
D = 曾答錯才 AC 的題數 / AC 題數
H = 解題數更多的隊數
M = 同解題數隊數
P_D = 1 - [H + (M - 1) × D] / (N - 1)
P = 0.9 × P₀ + 0.1 × P_D
Q = P²
```

P₀ 與 P_D 都位於相同題數群組的名次區間，故 **同場多解題必定有更高 Q**；dirty 僅在同題數時占微調比例 10%，罰時名次仍占 90%。同題數只有一隊時直接採 P₀，不受 dirty 影響。單隊比賽 P = 0.5，零解 Q = 0。

D 只計 AC 題的嘗試次數，未解題的錯誤不計。零解或 AC 嘗試次數缺漏時顯示未知，微調暫用 D = 0.5；不視為零失誤。表格 Dirty 總覽仍按已知 AC 題數加權。

### 2. 多站穩定度

同站先平均各場 Q，再讓各站等權；同站重複參賽不增加站數或該站票數。賽站名稱依 NFKC、空白與英文大小寫正規化，同站跨屆請用相同名稱。

```text
Q_s = mean(同站各場 Q)
Performance = mean_s(Q_s)
Stable = 多站時 max(0, mean_s(Q_s) - population_std_s(Q_s))，單站時為 0
```

只有一站時顯示「待驗證」。兩站時 Stable 等於較弱一站的 Q_s。未參賽的站不視為敗場。

### 3. 站點難度

每場 `difficulty` 可設 0.5–2，中性為 1；留空 `null` 為未校準，計分暫用 1。係數需依題目、共同參賽隊伍等資料人工校準，不由參賽規模猜測難度。

```text
Difficulty = mean_站(mean_場[Q × difficulty / 2])
```

同樣表現在難站取得較高難度分；零解不因參加難站而得分。匯入、編輯與 CLI 的 `--difficulty` 皆支援此欄位。

### 4. 綜合戰力

```text
α = settings.performanceWeight / 100，預設 0.80
β = settings.stabilityWeight / 100，預設 0.05
γ = 1 - α - β，預設 0.15
戰力 = 100 × [α × Performance + β × Stable + γ × Difficulty]
```

只有一站時，若啟用 β，會改用 α′ = α + β、β′ = 0；難度權重不變。因此單站與同樣水準、難度的穩定多站隊伍得分相同。穩定度仍顯示「待驗證」，不會冒充已驗證的跨站表現。

隊伍明細顯示各項貢獻、原始名次百分位、微調後百分位與逐場資料。資料條仍為 `min(站數 / 3, 1) × dirty 資料完整場次 / 總場次`，是資料覆蓋指標，不是機率。

日期僅用於紀錄及最新隊伍資訊判定，不做時間衰減。

### 亞太決賽受邀與晉級預測

依亞太賽制 D1 與 D3(3)，區域站冠軍受邀，奪冠學校只列冠軍隊。另依完整台灣戰力榜選出 **10 支預測隊伍**，未奪冠學校每校最多 2 隊。無學校資料者待確認後納入，候選不足時顯示實際隊數。搜尋與篩選只影響戰力榜的顯示。[亞太賽制 2026–2027](https://icpc.jp/apac/2026-27/rulenew/)

單場 JSON 可在官方區域站冠軍的成績加上 `apacRegionalChampion: true`。名單依已標記為 `final` 的區域站成績認定受邀隊伍。

### 學校戰力指數排名

僅收錄有學校資料的台灣隊伍，按學校分組，取每校最強六隊，依 **70% 平均戰力 + 20% 最高戰力 + 10% 最低戰力** 計算學校指數，兼顧整體深度、頂尖表現與主力下限。不足六隊時按現有隊伍計算並標示資料未滿，不以零分補齊。學校名稱做 NFKC、空白、台／臺與英文大小寫正規化，不猜測縮寫是否同校。

學校榜主表列出指數、平均／最高／最低戰力、全校隊伍數與主力參賽站數；最多六支計分隊伍預設收合，點選「查看 N 隊」才展開。第七隊以後不參與指數；更新比賽、別名、國別、難度或權重後，隊伍榜與學校榜同步重算。可搜尋學校、清除篩選，或點選主力隊伍開啟明細。

### 舊備份與草稿

正式資料為 `version: 6`，`settings` 包含 `performanceWeight` 與 `stabilityWeight`。讀入 v1 / v2 / v3 / v4 / v5 備份與舊草稿時保留比賽成績、別名、國別與站點難度，套用新的 80% / 5% / 15% 權重。移除舊評分參數與已停用的名單欄位；匯出使用 v6 格式。

## 隊伍身分

隊名經 NFKC、首尾空白及連續空白正規化，保留大小寫與標點。相同 key 跨場累積。別名僅在確認相同隊伍時手動設定；會拒絕循環及同場兩個隊伍被合併的情況。

跨年同名、成員變更不會自動辨識。必要時為不同隊伍使用不同名稱，或未來加上 season / roster。TOPC 和 NCPC 中像空白與底線不同的隊名，未經確認不自動合併。

## 資料格式

正式資料為 `Dataset`（`version: 6`、`contests`、`aliases`、`countries`、`settings`）。單場匯入可直接使用 `Contest`：

```json
{
  "id": "example-2026",
  "name": "Example Contest",
  "date": "2026-11-05",
  "site": "Taiwan",
  "difficulty": null,
  "problemCount": 1,
  "source": "https://example.com/scoreboard",
  "status": "final",
  "results": [
    {
      "team": "ExampleTeam",
      "affiliation": "國立成功大學",
      "country": "TW",
      "rank": 1,
      "solved": 1,
      "penalty": 40,
      "problems": [{ "label": "A", "solved": true, "attempts": 2, "time": 20 }]
    }
  ]
}
```

`country` 可為 `TW` / `OTHER` / `UNKNOWN`。`attempts` 為含 AC 那次的嘗試總次數；不知道時用 `null`。`time` 是 AC 的比賽經過分鐘，未知或未解時 `null`。可用空的 `problems` 陣列表示只有總成績；dirty 會顯示未知。其餘情況逐題數須等於 `problemCount` 且與總解題數吻合。

## 專案結構

### 檔案

- `src/App.tsx`：排行、逐題記分板、設定與隊伍明細。
- `src/ImportDialog.tsx`：上傳、解析預覽與同場取代。
- `src/store.ts`：正式資料、本機草稿、備份匯出。
- `src/data/rankings.json`：共用設定、別名、國別與比賽檔案清單。
- `src/data/contests/*.json`：每場完整成績各存一檔。
- `src/data/index.ts`：由 `publish-data` 產生的靜態匯入入口。
- `shared/parser.ts`：DOMjudge HTML 解析，兼容 `scoretn/scorenc/scorett` 與舊版 class。
- `shared/ranking.ts`：賽場表現、多站穩定度、站點難度與隊伍戰力。
- `shared/schools.ts`：各校最強六隊、平均與極值加權及學校排名。
- `src/Schools.tsx`：學校戰力榜、搜尋與主力隊伍明細入口。
- `shared/highlights.ts`：台灣區域站冠軍受邀隊伍及另選 10 隊的晉級預測。
- `shared/validation.ts`：資料、重複隊名、別名循環與參數驗證。
- `scripts/import-scoreboard.ts`：選用的本機 CLI。
- `tests/`：解析、評分、重複匯入及正式資料一致性測試。

黑暗希臘神話主題採用深莓灰底色與鮮血紅重點色。共用色彩和字體定義於 `src/styles/theme.stylex.ts`，排行首頁的日蝕神殿背景位於 `public/olympus-eclipse-crimson.webp`。

### 記分板按需展開

切換比賽記分板頁面時僅建立比賽摘要。展開指定比賽後才動態載入表格元件、排序該場成績並建立逐題內容，載入時顯示提示與旋轉圖示；每頁顯示 25 隊，收合時卸載表格，再展開會回到第一頁。完整成績仍在啟動時載入，供全站戰力計算、編輯與備份使用。
