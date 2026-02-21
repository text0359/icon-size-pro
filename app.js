const PRESETS = [
  {
    id: "android",
    label: "Android",
    files: [
      { path: "android/mipmap-mdpi/ic_launcher.png", size: 48 },
      { path: "android/mipmap-hdpi/ic_launcher.png", size: 72 },
      { path: "android/mipmap-xhdpi/ic_launcher.png", size: 96 },
      { path: "android/mipmap-xxhdpi/ic_launcher.png", size: 144 },
      { path: "android/mipmap-xxxhdpi/ic_launcher.png", size: 192 },
    ],
  },
  {
    id: "ios",
    label: "iOS",
    files: [
      { path: "ios/AppIcon-60@2x.png", size: 120 },
      { path: "ios/AppIcon-60@3x.png", size: 180 },
      { path: "ios/AppIcon-76.png", size: 76 },
      { path: "ios/AppIcon-1024.png", size: 1024 },
    ],
  },
  {
    id: "web",
    label: "Web",
    files: [
      { path: "web/favicon-16x16.png", size: 16 },
      { path: "web/favicon-32x32.png", size: 32 },
      { path: "web/apple-touch-icon.png", size: 180 },
      { path: "web/icon-512.png", size: 512 },
    ],
  },
  {
    id: "windows",
    label: "Windows",
    files: [
      { path: "windows/Square44x44Logo.png", size: 44 },
      { path: "windows/Square150x150Logo.png", size: 150 },
      { path: "windows/StoreLogo.png", size: 50 },
      { path: "windows/Square310x310Logo.png", size: 310 },
    ],
  },
];

const state = {
  image: null,
  imageName: "",
  customFiles: [],
  selectedPresets: new Set(PRESETS.map((preset) => preset.id)),
};

const els = {
  dropzone: document.querySelector("#dropzone"),
  fileInput: document.querySelector("#file-input"),
  previewCanvas: document.querySelector("#preview-canvas"),
  previewMeta: document.querySelector("#preview-meta"),
  presetList: document.querySelector("#preset-list"),
  selectionSummary: document.querySelector("#selection-summary"),
  exportBtn: document.querySelector("#export-btn"),
  downloadLink: document.querySelector("#download-link"),
  fitMode: document.querySelector("#fit-mode"),
  padding: document.querySelector("#padding"),
  safeArea: document.querySelector("#safe-area"),
  bgMode: document.querySelector("#bg-mode"),
  bgColor: document.querySelector("#bg-color"),
  keepRatio: document.querySelector("#keep-ratio"),
  customName: document.querySelector("#custom-name"),
  customSize: document.querySelector("#custom-size"),
  customList: document.querySelector("#custom-list"),
  addCustom: document.querySelector("#add-custom"),
  themeToggle: document.querySelector("#theme-toggle"),
};

function renderPresets() {
  els.presetList.innerHTML = "";
  PRESETS.forEach((preset) => {
    const item = document.createElement("label");
    item.className = "preset-item";
    const checked = state.selectedPresets.has(preset.id) ? "checked" : "";
    item.innerHTML = `
      <span>${preset.label}</span>
      <input type="checkbox" data-preset="${preset.id}" ${checked} />
    `;
    els.presetList.append(item);
  });
}

function renderCustomFiles() {
  els.customList.innerHTML = "";
  state.customFiles.forEach((file, index) => {
    const item = document.createElement("li");
    item.className = "preset-item";
    item.innerHTML = `<span>${file.path} (${file.size}px)</span><button data-remove="${index}" class="ghost-btn" type="button">Remover</button>`;
    els.customList.append(item);
  });
}

function gatherTargets() {
  const presetTargets = PRESETS.filter((preset) => state.selectedPresets.has(preset.id)).flatMap(
    (preset) => preset.files,
  );
  return [...presetTargets, ...state.customFiles];
}

function updateSummary() {
  const count = gatherTargets().length;
  els.selectionSummary.textContent = `${count} arquivos selecionados.`;
  els.exportBtn.disabled = !state.image || count === 0;
}

function drawPreview() {
  const canvas = els.previewCanvas;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!state.image) {
    return;
  }
  const blob = renderIcon(state.image, 256, readOptions());
  createImageBitmap(blob).then((bitmap) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
  });
}

function readOptions() {
  return {
    fitMode: els.fitMode.value,
    padding: Number(els.padding.value) / 100,
    safeArea: Number(els.safeArea.value) / 100,
    bgMode: els.bgMode.value,
    bgColor: els.bgColor.value,
    keepRatio: els.keepRatio.checked,
  };
}

