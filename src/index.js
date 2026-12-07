export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // WebSocket 接続: /ws/<ROOM_CODE>
    if (url.pathname.startsWith("/ws/")) {
      const roomCode = url.pathname.slice(4).toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (!roomCode || roomCode.length > 12) {
        return new Response("Invalid room code", { status: 400 });
      }
      const id = env.GAME_ROOM.idFromName(roomCode);
      const stub = env.GAME_ROOM.get(id);
      return stub.fetch(request);
    }

    // 静的ファイル（public/index.html 等）の配信
    return env.ASSETS.fetch(request);
  },
};

// ==========================================
// 数学ユーティリティ
// ==========================================
const COLORS = ["red", "blue", "white"];
const PLAYER_COLORS = [
  "#00e5ff", "#ff1f8f", "#ffd500", "#22e53b",
  "#ff6d00", "#a855f7", "#00e699", "#ff3b30"
];

function isPrime(n) {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) return false;
  }
  return true;
}

function gcd(a, b) {
  let x = Math.abs(a), y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

function countDivisors(n) {
  if (n <= 0) return 0;
  let count = 0;
  for (let i = 1; i * i <= n; i++) {
    if (n % i === 0) {
      count += i * i === n ? 1 : 2;
    }
  }
  return count;
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ==========================================
// 数I・数A 問題テンプレート集
// usesColor: true  -> 色ありモード専用
// usesColor: false -> 色無しモード・色ありモード両方で出題可能
// ==========================================
const QUESTION_TEMPLATES = [
  // ==========================================
  // Lv.1: 基本（色あり）
  // ==========================================
  {
    level: 1,
    usesColor: true,
    formula: "赤 ∩ 偶数",
    explanation: "「赤色」かつ「2で割り切れる数（偶数）」のマスがSAFE！",
    makeCell(safe) {
      if (safe) {
        const v = randInt(1, 20) * 2;
        return { color: "red", value: v, label: String(v) };
      }
      if (Math.random() < 0.5) {
        const v = randInt(1, 20) * 2 - 1;
        return { color: "red", value: v, label: String(v) };
      }
      const v = randInt(1, 40);
      return { color: pick(["blue", "white"]), value: v, label: String(v) };
    },
    check: (c) => c.color === "red" && c.value % 2 === 0,
  },
  {
    level: 1,
    usesColor: true,
    formula: "青 ∩ 3の倍数",
    explanation: "「青色」かつ「各桁の和が3の倍数」になるマスがSAFE！",
    makeCell(safe) {
      if (safe) {
        const v = randInt(1, 15) * 3;
        return { color: "blue", value: v, label: String(v) };
      }
      if (Math.random() < 0.5) {
        let v = randInt(1, 45);
        if (v % 3 === 0) v += 1;
        return { color: "blue", value: v, label: String(v) };
      }
      const v = randInt(1, 45);
      return { color: pick(["red", "white"]), value: v, label: String(v) };
    },
    check: (c) => c.color === "blue" && c.value % 3 === 0,
  },
  {
    level: 1,
    usesColor: true,
    formula: "赤 ∩ 素数",
    explanation: "「赤色」かつ「素数（2, 3, 5, 7, 11, 13, 17, 19, 23, 29...）」がSAFE！（1は素数ではない）",
    makeCell(safe) {
      const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37];
      const nonPrimes = [1, 4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 21, 25, 27, 33, 35, 39];
      if (safe) {
        const v = pick(primes);
        return { color: "red", value: v, label: String(v) };
      }
      if (Math.random() < 0.55) {
        const v = pick(nonPrimes);
        return { color: "red", value: v, label: String(v) };
      }
      const v = pick(primes);
      return { color: pick(["blue", "white"]), value: v, label: String(v) };
    },
    check: (c) => c.color === "red" && isPrime(c.value),
  },
  {
    level: 1,
    usesColor: true,
    formula: "白 ∪ 5の倍数",
    explanation: "「白色」または「一の位が0か5の数字」のどちらかを満たせばSAFE！",
    makeCell(safe) {
      if (safe) {
        if (Math.random() < 0.5) {
          const v = randInt(1, 40);
          return { color: "white", value: v, label: String(v) };
        }
        const v = randInt(1, 9) * 5;
        return { color: pick(COLORS), value: v, label: String(v) };
      }
      let v = randInt(1, 45);
      if (v % 5 === 0) v += 1;
      return { color: pick(["red", "blue"]), value: v, label: String(v) };
    },
    check: (c) => c.color === "white" || c.value % 5 === 0,
  },
  {
    level: 1,
    usesColor: true,
    formula: "¬白 ∩ 奇数",
    explanation: "「白以外（赤または青）」かつ「奇数」のマスがSAFE！",
    makeCell(safe) {
      if (safe) {
        const v = randInt(1, 20) * 2 - 1;
        return { color: pick(["red", "blue"]), value: v, label: String(v) };
      }
      if (Math.random() < 0.5) {
        const v = randInt(1, 40);
        return { color: "white", value: v, label: String(v) };
      }
      const v = randInt(1, 20) * 2;
      return { color: pick(["red", "blue"]), value: v, label: String(v) };
    },
    check: (c) => c.color !== "white" && c.value % 2 !== 0,
  },
  {
    level: 1,
    usesColor: true,
    formula: "¬赤 ∩ (2の倍数 ∩ 3の倍数)",
    explanation: "2の倍数かつ3の倍数 ＝「6の倍数」。つまり「赤以外」かつ「6の倍数」がSAFE！",
    makeCell(safe) {
      if (safe) {
        const v = randInt(1, 9) * 6;
        return { color: pick(["blue", "white"]), value: v, label: String(v) };
      }
      if (Math.random() < 0.4) {
        const v = randInt(1, 9) * 6;
        return { color: "red", value: v, label: String(v) };
      }
      const traps = [2, 3, 4, 8, 9, 10, 14, 15, 16, 20, 21, 22, 26, 27, 28, 32, 33, 34];
      const v = pick(traps);
      return { color: pick(COLORS), value: v, label: String(v) };
    },
    check: (c) => c.color !== "red" && c.value % 6 === 0,
  },

  // ==========================================
  // Lv.1: 基本（色無し対応）
  // ==========================================
  {
    level: 1,
    usesColor: false,
    formula: "素数",
    explanation: "1とその数自身でしか割り切れない「素数（2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37）」がSAFE！（1は素数ではない）",
    makeCell(safe) {
      const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43];
      const nonPrimes = [1, 4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 21, 25, 27, 33, 35, 39, 45, 49];
      const v = safe ? pick(primes) : pick(nonPrimes);
      return { color: pick(COLORS), value: v, label: String(v) };
    },
    check: (c) => isPrime(c.value),
  },
  {
    level: 1,
    usesColor: false,
    formula: "偶数 ∩ 3の倍数",
    explanation: "偶数かつ3の倍数 ＝「6の倍数（6, 12, 18, 24, 30, 36, 42, 48, 54）」のマスがSAFE！",
    makeCell(safe) {
      if (safe) {
        const v = randInt(1, 9) * 6;
        return { color: pick(COLORS), value: v, label: String(v) };
      }
      const traps = [2, 3, 4, 8, 9, 10, 14, 15, 16, 20, 21, 22, 26, 27, 28, 32, 33, 34, 38, 39, 40];
      const v = pick(traps);
      return { color: pick(COLORS), value: v, label: String(v) };
    },
    check: (c) => c.value % 6 === 0,
  },
  {
    level: 1,
    usesColor: false,
    formula: "奇数 ∩ 3の倍数",
    explanation: "奇数かつ3の倍数（3, 9, 15, 21, 27, 33, 39, 45）のマスがSAFE！",
    makeCell(safe) {
      const ok = [3, 9, 15, 21, 27, 33, 39, 45];
      const ng = [1, 5, 6, 7, 11, 12, 13, 17, 18, 19, 23, 24, 25, 29, 30, 31, 35, 36, 37, 41, 42];
      const v = safe ? pick(ok) : pick(ng);
      return { color: pick(COLORS), value: v, label: String(v) };
    },
    check: (c) => c.value % 2 !== 0 && c.value % 3 === 0,
  },
  {
    level: 1,
    usesColor: false,
    formula: "4の倍数",
    explanation: "4で割り切れる数（4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48...）がSAFE！",
    makeCell(safe) {
      if (safe) {
        const v = randInt(1, 14) * 4;
        return { color: pick(COLORS), value: v, label: String(v) };
      }
      const traps = [2, 6, 10, 14, 18, 22, 26, 30, 34, 38, 42, 46, 50, 54, 13, 21, 27, 35];
      const v = pick(traps);
      return { color: pick(COLORS), value: v, label: String(v) };
    },
    check: (c) => c.value % 4 === 0,
  },
  {
    level: 1,
    usesColor: false,
    formula: "3の倍数 ∪ 5の倍数",
    explanation: "「3で割り切れる数」または「一の位が0か5の数字」のどちらかならSAFE！",
    makeCell(safe) {
      const ok = [3, 5, 6, 9, 10, 12, 15, 18, 20, 21, 24, 25, 27, 30, 33, 35, 36, 39, 40, 42, 45];
      const ng = [1, 2, 4, 7, 8, 11, 13, 14, 16, 17, 19, 22, 23, 26, 28, 29, 31, 32, 34, 37, 38, 41, 43, 44];
      const v = safe ? pick(ok) : pick(ng);
      return { color: pick(COLORS), value: v, label: String(v) };
    },
    check: (c) => c.value % 3 === 0 || c.value % 5 === 0,
  },
  {
    level: 1,
    usesColor: false,
    formula: "¬偶数 ∩ ¬5の倍数",
    explanation: "偶数でも5の倍数でもない ＝「一の位が 1, 3, 7, 9 の奇数」がSAFE！",
    makeCell(safe) {
      const ok = [1, 3, 7, 9, 11, 13, 17, 19, 21, 23, 27, 29, 31, 33, 37, 39];
      const ng = [2, 4, 5, 6, 8, 10, 12, 14, 15, 16, 18, 20, 22, 24, 25, 26, 28, 30, 35];
      const v = safe ? pick(ok) : pick(ng);
      return { color: pick(COLORS), value: v, label: String(v) };
    },
    check: (c) => c.value % 2 !== 0 && c.value % 5 !== 0,
  },

  // ==========================================
  // Lv.2: 標準（色あり）
  // ==========================================
  {
    level: 2,
    usesColor: true,
    formula: "赤 ∩ (2 < √n < 4)",
    explanation: "2 = √4, 4 = √16 なので 4 < n < 16（つまり √5 〜 √15）かつ「赤色」がSAFE！",
    makeCell(safe) {
      if (safe) {
        const v = randInt(5, 15);
        return { color: "red", value: v, label: `√${v}` };
      }
      if (Math.random() < 0.5) {
        const v = pick([2, 3, 4, 16, 17, 18, 20, 24, 25, 28]);
        return { color: "red", value: v, label: `√${v}` };
      }
      const v = randInt(3, 24);
      return { color: pick(["blue", "white"]), value: v, label: `√${v}` };
    },
    check: (c) => c.color === "red" && c.value > 4 && c.value < 16,
  },
  {
    level: 2,
    usesColor: true,
    formula: "√n > 3√2 かつ ¬青",
    explanation: "3√2 = √18 なので「n > 18（√19以上）」かつ「青以外」のマスがSAFE！",
    makeCell(safe) {
      if (safe) {
        const v = randInt(19, 38);
        return { color: pick(["red", "white"]), value: v, label: `√${v}` };
      }
      if (Math.random() < 0.55) {
        const v = randInt(6, 18);
        return { color: pick(COLORS), value: v, label: `√${v}` };
      }
      const v = randInt(19, 36);
      return { color: "blue", value: v, label: `√${v}` };
    },
    check: (c) => c.color !== "blue" && c.value > 18,
  },
  {
    level: 2,
    usesColor: true,
    formula: "|x - 10| ≤ 3 かつ ¬白",
    explanation: "-3 ≤ x - 10 ≤ 3 ⇔ 7 ≤ x ≤ 13 かつ「白以外（赤・青）」がSAFE！",
    makeCell(safe) {
      if (safe) {
        const v = randInt(7, 13);
        return { color: pick(["red", "blue"]), value: v, label: String(v) };
      }
      if (Math.random() < 0.5) {
        const v = pick([2, 4, 5, 6, 14, 15, 16, 18, 20]);
        return { color: pick(["red", "blue"]), value: v, label: String(v) };
      }
      const v = randInt(7, 13);
      return { color: "white", value: v, label: String(v) };
    },
    check: (c) => c.color !== "white" && Math.abs(c.value - 10) <= 3,
  },
  {
    level: 2,
    usesColor: true,
    formula: "¬青 ∩ (36の正の約数)",
    explanation: "36の正の約数は 1, 2, 3, 4, 6, 9, 12, 18, 36。これらで「青以外」がSAFE！",
    makeCell(safe) {
      const divs = [1, 2, 3, 4, 6, 9, 12, 18, 36];
      const nonDivs = [5, 7, 8, 10, 14, 15, 16, 20, 24, 27, 30, 32];
      if (safe) {
        const v = pick(divs);
        return { color: pick(["red", "white"]), value: v, label: String(v) };
      }
      if (Math.random() < 0.55) {
        const v = pick(nonDivs);
        return { color: pick(COLORS), value: v, label: String(v) };
      }
      const v = pick(divs);
      return { color: "blue", value: v, label: String(v) };
    },
    check: (c) => c.color !== "blue" && c.value > 0 && 36 % c.value === 0,
  },

  // ==========================================
  // Lv.2: 標準（色無し対応）
  // ==========================================
  {
    level: 2,
    usesColor: false,
    formula: "√n が自然数になるマス",
    explanation: "ルートの中身 n が平方数（1, 4, 9, 16, 25, 36, 49, 64, 81）のマスがSAFE！",
    makeCell(safe) {
      const squares = [1, 4, 9, 16, 25, 36, 49, 64, 81];
      const nonSquares = [2, 3, 5, 6, 8, 10, 12, 15, 18, 20, 24, 27, 32, 40, 45, 48, 50, 60, 72, 80];
      const v = safe ? pick(squares) : pick(nonSquares);
      return { color: pick(COLORS), value: v, label: `√${v}` };
    },
    check: (c) => {
      const r = Math.round(Math.sqrt(c.value));
      return r * r === c.value;
    },
  },
  {
    level: 2,
    usesColor: false,
    formula: "3 < √n < 5",
    explanation: "3 = √9, 5 = √25 なので 9 < n < 25（つまり √10 〜 √24）がSAFE！",
    makeCell(safe) {
      const ok = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24];
      const ng = [2, 3, 4, 5, 6, 7, 8, 9, 25, 26, 27, 28, 30, 32, 36];
      const v = safe ? pick(ok) : pick(ng);
      return { color: pick(COLORS), value: v, label: `√${v}` };
    },
    check: (c) => c.value > 9 && c.value < 25,
  },
  {
    level: 2,
    usesColor: false,
    formula: "√n > 2√5",
    explanation: "2√5 = √20 なので「n > 20（√21以上）」のマスがSAFE！",
    makeCell(safe) {
      const v = safe ? randInt(21, 45) : randInt(5, 20);
      return { color: pick(COLORS), value: v, label: `√${v}` };
    },
    check: (c) => c.value > 20,
  },
  {
    level: 2,
    usesColor: false,
    formula: "x² - 7x + 10 ≤ 0",
    explanation: "因数分解すると (x - 2)(x - 5) ≤ 0 ⇔ 2 ≤ x ≤ 5（つまり 2, 3, 4, 5）がSAFE！",
    makeCell(safe) {
      const v = safe ? randInt(2, 5) : pick([0, 1, 6, 7, 8, 9, 10, 12, 15]);
      return { color: pick(COLORS), value: v, label: String(v) };
    },
    check: (c) => c.value * c.value - 7 * c.value + 10 <= 0,
  },
  {
    level: 2,
    usesColor: false,
    formula: "|x - 8| ≤ 3",
    explanation: "-3 ≤ x - 8 ≤ 3 ⇔ 5 ≤ x ≤ 11（つまり 5, 6, 7, 8, 9, 10, 11）がSAFE！",
    makeCell(safe) {
      const v = safe ? randInt(5, 11) : pick([1, 2, 3, 4, 12, 13, 14, 15, 16, 18, 20]);
      return { color: pick(COLORS), value: v, label: String(v) };
    },
    check: (c) => Math.abs(c.value - 8) <= 3,
  },
  {
    level: 2,
    usesColor: false,
    formula: "36の正の約数",
    explanation: "36を割り切る正の整数（1, 2, 3, 4, 6, 9, 12, 18, 36）がSAFE！",
    makeCell(safe) {
      const divs = [1, 2, 3, 4, 6, 9, 12, 18, 36];
      const nonDivs = [5, 7, 8, 10, 14, 15, 16, 20, 24, 27, 30, 32, 42];
      const v = safe ? pick(divs) : pick(nonDivs);
      return { color: pick(COLORS), value: v, label: String(v) };
    },
    check: (c) => c.value > 0 && 36 % c.value === 0,
  },
  {
    level: 2,
    usesColor: false,
    formula: "x² - 8x + 15 > 0",
    explanation: "(x - 3)(x - 5) > 0 ⇔「x < 3 または x > 5」（3, 4, 5以外の数）がSAFE！",
    makeCell(safe) {
      const v = safe ? pick([1, 2, 6, 7, 8, 9, 10, 12]) : pick([3, 4, 5]);
      return { color: pick(COLORS), value: v, label: String(v) };
    },
    check: (c) => c.value * c.value - 8 * c.value + 15 > 0,
  },

  // ==========================================
  // Lv.3: 応用（色あり）
  // ==========================================
  {
    level: 3,
    usesColor: true,
    formula: "¬(赤 ∪ 偶数)",
    explanation: "ド・モルガンの法則で「¬赤 ∩ ¬偶数」＝「青または白」かつ「奇数」がSAFE！",
    makeCell(safe) {
      if (safe) {
        const v = randInt(1, 20) * 2 - 1;
        return { color: pick(["blue", "white"]), value: v, label: String(v) };
      }
      if (Math.random() < 0.5) {
        const v = randInt(1, 40);
        return { color: "red", value: v, label: String(v) };
      }
      const v = randInt(1, 20) * 2;
      return { color: pick(COLORS), value: v, label: String(v) };
    },
    check: (c) => !(c.color === "red" || c.value % 2 === 0),
  },
  {
    level: 3,
    usesColor: true,
    formula: "¬(¬赤 ∪ 素数)",
    explanation: "ド・モルガンの法則で「赤 ∩ ¬素数」＝「赤色」かつ「素数でない数（1や合成数）」がSAFE！",
    makeCell(safe) {
      const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31];
      const nonPrimes = [1, 4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 21, 25, 27, 33];
      if (safe) {
        const v = pick(nonPrimes);
        return { color: "red", value: v, label: String(v) };
      }
      if (Math.random() < 0.5) {
        const v = pick(primes);
        return { color: "red", value: v, label: String(v) };
      }
      const v = pick(nonPrimes);
      return { color: pick(["blue", "white"]), value: v, label: String(v) };
    },
    check: (c) => !(c.color !== "red" || isPrime(c.value)),
  },
  {
    level: 3,
    usesColor: true,
    formula: "正の約数がちょうど4個 かつ ¬白",
    explanation: "約数が4個 ＝ 素数の3乗(8,27) または 異なる2素数の積(6,10,14,15,21,22,26...) かつ白以外がSAFE！",
    makeCell(safe) {
      const ok = [6, 8, 10, 14, 15, 21, 22, 26, 27, 33, 34, 35];
      const ng = [2, 3, 4, 5, 7, 9, 11, 12, 13, 16, 18, 20, 24, 25, 28, 30, 32, 36];
      if (safe) {
        const v = pick(ok);
        return { color: pick(["red", "blue"]), value: v, label: String(v) };
      }
      if (Math.random() < 0.6) {
        const v = pick(ng);
        return { color: pick(COLORS), value: v, label: String(v) };
      }
      const v = pick(ok);
      return { color: "white", value: v, label: String(v) };
    },
    check: (c) => c.color !== "white" && countDivisors(c.value) === 4,
  },
  {
    level: 3,
    usesColor: true,
    formula: "12と互いに素 かつ 青",
    explanation: "12(=2²×3)と最大公約数が1 ＝「2でも3でも割り切れない数（1,5,7,11,13,17,19,23,25...）」かつ青がSAFE！",
    makeCell(safe) {
      const coprime = [1, 5, 7, 11, 13, 17, 19, 23, 25, 29, 31, 35];
      const notCoprime = [2, 3, 4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22, 24, 27, 30];
      if (safe) {
        const v = pick(coprime);
        return { color: "blue", value: v, label: String(v) };
      }
      if (Math.random() < 0.55) {
        const v = pick(notCoprime);
        return { color: "blue", value: v, label: String(v) };
      }
      const v = pick(coprime);
      return { color: pick(["red", "white"]), value: v, label: String(v) };
    },
    check: (c) => c.color === "blue" && gcd(c.value, 12) === 1,
  },

  // ==========================================
  // Lv.3: 応用（色無し対応）
  // ==========================================
  {
    level: 3,
    usesColor: false,
    formula: "正の約数がちょうど3個のマス",
    explanation: "正の約数が3個 ＝ 素数の2乗（4, 9, 25, 49）のマスだけがSAFE！",
    makeCell(safe) {
      const ok = [4, 9, 25, 49];
      const ng = [1, 2, 3, 6, 8, 12, 15, 16, 18, 20, 27, 32, 36, 45, 64];
      const v = safe ? pick(ok) : pick(ng);
      return { color: pick(COLORS), value: v, label: String(v) };
    },
    check: (c) => countDivisors(c.value) === 3,
  },
  {
    level: 3,
    usesColor: false,
    formula: "正の約数がちょうど4個のマス",
    explanation: "約数が4個 ＝ 素数の3乗(8, 27) または 異なる2素数の積(6, 10, 14, 15, 21, 22, 26, 33, 34, 35)がSAFE！",
    makeCell(safe) {
      const ok = [6, 8, 10, 14, 15, 21, 22, 26, 27, 33, 34, 35];
      const ng = [1, 2, 3, 4, 5, 7, 9, 11, 12, 13, 16, 18, 20, 24, 25, 28, 30, 32, 36];
      const v = safe ? pick(ok) : pick(ng);
      return { color: pick(COLORS), value: v, label: String(v) };
    },
    check: (c) => countDivisors(c.value) === 4,
  },
  {
    level: 3,
    usesColor: false,
    formula: "¬(2の倍数 ∪ 3の倍数)",
    explanation: "ド・モルガンの法則で「2でも3でも割り切れない数（1, 5, 7, 11, 13, 17, 19, 23, 25, 29, 31, 35）」がSAFE！",
    makeCell(safe) {
      const ok = [1, 5, 7, 11, 13, 17, 19, 23, 25, 29, 31, 35];
      const ng = [2, 3, 4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22, 24, 27, 30];
      const v = safe ? pick(ok) : pick(ng);
      return { color: pick(COLORS), value: v, label: String(v) };
    },
    check: (c) => !(c.value % 2 === 0 || c.value % 3 === 0),
  },
  {
    level: 3,
    usesColor: false,
    formula: "15と互いに素",
    explanation: "15(=3×5)と最大公約数が1 ＝「3でも5でも割り切れない数」がSAFE！",
    makeCell(safe) {
      const ok = [1, 2, 4, 7, 8, 11, 13, 14, 16, 17, 19, 22, 23, 26, 28, 29];
      const ng = [3, 5, 6, 9, 10, 12, 15, 18, 20, 21, 24, 25, 27, 30];
      const v = safe ? pick(ok) : pick(ng);
      return { color: pick(COLORS), value: v, label: String(v) };
    },
    check: (c) => gcd(c.value, 15) === 1,
  },
  {
    level: 3,
    usesColor: false,
    formula: "x² - 6x + n = 0 が実数解をもつ",
    explanation: "判別式 D/4 = 9 - n ≥ 0 ⇔ n ≤ 9 のマスがSAFE！",
    makeCell(safe) {
      const v = safe ? randInt(1, 9) : randInt(10, 25);
      return { color: pick(COLORS), value: v, label: String(v) };
    },
    check: (c) => 9 - c.value >= 0,
  },
  {
    level: 3,
    usesColor: false,
    formula: "x² - 8x + n = 0 が異なる2つの実数解",
    explanation: "判別式 D/4 = 16 - n > 0 ⇔ n < 16（15以下）のマスがSAFE！（16は重解なのでOUT）",
    makeCell(safe) {
      const v = safe ? randInt(1, 15) : randInt(16, 30);
      return { color: pick(COLORS), value: v, label: String(v) };
    },
    check: (c) => 16 - c.value > 0,
  },
];

