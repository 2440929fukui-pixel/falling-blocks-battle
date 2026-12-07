# SUBSET SLAYER（数I・数A 集合サバイバル対戦）

## セットアップ＆デプロイ手順

1. Node.js (v18以上推奨) をインストールした状態で、このフォルダをターミナルで開きます。
2. 依存パッケージをインストールします:
   ```bash
   npm install
   ```
3. ローカル環境でテストする場合:
   ```bash
   npm run dev
   ```
   表示されたURL（例: http://localhost:8787 ）をブラウザで開きます。
4. Cloudflare にログインしてデプロイ（サイト化）します:
   ```bash
   npx wrangler login
   npm run deploy
   ```
   デプロイ完了後に表示される `https://subset-slayer.<あなたのサブドメイン>.workers.dev` にアクセスすれば誰でも遊べます！