function renderIcon(sourceImage, targetSize, options) {
  const canvas = document.createElement("canvas");
  canvas.width = targetSize;
  canvas.height = targetSize;
  const ctx = canvas.getContext("2d");

  if (options.bgMode === "solid") {
    ctx.fillStyle = options.bgColor;
    ctx.fillRect(0, 0, targetSize, targetSize);
  } else {
    ctx.clearRect(0, 0, targetSize, targetSize);
  }

  const totalInset = Math.min(options.padding + options.safeArea, 0.6);
  const availSize = targetSize * (1 - totalInset * 2);
  const srcW = sourceImage.width;
  const srcH = sourceImage.height;

  let drawW = availSize;
  let drawH = availSize;

  if (options.keepRatio) {
    const ratio = srcW / srcH;
    const frameRatio = 1;
    const isContain = options.fitMode !== "cover";
    if ((isContain && ratio > frameRatio) || (!isContain && ratio < frameRatio)) {
      drawW = availSize;
      drawH = availSize / ratio;
    } else {
      drawH = availSize;
      drawW = availSize * ratio;
    }
  } else if (options.fitMode === "fill") {
    drawW = availSize;
    drawH = availSize;
  }

  if (options.fitMode === "cover" && options.keepRatio) {
    const ratio = srcW / srcH;
    if (ratio > 1) {
      drawH = availSize;
      drawW = availSize * ratio;
    } else {
      drawW = availSize;
      drawH = availSize / ratio;
    }
  }

  const x = (targetSize - drawW) / 2;
  const y = (targetSize - drawH) / 2;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(sourceImage, x, y, drawW, drawH);

  return canvas;
}

async function loadImage(file) {
  if (!file || file.type !== "image/png") {
    alert("Selecione um PNG válido.");
    return;
  }
  const url = URL.createObjectURL(file);
  const image = new Image();
  image.onload = () => {
    state.image = image;
    state.imageName = file.name.replace(/\.png$/i, "");
    els.previewMeta.textContent = `${file.name} • ${image.width}x${image.height}`;
    drawPreview();
    updateSummary();
    URL.revokeObjectURL(url);
  };
  image.src = url;
}

async function exportZip() {
  if (!state.image || typeof JSZip === "undefined") {
    alert("Imagem não carregada ou ZIP indisponível.");
    return;
  }

  const zip = new JSZip();
  const options = readOptions();

  gatherTargets().forEach((target) => {
    const canvas = renderIcon(state.image, target.size, options);
    const dataUrl = canvas.toDataURL("image/png");
    const base64 = dataUrl.split(",")[1];
    zip.file(target.path, base64, { base64: true });
  });

  const blob = await zip.generateAsync({ type: "blob" });
  const link = els.downloadLink;
  const filename = `${state.imageName || "icon-pack"}-icons.zip`;
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.hidden = false;
  link.textContent = `Baixar ${filename}`;
  link.click();
}

function bindEvents() {
  els.fileInput.addEventListener("change", (event) => {
    loadImage(event.target.files[0]);
  });

  ["dragover", "dragenter"].forEach((eventName) => {
    els.dropzone.addEventListener(eventName, (event) => {
      event.preventDefault();
      els.dropzone.classList.add("drag");
    });
  });

  ["dragleave", "drop"].forEach((eventName) => {
    els.dropzone.addEventListener(eventName, (event) => {
      event.preventDefault();
      els.dropzone.classList.remove("drag");
    });
  });

  els.dropzone.addEventListener("drop", (event) => {
    const [file] = event.dataTransfer.files;
    loadImage(file);
  });

  els.presetList.addEventListener("change", (event) => {
    const id = event.target.dataset.preset;
    if (!id) {
      return;
    }
    if (event.target.checked) {
      state.selectedPresets.add(id);
    } else {
      state.selectedPresets.delete(id);
    }
    updateSummary();
  });

  [els.fitMode, els.padding, els.safeArea, els.bgMode, els.bgColor, els.keepRatio].forEach((el) => {
    el.addEventListener("input", drawPreview);
    el.addEventListener("change", drawPreview);
  });

  els.addCustom.addEventListener("click", () => {
    const name = els.customName.value.trim() || `custom-${Date.now()}.png`;
    const size = Number(els.customSize.value);
    if (!size || size < 16 || size > 2048) {
      alert("Informe um tamanho entre 16 e 2048.");
      return;
    }
    const normalizedName = name.endsWith(".png") ? name : `${name}.png`;
    state.customFiles.push({ path: `custom/${normalizedName}`, size });
    els.customName.value = "";
    els.customSize.value = "";
    renderCustomFiles();
    updateSummary();
  });

  els.customList.addEventListener("click", (event) => {
    const idx = event.target.dataset.remove;
    if (idx === undefined) {
      return;
    }
    state.customFiles.splice(Number(idx), 1);
    renderCustomFiles();
    updateSummary();
  });

  els.exportBtn.addEventListener("click", exportZip);

  els.themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    els.themeToggle.textContent = document.body.classList.contains("dark")
      ? "☀️ Light mode"
      : "🌙 Dark mode";
  });
}

renderPresets();
renderCustomFiles();
updateSummary();
bindEvents();
