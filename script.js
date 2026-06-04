// =========================
// 要素の取得
// =========================
const track = document.querySelector('.gallery-track');
const cards = document.querySelectorAll(".gallery-item"); 
const modal = document.getElementById("modal");
const filterButtons = document.querySelectorAll(".filter-btn");

let activeFilter = "all";

/* =========================
   TOP BUTTON FILTER FUNCTION (上部ボタンによる絞り込み)
========================= */
filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    // 1. アクティブなボタンの見た目を切り替え
    filterButtons.forEach(btn => btn.classList.remove("active"));
    button.classList.add("active");

    const filterValue = button.dataset.filter;
    activeFilter = filterValue;

    // 全体の「半分の枚数」を計算（1周目と2周目の境目を判定するため）
    const halfCount = cards.length / 2;

    // 2. フィルター発動時はCSSアニメーション（無限ループ）を一時停止（崩れ防止）
    if (filterValue === "all") {
      track.style.animation = "infinite-scroll 45s linear infinite"; // ALL時はループを再開
    } else {
      track.style.animation = "none"; // 絞り込み時はループを止める
    }

    // 3. 各PCカードの表示・非表示をフワッと切り替え
    cards.forEach((card, index) => {
      const pcCategory = card.dataset.category;

      if (filterValue === "all") {
        // 【ALLの時】1周目も2周目もすべて表示して無限ループさせる
        card.style.display = "block";
        setTimeout(() => { card.style.opacity = "1"; }, 10);
      } else {
        // 【カテゴリー絞り込みの時】
        // データのカブりを防ぐため、前半（indexがhalfCountより小さい1周目）だけを対象にする！
        if (pcCategory === filterValue && index < halfCount) {
          card.style.display = "block";
          setTimeout(() => { card.style.opacity = "1"; }, 10);
        } else {
          // 該当しないPC、および2周目のクローンPC（後半）はすべて非表示にする
          card.style.opacity = "0";
          setTimeout(() => { 
            if (activeFilter !== "all") {
              // 現在もそのカテゴリーが選択されている場合のみ完全に消す（連続クリック対策）
              if (pcCategory !== activeFilter || index >= halfCount) {
                card.style.display = "none"; 
              }
            }
          }, 300);
        }
      }
    });
  });
});

/* =========================
   MODAL DATA DISPLAY (ポップアップ表示)
========================= */
function openPCModal(dataSource) {
  if (!modal) return;
  modal.classList.add("active");

  // 各データを安全にセット
  document.getElementById("modalTitle").textContent = dataSource.dataset.name || "";
  document.getElementById("pcSubtitle").textContent = dataSource.dataset.subtitle || "";
  
  const imgElement = dataSource.querySelector("img");
  if (imgElement && imgElement.getAttribute("src")) {
    document.getElementById("modalImage").src = imgElement.getAttribute("src");
  }
  
  document.getElementById("modalCategory").textContent = dataSource.dataset.category || "";
  document.getElementById("age").textContent = dataSource.dataset.age || "";
  document.getElementById("gender").textContent = dataSource.dataset.gender || "";
  document.getElementById("years").textContent = dataSource.dataset.years || "";
  document.getElementById("density").textContent = dataSource.dataset.density || "";
  document.getElementById("layout").textContent = dataSource.dataset.layout || "";
  document.getElementById("color").textContent = dataSource.dataset.color || "";
  document.getElementById("motif").textContent = dataSource.dataset.motif || "";

  // 自己認識タグの生成
  const selfTags = document.getElementById("selfTags");
  if (selfTags) {
    selfTags.innerHTML = "";
    if (dataSource.dataset.self) {
      dataSource.dataset.self.split(",").forEach(tag => {
        selfTags.innerHTML += `<span class="tag">${tag.trim()}</span>`;
      });
    }
  }

  // 好きな色チップの生成
  const colorArea = document.getElementById("favoriteColor");
  if (colorArea) {
    colorArea.innerHTML = "";
    if (dataSource.dataset.favoriteColor) {
      dataSource.dataset.favoriteColor.split(",").forEach(color => {
        const cleanedColor = color.trim(); 
        if (cleanedColor) {
          colorArea.innerHTML += `<div class="color-chip" style="background: ${cleanedColor} !important;"></div>`;
        }
      });
    }
  }

  // 残りの記述データ
  document.getElementById("favoriteSticker").textContent = dataSource.dataset.favoriteSticker || "";
  document.getElementById("commitment").textContent = dataSource.dataset.commitment || "";
  document.getElementById("analysis").textContent = dataSource.dataset.analysis || "";
}

// ギャラリーの画像をクリックしたとき詳細を開く
cards.forEach(card => {
  card.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    openPCModal(card);
  });
});

/* =========================
   CLOSE MODAL
========================= */
const closeBtn = document.getElementById("close");
if (closeBtn) {
  closeBtn.addEventListener("click", () => { modal.classList.remove("active"); });
}
if (modal) {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) { modal.classList.remove("active"); }
  });
}

/* ==========================================
   CHART.JS INITIALIZATION (3つのドーナツグラフを描画)
========================================== */
window.addEventListener('DOMContentLoaded', () => {

  // --- グラフ1：自分らしさアンケート ---
  const ctx1 = document.getElementById("chart-identity")?.getContext('2d');
  if (ctx1) {
    new Chart(ctx1, {
      type: "doughnut",
      data: {
        labels: ["とてもそう思う", "ややそう思う", "全く思わない"],
        datasets: [{
          data: [41.7, 50, 8.3],
          backgroundColor: ["#ff9fc5", "#9abfff", "#e0e0e0"], // サイトに合わせたピンク、青、グレー
          borderWidth: 0 // 枠線を消してミニマルに
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false } // 凡例は横の説明文で十分なのでスッキリ非表示に
        }
      }
    });
  }

  // --- グラフ2：色彩の選択傾向 ---
  const ctx2 = document.getElementById("chart-color")?.getContext('2d');
  if (ctx2) {
    new Chart(ctx2, {
      type: "doughnut",
      data: {
        labels: ["はい", "どちらかというとはい", "どちらかというといいえ"],
        datasets: [{
          data: [50, 42.7, 8.3],
          backgroundColor: ["#ffdf7a", "#ffb3ba", "#baf2bb"], // 黄、赤ピンク、薄緑
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        }
      }
    });
  }

  // --- グラフ3：配置パターンの分類 ---
  const ctx3 = document.getElementById("chart-layout")?.getContext('2d');
  if (ctx3) {
    new Chart(ctx3, {
      type: "doughnut",
      data: {
        labels: ["よくある", "たまにある", "あまりない", "全くない"],
        datasets: [{
          data: [33.3, 16.7, 25, 25],
          backgroundColor: ["#b2e2f2", "#f2b2e2", "#e2f2b2", "#F2C8B3" ], // 水色、紫、黄緑
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        }
      }
    });
  }
});