// ==========================================
// Durable Object: GameRoom
// ==========================================
export class GameRoom {
  constructor(state, env) {
    this.state = state;
    this.env = env;

    this.sockets = new Map();
    this.players = new Map();
    this.hostId = null;

    // ホスト設定のデフォルト値
    this.settings = {
      initialGridSize: 6, // 4〜10 の正方形
      colorMode: "color", // "color" (色あり) | "mono" (色無し)
      levels: [1, 2, 3],
      times: { 1: 6, 2: 9, 3: 12 },
    };

    // ゲーム状態
    this.phase = "lobby"; // 'lobby' | 'playing' | 'reveal' | 'gameover'
    this.round = 0;
    this.gridSize = 6;
    this.grid = [];
    this.question = null;
    this.phaseEndsAt = 0;
    this.winner = null;
    this.isSoloMode = false;

    this.loopTimer = null;
    this.lastTickTime = Date.now();
  }

  async fetch(request) {
    const upgradeHeader = request.headers.get("Upgrade");
    if (!upgradeHeader || upgradeHeader.toLowerCase() !== "websocket") {
      return new Response("Expected WebSocket", { status: 426 });
    }

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    server.accept();

    const playerId = crypto.randomUUID().slice(0, 8);
    this.sockets.set(playerId, server);

    server.addEventListener("message", (event) => {
      try {
        const msg = JSON.parse(event.data);
        this.handleMessage(playerId, msg);
      } catch (_) {}
    });

    server.addEventListener("close", () => this.handleDisconnect(playerId));
    server.addEventListener("error", () => this.handleDisconnect(playerId));

    this.sendTo(playerId, { type: "welcome", id: playerId });
    return new Response(null, { status: 101, webSocket: client });
  }

