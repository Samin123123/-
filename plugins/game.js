const tttGames = new Map();

function renderBoard(b) {
  const symbols = b.map((v, i) => v || `${i + 1}️⃣`);
  return `${symbols[0]}${symbols[1]}${symbols[2]}\n${symbols[3]}${symbols[4]}${symbols[5]}\n${symbols[6]}${symbols[7]}${symbols[8]}`;
}

function checkWin(b) {
  const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  for (const [a, c, d] of lines) {
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
  }
  return b.includes(null) ? null : "DRAW";
}

async function handleGameMove(sock, m, from, sender, body) {
  const game = tttGames.get(from);
  if (!game) return false;
  const num = parseInt(body.trim());
  if (isNaN(num) || num < 1 || num > 9) return false;

  const currentPlayer = game.turn === "❌" ? game.p1 : game.p2;
  if (sender !== currentPlayer) return false;
  if (game.board[num - 1] !== null) return false;

  game.board[num - 1] = game.turn;
  const winner = checkWin(game.board);

  if (winner) {
    tttGames.delete(from);
    const winText = winner === "DRAW"
      ? "🤝 খেলা ড্র হয়েছে!"
      : `🏆 অভিনন্দন @${currentPlayer.split("@")[0]} জিতে গেছে!`;
    await sock.sendMessage(from, {
      text: `${renderBoard(game.board)}\n\n${winText}`,
      mentions: [game.p1, game.p2]
    });
    return true;
  }

  game.turn = game.turn === "❌" ? "⭕" : "❌";
  const nextPlayer = game.turn === "❌" ? game.p1 : game.p2;
  await sock.sendMessage(from, {
    text: `${renderBoard(game.board)}\n\nএখন চাল দেবে (${game.turn}): @${nextPlayer.split("@")[0]} (১-৯ লিখুন)`,
    mentions: [nextPlayer]
  });
  return true;
}

async function execute(ctx) {
  const { sock, m, from, sender, command } = ctx;
  const mentioned = m.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];

  if (command === "ttt") {
    const opponent = mentioned[0];
    if (!opponent || opponent === sender) {
      return sock.sendMessage(from, { text: "🎮 কার সাথে খেলবেন তাকে মেনশন করুন! উদাহরণ: `.ttt @friend`" }, { quoted: m }), true;
    }
    const board = Array(9).fill(null);
    tttGames.set(from, { p1: sender, p2: opponent, board, turn: "❌" });
    await sock.sendMessage(from, {
      text: `🎮 *TIC-TAC-TOE শুরু!*\n❌: @${sender.split("@")[0]}\n⭕: @${opponent.split("@")[0]}\n\n${renderBoard(board)}\n\nপ্রথম চাল (❌): @${sender.split("@")[0]} (১-৯ সংখ্যা লিখুন)`,
      mentions: [sender, opponent]
    });
    return true;
  }

  if (command === "truth") {
    const truths = [
      "সত্যি করে বলো, তোমার প্রথম ক্রাশ কে ছিল?",
      "ফোনের গ্যালারিতে সবচেয়ে গোপন কী ছবি আছে?",
      "আজ পর্যন্ত সবচেয়ে বড় কী মিথ্যা বলেছো?",
      "এই গ্রুপের কাকে তোমার সবচেয়ে বেশি ভালো লাগে?"
    ];
    await sock.sendMessage(from, { text: `🔥 *TRUTH:* ${truths[Math.floor(Math.random() * truths.length)]}` }, { quoted: m });
    return true;
  }

  if (command === "dare") {
    const dares = [
      "গ্রুপে এখনই একটা ফানি ভয়েস নোট পাঠাও!",
      "তোমার ক্রাশকে 'I love you' লিখে স্ক্রিনশট দাও!",
      "পরের ১০ মিনিট শুধু ইমোজি দিয়ে কথা বলবে!",
      "তোমার ফোনের ব্যাটারি কত পার্সেন্ট আছে সত্যি বলো!"
    ];
    await sock.sendMessage(from, { text: `⚡ *DARE:* ${dares[Math.floor(Math.random() * dares.length)]}` }, { quoted: m });
    return true;
  }

  if (command === "ship") {
    const target = mentioned[0];
    if (!target) return sock.sendMessage(from, { text: "💘 কাউকে মেনশন করুন! উদাহরণ: `.ship @user`" }, { quoted: m }), true;
    const percent = Math.floor(Math.random() * 101);
    await sock.sendMessage(from, {
      text: `💘 *LOVE CALCULATOR*\n@${sender.split("@")[0]} ❤️ @${target.split("@")[0]}\n📊 *Match:* ${percent}% ${percent > 75 ? "🔥 পারফেক্ট জুটি!" : "💞 ভালোই জমবে!"}`,
      mentions: [sender, target]
    });
    return true;
  }

  if (command === "roast") {
    const target = mentioned[0] || sender;
    const roasts = [
      "তোর চেহারা দেখলে ফোনের ফেস-লকও হ্যাং হয়ে যায়!",
      "তোর বুদ্ধি এতই কম যে গুগলও তোকে সার্চ করলে 'Did you mean: গাধা?' দেখায়!",
      "তুই এতটাই অলস যে স্বপ্নেও শুয়ে থাকিস!"
    ];
    await sock.sendMessage(from, {
      text: `🔥 @${target.split("@")[0]} — ${roasts[Math.floor(Math.random() * roasts.length)]}`,
      mentions: [target]
    });
    return true;
  }

  if (command === "joke") {
    const jokes = [
      "শিক্ষক: বলো তো, পৃথিবী গোল কেন?\nছাত্র: স্যার, চারকোনা হলে কোণায় ধাক্কা লেগে মানুষ পড়ে যেত তাই!",
      "বন্ধু ১: ভাই, তোর ফোনে চার্জ থাকে না কেন?\nবন্ধু ২: কারণ আমি ফোনের চেয়ে তোর বকবক বেশি শুনি!"
    ];
    await sock.sendMessage(from, { text: `😂 *JOKE:*\n${jokes[Math.floor(Math.random() * jokes.length)]}` }, { quoted: m });
    return true;
  }

  return false;
}

module.exports = { execute, handleGameMove };
