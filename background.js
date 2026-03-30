// 拡張機能インストール時に右クリックメニューを登録
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "zoomImage",
    title: chrome.i18n.getMessage("menuItemTitle"),
    contexts: ["image"]
  });
});

/**
 * 画像URLから解像度制限パラメータを除去して高解像度URLを返す
 * 変化がなければ null を返す
 */
function resolveHighResUrl(srcUrl) {
  // http(s):// 以外のスキームは処理しない
  if (!srcUrl.startsWith("https://") && !srcUrl.startsWith("http://")) {
    return null;
  }

  try {
    const url = new URL(srcUrl);

    // クエリパラメータ除去
    const sizeParams = [
      "w","h","width","height","size","s","resize","fit",
      "maxwidth","maxheight","imwidth","imheight",
      "wid","hei","scale","quality","q","dpr"
    ];
    sizeParams.forEach(p => url.searchParams.delete(p));

    // パス内のサイズ指定パターン除去
    let path = url.pathname;

    // Google: /=s200 → /=s0、/=s200-c → /=s0-c
    path = path.replace(/=s\d+(-[a-z])?$/, "=s0$1");

    // Shopify: image_100x100.jpg → image.jpg
    path = path.replace(/_\d+x\d+(\.[a-zA-Z]+)$/, "$1");
    path = path.replace(/_\d+x(\.[a-zA-Z]+)$/, "$1");
    path = path.replace(/_x\d+(\.[a-zA-Z]+)$/, "$1");

    // WordPress: image-300x200.jpg → image.jpg
    path = path.replace(/-\d+x\d+(\.[a-zA-Z]+)$/, "$1");

    url.pathname = path;
    const result = url.toString();
    return result !== srcUrl ? result : null;
  } catch (e) {
    return null;
  }
}

// 右クリックメニューがクリックされたときの処理
// activeTab 権限により、ユーザーが右クリックした瞬間にそのタブへのアクセスが許可される。
// content_scripts による常時注入はせず、必要なときだけ動的注入する。
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === "zoomImage" && info.srcUrl) {
    const highResUrl = resolveHighResUrl(info.srcUrl);
    const payload = {
      action: "showZoomPopup",
      imageUrl: info.srcUrl,
      highResUrl: highResUrl   // nullなら元URLをそのまま使う
    };

    try {
      // 同じページで2回目以降はすでに注入済みなのでそのまま送信
      await chrome.tabs.sendMessage(tab.id, payload);
    } catch (e) {
      // 初回: スクリプトとスタイルを注入してから送信
      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["content.js"] });
      await chrome.scripting.insertCSS({ target: { tabId: tab.id }, files: ["popup.css"] });
      await chrome.tabs.sendMessage(tab.id, payload);
    }
  }
});

/**
 * MIMEタイプから拡張子を返す（ドット付き）
 * 不明な場合は空文字列を返す
 */
function mimeToExt(mimeType) {
  const map = {
    "image/jpeg":    ".jpg",
    "image/jpg":     ".jpg",
    "image/png":     ".png",
    "image/gif":     ".gif",
    "image/webp":    ".webp",
    "image/svg+xml": ".svg",
    "image/bmp":     ".bmp",
    "image/tiff":    ".tiff",
    "image/avif":    ".avif",
    "image/heic":    ".heic",
    "image/heif":    ".heif",
  };
  const base = mimeType.split(";")[0].trim().toLowerCase();
  return map[base] || "";
}

/**
 * ファイル名に拡張子がなければ HEAD リクエストで Content-Type を取得し、
 * 拡張子を補ってからダウンロードする
 */
async function downloadWithExtension(url, filename) {
  let finalFilename = filename;

  if (!/\.[a-zA-Z]{2,5}$/.test(filename)) {
    try {
      const res = await fetch(url, { method: "HEAD" });
      const contentType = res.headers.get("Content-Type") || "";
      const ext = mimeToExt(contentType);
      if (ext) finalFilename = filename + ext;
    } catch (e) {
      // フォールバック: 拡張子なしのままダウンロード
    }
  }

  chrome.downloads.download({
    url,
    filename: finalFilename,
    saveAs: false
  });
}

// content.js からのダウンロードリクエストを処理
// （クロスオリジン画像を chrome.downloads API 経由でダウンロードする）
chrome.runtime.onMessage.addListener((message) => {
  if (message.action === "downloadImage") {
    downloadWithExtension(message.url, message.filename);
  }
});