  handleMessage(playerId, msg) {
    if (msg.type === "join") {
      const rawName = String(msg.name || "Player").trim().slice(0, 12) || "Player";
      const usedColors = new Set([...this.players.values()].map((p) => p.color));
      const color = PLAYER_COLORS.find((c) => !usedColors.has(c)) || pick(PLAYER_COLORS);

      const isLateJoin = this.phase !== "lobby";
      const player = {
        id: playerId,
        name: rawName,
        color,
        x: 0.5,
        y: 0.5,
        prevCellKey: null,
        vx: 0,
        vy: 0,
        lives: isLateJoin ? 0 : 3,
        alive: !isLateJoin,
        falling: false,
        spectator: isLateJoin,
        occupiedCell: null,
      };
      this.players.set(playerId, player);

      if (!this.hostId || !this.players.has(this.hostId)) {
        this.hostId = playerId;
      }

      this.ensureLoop();
      this.broadcastState();
      return;
    }

    const player = this.players.get(playerId);
    if (!player) return;

    if (msg.type === "updateSettings") {
      if (playerId !== this.hostId || this.phase !== "lobby") return;
      const s = msg.settings || {};
      const size = Math.max(4, Math.min(10, Math.floor(Number(s.initialGridSize) || 6)));
      const colorMode = s.colorMode === "mono" ? "mono" : "color";
      let levels = Array.isArray(s.levels)
        ? s.levels.map(Number).filter((lv) => [1, 2, 3].includes(lv))
        : [1, 2, 3];
      if (levels.length === 0) levels = [1];

      const times = {
        1: Math.max(3, Math.min(30, Math.floor(Number(s.times?.[1]) || 6))),
        2: Math.max(3, Math.min(30, Math.floor(Number(s.times?.[2]) || 9))),
        3: Math.max(3, Math.min(30, Math.floor(Number(s.times?.[3]) || 12))),
      };
      this.settings = {
        initialGridSize: size,
        colorMode,
        levels: [...new Set(levels)].sort(),
        times,
      };
      this.broadcastState();
      return;
    }

    if (msg.type === "startGame") {
      if (playerId !== this.hostId) return;
      if (this.phase !== "lobby" && this.phase !== "gameover") return;
      this.startMatch();
      return;
    }

    if (msg.type === "backToLobby") {
      if (playerId !== this.hostId) return;
      this.phase = "lobby";
      this.winner = null;
      this.grid = [];
      this.question = null;
      for (const p of this.players.values()) {
        p.lives = 3;
        p.alive = true;
        p.falling = false;
        p.spectator = false;
        p.vx = 0;
        p.vy = 0;
      }
      this.broadcastState();
      return;
    }

    if (msg.type === "input") {
      const dx = Number(msg.dx) || 0;
      const dy = Number(msg.dy) || 0;
      const mag = Math.hypot(dx, dy);
      if (mag > 1) {
        player.vx = dx / mag;
        player.vy = dy / mag;
      } else {
        player.vx = dx;
        player.vy = dy;
      }
    }
  }

