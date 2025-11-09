# aichat-serverless

本專案是部署於 Cloudflare Workers(Cloudflare Workers) 的 GraphQL(GraphQL) 代理，用於服務 YiDeng AI 聊天前端。它負責：

- 處理來自前端的 GraphQL `ask` 查詢。
- 轉發使用者問題與歷史訊息到 DeepSeek API(DeepSeek API)。
- 將 AI 回覆重新包裝成 GraphQL 回應，並附帶 CORS 標頭。

## 📁 專案結構 (Project Structure)
```
aichat-serverless/
├─ src/index.ts        # Worker 入口，含 GraphQL 驗證與 DeepSeek 轉發
├─ wrangler.toml       # Wrangler 設定與部署參數
├─ package.json        # Script 與開發依賴
└─ tsconfig.json       # TypeScript 設定
```

## ⚙️ 開發流程 (Local Development)
1. 安裝依賴
   ```bash
   npm install
   ```
2. 設定本地環境變量  
   - 在 Cloudflare Dashboard 建立 Worker 時，需設定 `DEEPSEEK_API_KEY` 為 Secret。  
   - 若想在本地測試，可使用 `wrangler secret put DEEPSEEK_API_KEY`。
3. 啟動開發伺服器
   ```bash
   npm run dev
   ```
   `wrangler dev` 會啟動本地端口，供前端測試。

## 🚀 部署 (Deploy)
1. 將此專案推送到 GitHub(GitHub)。
2. 在 Cloudflare Workers 控制台建立新 Worker，選擇「連線到 Git(Connect to Git)」並綁定該儲存庫。
3. 在 `Settings -> Variables -> Secrets` 中新增 `DEEPSEEK_API_KEY`。
4. Cloudflare 會在每次推送到選定分支時自動部署。
   - 或在本機執行 `npm run deploy` 進行手動部署。

## 🔐 環境變量 (Environment Variables)
| 名稱 | 類型 | 說明 |
| --- | --- | --- |
| `DEEPSEEK_API_KEY` | Secret | DeepSeek API 的金鑰，用於呼叫 `https://api.deepseek.com/v1/chat/completions`。 |

## ✅ 驗證事項 (Verification Checklist)
- `npm run typecheck` 應通過。
- 以 `wrangler dev` 啟動後，可使用 `curl` 或前端發送 GraphQL `ask` 查詢，並取得 DeepSeek 回覆。
- 確認回應含 CORS 標頭，確保前端可在瀏覽器環境存取。

Enjoy building! 🎉
