# 🔍 画像ズームポップアップ

Webページの画像を右クリック一発で全画面ズーム表示するChrome拡張機能。

[English README](README.md)

![Chrome Web Store](https://img.shields.io/badge/Chrome-Extension-4285F4?logo=googlechrome&logoColor=white)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-green)
![License](https://img.shields.io/badge/License-MIT-blue)

---

## 機能

- **右クリック → 拡大表示** — コンテキストメニューから即座に起動
- **ホイールズーム** — マウスホイールでなめらかにズームイン/アウト
- **ドラッグパン** — 拡大時にドラッグで画像を移動
- **ツールバー操作** — `−` / `↺` / `+` ボタンでズーム調整・等倍リセット
- **ダウンロード** — 保存ボタンでそのままローカルに保存（クロスオリジン対応）
- **高解像度URL自動解決** — Google / Shopify / WordPress などのサムネイルURLから元画像を自動取得
- **キーボード対応** — `Esc` で閉じる

## スクリーンショット

![スクリーンショット](store/screenshot_01.png)

## インストール

### Chrome Web Store（推奨）

> *(公開後にリンクを追加)*

### 手動インストール（開発者向け）

1. このリポジトリをクローン
   ```bash
   git clone https://github.com/nakashun-mf/iEx_image-zoom.git
   ```
2. Chrome で `chrome://extensions` を開く
3. **デベロッパーモード** をオン
4. **パッケージ化されていない拡張機能を読み込む** → クローンしたフォルダを選択

## 使い方

1. 任意のWebページで画像を**右クリック**
2. **「🔍 画像を拡大表示」** をクリック
3. 全画面オーバーレイで画像が表示される

| 操作 | アクション |
|---|---|
| マウスホイール | ズームイン / ズームアウト |
| ドラッグ | 拡大中に画像を移動 |
| `↺` ボタン | 等倍にリセット |
| 保存ボタン | 画像をダウンロード |
| `Esc` / オーバーレイ外クリック | 閉じる |

## 権限

| 権限 | 用途 |
|---|---|
| `contextMenus` | 右クリックメニューへの項目追加 |
| `activeTab` | 右クリック操作時のみ、そのタブにUIを注入 |
| `scripting` | UIスクリプト・スタイルの動的注入 |
| `downloads` | クロスオリジン画像のダウンロード |

広範囲のホスト権限（`host_permissions`）は使用していません。

## プライバシー

ユーザーデータの収集・送信は一切行いません。すべての処理はブラウザ内のみで完結します。

→ [プライバシーポリシー](store/privacy-policy.html)

## ファイル構成

```
image-zoom-extension/
├── manifest.json         # 拡張機能設定（Manifest V3）
├── background.js         # Service Worker（コンテキストメニュー・注入処理）
├── content.js            # ズームUIの生成・操作
├── popup.css             # オーバーレイのスタイル
├── icon16.png
├── icon48.png
├── icon128.png
├── _locales/             # 多言語対応
│   ├── ja/messages.json
│   └── en/messages.json
└── store/                # Chrome Web Store 登録素材
    ├── screenshot_01.png
    ├── promo_440x280.png
    ├── description_ja.txt
    ├── description_en.txt
    ├── store_settings.txt
    └── privacy-policy.html
```

## ライセンス

MIT