  handleDisconnect(playerId) {
    this.sockets.delete(playerId);
    this.players.delete(playerId);

    if (this.hostId === playerId) {
      const next = this.players.keys().next();
      this.hostId = next.done ? null : next.value;
    }

    if (this.players.size === 0) {
      if (this.loopTimer) {
        clearInterval(this.loopTimer);
        this.loopTimer = null;
      }
      this.phase = "lobby";
      return;
    }

    if (this.phase === "playing" || this.phase === "reveal") {
      this.checkWinnerCondition();
    }
    this.broadcastState();
  }

  ensureLoop() {
    if (this.loopTimer) return;
    this.lastTickTime = Date.now();
    // 30Hz (約33ms間隔) で滑らかに更新
    this.loopTimer = setInterval(() => this.tick(), 33);
  }

  // ==========================================
  // マッチ開始・ラウンド進行
  // ==========================================
  startMatch() {
    this.round = 0;
    this.winner = null;
    this.gridSize = this.settings.initialGridSize;
    this.isSoloMode = this.players.size === 1;

    for (const p of this.players.values()) {
      p.lives = 3;
      p.alive = true;
      p.falling = false;
      p.spectator = false;
      p.vx = 0;
      p.vy = 0;
    }

    this.placePlayersInitial();
    this.startNextRound(true);
  }

