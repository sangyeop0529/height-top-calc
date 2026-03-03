const fileInput = document.getElementById("fileInput");
const imgHeightEl = document.getElementById("imgHeight");
const previewImg = document.getElementById("previewImg");
const positionList = document.getElementById("positionList");
const addRowBtn = document.getElementById("addRow");

let currentObjectUrl = null;

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const round = (n, digits = 2) => {
  const p = 10 ** digits;
  return Math.round(n * p) / p;
};

function getImgH() {
  const H = Number(imgHeightEl.value);
  return Number.isFinite(H) && H > 0 ? H : 0;
}

function calcPctFromPx(px, H) {
  return (px / H) * 100;
}

function calcPxFromPct(pct, H) {
  return (pct / 100) * H;
}

function createRow({ px = "", pct = "" } = {}) {
  const row = document.createElement("div");
  row.className = "row";
  row.innerHTML = `
        <input class="pos-px" type="number" placeholder="위치(px)" inputmode="numeric" />
        <input class="pos-pct" type="number" placeholder="퍼센트(%)" step="0.01" inputmode="decimal" />
        <button class="btn del-btn" type="button">삭제</button>
      `;

  const pxEl = row.querySelector(".pos-px");
  const pctEl = row.querySelector(".pos-pct");
  const delBtn = row.querySelector(".del-btn");

  pxEl.value = px;
  pctEl.value = pct;

  // px 입력 → % 자동
  pxEl.addEventListener("input", () => {
    const H = getImgH();
    const pxVal = Number(pxEl.value);

    if (!H || !Number.isFinite(pxVal)) {
      pctEl.value = "";
      return;
    }

    const pxClamped = clamp(pxVal, 0, H);
    if (pxEl.value !== "" && pxClamped !== pxVal) pxEl.value = pxClamped;

    const pct = round(calcPctFromPx(pxClamped, H), 2);
    pctEl.value = clamp(pct, 0, 100);
  });

  // % 입력 → px 자동
  pctEl.addEventListener("input", () => {
    const H = getImgH();
    const pctVal = Number(pctEl.value);

    if (!H || !Number.isFinite(pctVal)) {
      pxEl.value = "";
      return;
    }

    const pctClamped = clamp(pctVal, 0, 100);
    if (pctEl.value !== "" && pctClamped !== pctVal) pctEl.value = pctClamped;

    const px = Math.round(calcPxFromPct(pctClamped, H));
    pxEl.value = clamp(px, 0, H);
  });

  // 삭제
  delBtn.addEventListener("click", () => row.remove());

  positionList.appendChild(row);
  return row;
}

function recalcAllRows() {
  const H = getImgH();
  const rows = positionList.querySelectorAll(".row");

  rows.forEach((row) => {
    const pxEl = row.querySelector(".pos-px");
    const pctEl = row.querySelector(".pos-pct");

    const hasPx = pxEl.value !== "";
    const hasPct = pctEl.value !== "";

    if (!H) {
      if (hasPx) pctEl.value = "";
      if (hasPct) pxEl.value = "";
      return;
    }

    if (hasPx) {
      const pxVal = Number(pxEl.value);
      if (!Number.isFinite(pxVal)) return;
      const pxClamped = clamp(pxVal, 0, H);
      pxEl.value = pxClamped;

      const pct = round(calcPctFromPx(pxClamped, H), 2);
      pctEl.value = clamp(pct, 0, 100);
      return;
    }

    if (hasPct) {
      const pctVal = Number(pctEl.value);
      if (!Number.isFinite(pctVal)) return;
      const pctClamped = clamp(pctVal, 0, 100);
      pctEl.value = pctClamped;

      const px = Math.round(calcPxFromPct(pctClamped, H));
      pxEl.value = clamp(px, 0, H);
    }
  });
}

// 이미지 업로드 → naturalHeight 읽어서 세팅
fileInput.addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  if (currentObjectUrl) URL.revokeObjectURL(currentObjectUrl);
  currentObjectUrl = URL.createObjectURL(file);

  previewImg.onload = () => {
    imgHeightEl.value = previewImg.naturalHeight || "";
    recalcAllRows();
  };

  previewImg.src = currentObjectUrl;
});

// 줄 추가
addRowBtn.addEventListener("click", () => createRow());

// 초기 1줄
createRow();
