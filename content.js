chrome.runtime.onMessage.addListener((message) => {
  if (message.action === "showZoomPopup") {
    showImagePopup(message.imageUrl, message.highResUrl || null);
  }
});

function showImagePopup(originalUrl, highResUrl) {
  const existing = document.getElementById("img-zoom-overlay");
  if (existing) existing.remove();

  const overlay = document.createElement("div");
  overlay.id = "img-zoom-overlay";

  // ツールバー
  const toolbar = document.createElement("div");
  toolbar.className = "img-zoom-toolbar";

  const zoomOutBtn = makeBtn("−", "縮小");
  const resetBtn   = makeBtn("↺", "サイズをリセット");
  const zoomInBtn  = makeBtn("+", "拡大");

  const downloadBtn = document.createElement("button");
  downloadBtn.className = "img-zoom-btn img-zoom-download";
  downloadBtn.title = "画像をダウンロード";
  downloadBtn.innerHTML =
    '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"' +
    ' fill="none" stroke="currentColor" stroke-width="2.5"' +
    ' stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>' +
    '<polyline points="7 10 12 15 17 10"/>' +
    '<line x1="12" y1="15" x2="12" y2="3"/>' +
    '</svg><span>保存</span>';

  const closeBtn = makeBtn("✕", "閉じる（Escキー）");
  closeBtn.classList.add("img-zoom-close-btn");

  const spacer = document.createElement("div");
  spacer.style.flex = "1";

  toolbar.appendChild(zoomOutBtn);
  toolbar.appendChild(resetBtn);
  toolbar.appendChild(zoomInBtn);
  toolbar.appendChild(downloadBtn);
  toolbar.appendChild(spacer);
  toolbar.appendChild(closeBtn);

  // キャンバス（スクロール可能エリア）
  const canvas = document.createElement("div");
  canvas.className = "img-zoom-canvas";

  const spinner = document.createElement("div");
  spinner.className = "img-zoom-spinner";
  canvas.appendChild(spinner);

  const imgWrapper = document.createElement("div");
  imgWrapper.className = "img-zoom-wrapper";

  const img = document.createElement("img");
  img.className = "img-zoom-image";
  img.alt = "拡大画像";

  imgWrapper.appendChild(img);
  canvas.appendChild(imgWrapper);
  overlay.appendChild(toolbar);
  overlay.appendChild(canvas);
  document.body.appendChild(overlay);

  // ===== ズーム＆パン管理 =====
  let scale = 1;
  const STEP = 0.25, MIN = 0.25, MAX = 8;
  const PAD = 60; // 端の余白（px）

  /**
   * スケールを適用し、キャンバスのpaddingを動的に計算して
   * 全方向（上下左右）にスクロールできるようにする
   */
  function applyScale(animate) {
    img.style.transition = animate !== false ? "transform 0.15s ease" : "none";
    img.style.transform = "scale(" + scale + ")";
    imgWrapper.style.cursor = scale > 1 ? "grab" : "default";

    // 画像の自然サイズ × スケール = 実際の表示サイズ
    const scaledW = img.naturalWidth  * scale;
    const scaledH = img.naturalHeight * scale;
    const canvasW = canvas.clientWidth;
    const canvasH = canvas.clientHeight;

    // 画像が小さい場合は中央寄せ、大きい場合はスクロール余白確保
    const padTB = Math.max(PAD, (canvasH - scaledH) / 2); // top / bottom
    const padLR = Math.max(PAD, (canvasW - scaledW) / 2); // left / right

    canvas.style.padding = padTB + "px " + padLR + "px";
  }

  zoomInBtn.addEventListener("click",  () => { scale = Math.min(scale + STEP, MAX); applyScale(); });
  zoomOutBtn.addEventListener("click", () => { scale = Math.max(scale - STEP, MIN); applyScale(); });
  resetBtn.addEventListener("click",   () => {
    scale = 1;
    applyScale();
    canvas.scrollLeft = 0;
    canvas.scrollTop  = 0;
  });

  // ホイールズーム（RAF でスロットリング）
  let wheelRafId = null;
  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    const direction = e.deltaY < 0 ? 1 : -1;
    if (wheelRafId !== null) return;
    wheelRafId = requestAnimationFrame(() => {
      scale = direction > 0
        ? Math.min(scale + STEP, MAX)
        : Math.max(scale - STEP, MIN);
      applyScale(false);
      wheelRafId = null;
    });
  }, { passive: false });

  // ドラッグでパン
  let isDragging = false, dragStartX = 0, dragStartY = 0, scrollStartX = 0, scrollStartY = 0;

  imgWrapper.addEventListener("mousedown", (e) => {
    if (scale <= 1) return;
    e.preventDefault();
    isDragging = true;
    dragStartX = e.clientX; dragStartY = e.clientY;
    scrollStartX = canvas.scrollLeft; scrollStartY = canvas.scrollTop;
    imgWrapper.style.cursor = "grabbing";
  });

  // document リスナーは参照を保持しておき、クローズ時に削除する
  function onMouseMove(e) {
    if (!isDragging) return;
    canvas.scrollLeft = scrollStartX - (e.clientX - dragStartX);
    canvas.scrollTop  = scrollStartY - (e.clientY - dragStartY);
  }

  function onMouseUp() {
    if (!isDragging) return;
    isDragging = false;
    imgWrapper.style.cursor = scale > 1 ? "grab" : "default";
  }

  document.addEventListener("mousemove", onMouseMove);
  document.addEventListener("mouseup",   onMouseUp);

  // 画像読み込み
  function getFilename(url) {
    try {
      const parsed = new URL(url);
      const name = decodeURIComponent(parsed.pathname.split("/").pop());
      if (name && /\.[a-zA-Z]{2,5}$/.test(name)) return name;

      // パスに拡張子がない場合、クエリパラメータからフォーマットを推定する
      // 例: ?format=jpeg, ?type=png, ?f=gif など (Outlook等で見られるパターン)
      const formatMap = {
        jpeg: ".jpg", jpg: ".jpg", png: ".png", gif: ".gif",
        webp: ".webp", bmp: ".bmp", tiff: ".tiff", svg: ".svg",
        avif: ".avif", heic: ".heic", heif: ".heif",
      };
      for (const param of ["format", "type", "f", "ext", "imageformat"]) {
        const val = (parsed.searchParams.get(param) || "").toLowerCase();
        if (formatMap[val]) return "image" + formatMap[val];
      }

      return "image";
    } catch (e) {
      return "image";
    }
  }

  function loadImage(url, isHighRes) {
    img.onload = () => {
      spinner.remove();
      imgWrapper.classList.add("img-zoom-visible");
      downloadBtn.dataset.url = url;
      applyScale(false); // 読み込み後にpadding初期計算
    };
    img.onerror = () => {
      if (isHighRes) {
        loadImage(originalUrl, false);
      } else {
        spinner.remove();
        const err = document.createElement("p");
        err.className = "img-zoom-error";
        err.textContent = "画像を読み込めませんでした";
        imgWrapper.appendChild(err);
        imgWrapper.classList.add("img-zoom-visible");
      }
    };
    img.src = url;
  }

  // ダウンロード: background の chrome.downloads API 経由（クロスオリジン対応）
  downloadBtn.addEventListener("click", () => {
    const url = downloadBtn.dataset.url || originalUrl;
    chrome.runtime.sendMessage({
      action: "downloadImage",
      url: url,
      filename: getFilename(url)
    });
  });

  if (highResUrl) {
    loadImage(highResUrl, true);
  } else {
    loadImage(originalUrl, false);
  }

  // 閉じる（登録したリスナーをまとめてクリーンアップ）
  function closeOverlay() {
    overlay.remove();
    document.removeEventListener("mousemove", onMouseMove);
    document.removeEventListener("mouseup",   onMouseUp);
    document.removeEventListener("keydown",   escHandler);
  }

  closeBtn.addEventListener("click", closeOverlay);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) closeOverlay(); });

  const escHandler = (e) => {
    if (e.key === "Escape") closeOverlay();
  };
  document.addEventListener("keydown", escHandler);
}

function makeBtn(label, title) {
  const btn = document.createElement("button");
  btn.className = "img-zoom-btn";
  btn.innerHTML = label;
  btn.title = title;
  return btn;
}