  placePlayersInitial() {
    const N = this.gridSize;
    const coords = [];
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        coords.push({ c, r });
      }
    }
    const shuffled = shuffle(coords);
    let idx = 0;
    for (const p of this.players.values()) {
      const spot = shuffled[idx % shuffled.length];
      p.x = spot.c + 0.5;
      p.y = spot.r + 0.5;
      p.occupiedCell = { col: spot.c, row: spot.r };
      p.prevCellKey = `${spot.c},${spot.r}`;
      idx++;
    }
  }

  findNearestEmptyCell(targetX, targetY, occupiedSet) {
    const N = this.gridSize;
    let best = null;
    let bestDist = Infinity;
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const key = `${c},${r}`;
        if (occupiedSet.has(key)) continue;
        const d = Math.hypot(c + 0.5 - targetX, r + 0.5 - targetY);
        if (d < bestDist) {
          bestDist = d;
          best = { col: c, row: r };
        }
      }
    }
    return best || { col: Math.floor(N / 2), row: Math.floor(N / 2) };
  }

  startNextRound(isFirstRound = false) {
    this.round += 1;
    const alivePlayers = [...this.players.values()].filter((p) => p.alive);
    const aliveCount = alivePlayers.length;

    // 盤面の段階的縮小（減りすぎ防止ロジック）
    if (!isFirstRound && !this.isSoloMode) {
      const ideal = Math.max(3, Math.ceil(Math.sqrt(aliveCount * 4)));
      if (this.gridSize > ideal) {
        const nextSize = Math.max(ideal, this.gridSize - 1);
        if (nextSize * nextSize >= aliveCount + 2) {
          this.gridSize = nextSize;
        }
      }
    }

    const N = this.gridSize;

    // プレイヤーの位置調整・落下者の真ん中リスポーン
    if (!isFirstRound) {
      const occupied = new Set();

      for (const p of alivePlayers) {
        if (!p.falling) {
          let c = Math.max(0, Math.min(N - 1, Math.floor(p.x)));
          let r = Math.max(0, Math.min(N - 1, Math.floor(p.y)));
          const key = `${c},${r}`;
          if (!occupied.has(key)) {
            occupied.add(key);
            p.x = Math.max(0.15, Math.min(N - 0.15, p.x));
            p.y = Math.max(0.15, Math.min(N - 0.15, p.y));
            p.occupiedCell = { col: Math.floor(p.x), row: Math.floor(p.y) };
            p.prevCellKey = `${p.occupiedCell.col},${p.occupiedCell.row}`;
          } else {
            const spot = this.findNearestEmptyCell(p.x, p.y, occupied);
            occupied.add(`${spot.col},${spot.row}`);
            p.x = spot.col + 0.5;
            p.y = spot.row + 0.5;
            p.occupiedCell = { col: spot.col, row: spot.row };
            p.prevCellKey = `${spot.col},${spot.row}`;
          }
        }
      }

      for (const p of alivePlayers) {
        if (p.falling) {
          p.falling = false;
          const spot = this.findNearestEmptyCell(N / 2, N / 2, occupied);
          occupied.add(`${spot.col},${spot.row}`);
          p.x = spot.col + 0.5;
          p.y = spot.row + 0.5;
          p.occupiedCell = { col: spot.col, row: spot.row };
          p.prevCellKey = `${spot.col},${spot.row}`;
        }
      }
    }

    // モード（色あり / 色無し）に応じた問題の抽選
    const level = pick(this.settings.levels);
    const isMono = this.settings.colorMode === "mono";

    let pool = QUESTION_TEMPLATES.filter((q) => {
      if (q.level !== level) return false;
      if (isMono && q.usesColor) return false;
      return true;
    });

    // 色ありモード時は、色を使う問題をやや優先（約70%）しつつ両方出題
    if (!isMono) {
      const colorPool = pool.filter((q) => q.usesColor);
      if (colorPool.length > 0 && Math.random() < 0.7) {
        pool = colorPool;
      }
    }

    const tpl = pick(pool.length > 0 ? pool : QUESTION_TEMPLATES.filter((q) => !isMono || !q.usesColor));

    const totalCells = N * N;
    const minSafe = Math.min(totalCells - 1, Math.max(aliveCount, Math.ceil(totalCells * 0.22)));
    const maxSafe = Math.min(totalCells - 1, Math.max(minSafe, Math.floor(totalCells * 0.42)));
    const targetSafe = randInt(minSafe, maxSafe);

    const cells = [];
    for (let i = 0; i < totalCells; i++) {
      const shouldBeSafe = i < targetSafe;
      let cell = tpl.makeCell(shouldBeSafe);
      let guard = 0;
      while (tpl.check(cell) !== shouldBeSafe && guard < 15) {
        cell = tpl.makeCell(shouldBeSafe);
        guard++;
      }
      cells.push({
        color: isMono ? "mono" : cell.color,
        value: cell.value,
        label: cell.label,
        isSafe: tpl.check(cell),
      });
    }

    this.grid = shuffle(cells);
    this.question = {
      level: tpl.level,
      formula: tpl.formula,
      explanation: tpl.explanation,
    };

    const durationSec = this.settings.times[tpl.level] || 8;
    this.phase = "playing";
    this.phaseEndsAt = Date.now() + durationSec * 1000;
    this.broadcastState();
  }

  // ==========================================
  // 判定・答え発表フェーズ
  // ==========================================
  evaluateRound() {
    const N = this.gridSize;
    for (const p of this.players.values()) {
      if (!p.alive) continue;
      const col = Math.max(0, Math.min(N - 1, Math.floor(p.x)));
      const row = Math.max(0, Math.min(N - 1, Math.floor(p.y)));
      const cell = this.grid[row * N + col];
      if (!cell || !cell.isSafe) {
        p.falling = true;
        p.lives = Math.max(0, p.lives - 1);
        if (p.lives <= 0) {
          p.alive = false;
          p.spectator = true;
        }
      } else {
        p.falling = false;
      }
    }

    this.phase = "reveal";
    this.phaseEndsAt = Date.now() + 4500;
    this.broadcastState();
  }

  checkWinnerCondition() {
    const alivePlayers = [...this.players.values()].filter((p) => p.alive);
    if (this.isSoloMode) {
      if (alivePlayers.length === 0) {
        this.phase = "gameover";
        this.winner = { soloScore: this.round - 1 };
        return true;
      }
      return false;
    }

    if (alivePlayers.length === 1) {
      const w = alivePlayers[0];
      this.phase = "gameover";
      this.winner = { id: w.id, name: w.name, color: w.color };
      return true;
    }
    if (alivePlayers.length === 0) {
      this.phase = "gameover";
      this.winner = { draw: true };
      return true;
    }
    return false;
  }

  // ==========================================
  // メインゲームループ (30Hz)
  // ==========================================
  tick() {
    const now = Date.now();
    const dt = Math.min(0.1, (now - this.lastTickTime) / 1000);
    this.lastTickTime = now;

    if (this.phase === "playing") {
      this.updateMovement(dt);
      if (now >= this.phaseEndsAt) {
        this.evaluateRound();
        return;
      }
      this.broadcastState();
    } else if (this.phase === "reveal") {
      if (now >= this.phaseEndsAt) {
        if (this.checkWinnerCondition()) {
          this.broadcastState();
        } else {
          this.startNextRound(false);
        }
      }
    }
  }

  // 自由移動 ＋ 他人占有マスのブロック ＋ 同時進入の押し出し処理
  updateMovement(dt) {
    const N = this.gridSize;
    const speed = Math.max(3.0, N * 0.62);
    const margin = 0.14;

    const alivePlayers = [...this.players.values()].filter((p) => p.alive);

    const ownerMap = new Map();
    for (const p of alivePlayers) {
      const c = Math.max(0, Math.min(N - 1, Math.floor(p.x)));
      const r = Math.max(0, Math.min(N - 1, Math.floor(p.y)));
      const key = `${c},${r}`;
      if (!ownerMap.has(key)) {
        ownerMap.set(key, p.id);
      }
    }

    for (const p of alivePlayers) {
      const curCol = Math.max(0, Math.min(N - 1, Math.floor(p.x)));
      const curRow = Math.max(0, Math.min(N - 1, Math.floor(p.y)));
      const curKey = `${curCol},${curRow}`;

      if (p.vx === 0 && p.vy === 0) {
        p.occupiedCell = { col: curCol, row: curRow };
        continue;
      }

      const tryMove = (tx, ty) => {
        const cx = Math.max(margin, Math.min(N - margin, tx));
        const cy = Math.max(margin, Math.min(N - margin, ty));
        const nc = Math.max(0, Math.min(N - 1, Math.floor(cx)));
        const nr = Math.max(0, Math.min(N - 1, Math.floor(cy)));
        const nKey = `${nc},${nr}`;
        const owner = ownerMap.get(nKey);
        if (owner && owner !== p.id) {
          return null;
        }
        return { x: cx, y: cy, col: nc, row: nr, key: nKey };
      };

      const targetX = p.x + p.vx * speed * dt;
      const targetY = p.y + p.vy * speed * dt;

      const res =
        tryMove(targetX, targetY) ||
        tryMove(targetX, p.y) ||
        tryMove(p.x, targetY);

      if (res) {
        if (res.key !== curKey) {
          if (ownerMap.get(curKey) === p.id) ownerMap.delete(curKey);
          ownerMap.set(res.key, p.id);
          p.prevCellKey = curKey;
        }
        p.x = res.x;
        p.y = res.y;
        p.occupiedCell = { col: res.col, row: res.row };
      } else {
        p.occupiedCell = { col: curCol, row: curRow };
      }
    }

    const cellOccupants = new Map();
    for (const p of alivePlayers) {
      const key = `${p.occupiedCell.col},${p.occupiedCell.row}`;
      if (!cellOccupants.has(key)) {
        cellOccupants.set(key, p);
      } else {
        const pushed = this.tryPushOut(p, cellOccupants);
        if (pushed) {
          p.x = pushed.col + 0.5;
          p.y = pushed.row + 0.5;
          p.occupiedCell = pushed;
          cellOccupants.set(`${pushed.col},${pushed.row}`, p);
        }
      }
    }
  }

  tryPushOut(player, occupiedMap) {
    const N = this.gridSize;
    const { col, row } = player.occupiedCell;

    if (player.prevCellKey && !occupiedMap.has(player.prevCellKey)) {
      const [pc, pr] = player.prevCellKey.split(",").map(Number);
      if (pc >= 0 && pc < N && pr >= 0 && pr < N) {
        return { col: pc, row: pr };
      }
    }

    const dirs = [
      [1, 0], [-1, 0], [0, 1], [0, -1],
    ];
    for (const [dc, dr] of dirs) {
      const nc = col + dc;
      const nr = row + dr;
      if (nc >= 0 && nc < N && nr >= 0 && nr < N) {
        if (!occupiedMap.has(`${nc},${nr}`)) {
          return { col: nc, row: nr };
        }
      }
    }
    return null;
  }

  // ==========================================
  // 状態送信
  // ==========================================
  sendTo(playerId, payload) {
    const ws = this.sockets.get(playerId);
    if (ws && ws.readyState === 1) {
      ws.send(JSON.stringify(payload));
    }
  }

  broadcastState() {
    const now = Date.now();
    const isReveal = this.phase === "reveal" || this.phase === "gameover";

    const payload = JSON.stringify({
      type: "state",
      phase: this.phase,
      hostId: this.hostId,
      settings: this.settings,
      round: this.round,
      gridSize: this.gridSize,
      timeLeftMs: Math.max(0, this.phaseEndsAt - now),
      totalTimeMs:
        this.phase === "playing" && this.question
          ? (this.settings.times[this.question.level] || 8) * 1000
          : 4500,
      question: this.question
        ? {
            level: this.question.level,
            formula: this.question.formula,
            explanation: isReveal ? this.question.explanation : null,
          }
        : null,
      grid: this.grid.map((c) => ({
        color: c.color,
        label: c.label,
        isSafe: isReveal ? c.isSafe : undefined,
      })),
      players: [...this.players.values()].map((p) => ({
        id: p.id,
        name: p.name,
        color: p.color,
        x: Math.round(p.x * 1000) / 1000,
        y: Math.round(p.y * 1000) / 1000,
        lives: p.lives,
        alive: p.alive,
        falling: p.falling,
        spectator: p.spectator,
        occupiedCell: p.occupiedCell,
      })),
      winner: this.winner,
      isSoloMode: this.isSoloMode,
    });

    for (const ws of this.sockets.values()) {
      if (ws.readyState === 1) {
        ws.send(payload);
      }
    }
  }
}
