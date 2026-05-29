// 配列シャッフル
Array.prototype.shuffle = function () {
  let i = this.length;
  while (i) {
    let j = Math.floor(Math.random() * i);
    let t = this[--i];
    this[i] = this[j];
    this[j] = t;
  }
  return this;
};

let timer = NaN;       // クリアまでの時間計測用タイマー
let flipTimer = NaN;   // 裏に戻すためのタイマー
let score = 0;         // 揃ったペア数
let prevCard = null;   // 1枚目に裏返したカード
let startTime = null;  // ゲーム開始時刻

// スート（4種類）
const suits = ["♠", "♥", "♦", "♣"];

// 初期化関数
function init() {
  let table = document.getElementById("table");
  let cards = []; // カード格納用配列

  // 1〜13 × 4種類 = 52枚
  for (let s of suits) {
    for (let n = 1; n <= 13; n++) {
      cards.push({ suit: s, num: n });
    }
  }

  cards.shuffle(); // シャッフル

  // 4行 × 13列 = 52枚
  let rows = 4;
  let cols = 13;

  for (let i = 0; i < rows; i++) {
    let tr = document.createElement("tr");
    for (let j = 0; j < cols; j++) {
      let td = document.createElement("td");
      td.className = "card back";

      let index = i * cols + j;
      td.suit = cards[index].suit;
      td.number = cards[index].num;

      td.onclick = flip;
      tr.appendChild(td);
    }
    table.appendChild(tr);
  }

  startTime = new Date();
  timer = setInterval(tick, 1000);
}

// 経過時間計測
function tick() {
  let now = new Date();
  let elapsed = Math.floor((now.getTime() - startTime.getTime()) / 1000);
  document.getElementById("time").textContent = elapsed;
}

// カード裏返し
function flip(e) {
  let src = e.target; // クリックされた要素

  // 【ガード】
  // 1. 不一致による裏返しアニメーション(1秒)の最中
  // 2. すでに表を向いている（クラス名に back が含まれない）カードをクリックしたとき
  // 3. 1枚目にめくったカードをもう一度クリックしたとき
  // これらはすべて処理を無視します
  if (flipTimer || !src.classList.contains("back") || src === prevCard) {
    return;
  }

  let display = src.suit + src.number; // カードのスートと数字を組み合わせて表示
  src.className = "card"; // class属性を設定して表面に（'back'クラスを除く）
  src.textContent = display; // カードの表示内容を設定

  // １枚目のときは、それを記録して関数を抜ける
  if (prevCard == null) {
    prevCard = src;
    return;
  }

  // ２枚目 - カード一致判定（「num」から「src.number」に修正）
  if (prevCard.number === src.number) {
    // 【ペア成立】
    // scoreをプラスし、全26ペア（52枚）揃ったらタイマーを停止
    if (++score === 26) {
      clearInterval(timer); 
    }
    prevCard = null; // 次のペア判定のためにリセット（表のまま残る）
  } else {
    // 【不一致】1秒後にカード2枚を裏返しにする
    flipTimer = setTimeout(function () {
      src.className = "card back";
      src.textContent = "";
      prevCard.className = "card back";
      prevCard.textContent = "";
      prevCard = null;
      flipTimer = NaN;
    }, 1000);
  }
}