const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
const { Sticker, StickerTypes } = require("wa-sticker-formatter");
const config = require("../config");
const { formatUptime } = require("../lib/menuDesign");

async function streamToBuffer(stream) {
  let buffer = Buffer.from([]);
  for await (const chunk of stream) {
    buffer = Buffer.concat([buffer, chunk]);
  }
  return buffer;
}

async function execute(ctx) {
  const { sock, m, from, text, command, startTime } = ctx;

  if (command === "ping") {
    const start = Date.now();
    const sent = await sock.sendMessage(from, { text: "⚡ স্পিড চেক হচ্ছে..." }, { quoted: m });
    const speed = Date.now() - start;
    await sock.sendMessage(from, {
      text: `⚡ *𝐋𝐎𝐕𝐄𝐋𝐘 𝐁𝐎𝐘 • 𝐗𝐕𝟐 SPEED*\n🚀 *Response:* ${speed} ms\n⏱️ *Uptime:* ${formatUptime(Date.now() - startTime)}`,
      edit: sent.key
    });
    return true;
  }

  if (command === "alive" || command === "owner") {
    await sock.sendMessage(
      from,
      {
        text: `╔══════════════════════╗\n║  ⚡ 𝐋𝐎𝐕𝐄𝐋𝐘 𝐁𝐎𝐘 • 𝐗𝐕𝟐  ║\n╚══════════════════════╝\n👑 *Owner:* ${config.ownerName}\n📱 *Number:* wa.me/${config.ownerNumber}\n🟢 *Status:* 24/7 Active & Fast\n⏱️ *Uptime:* ${formatUptime(Date.now() - startTime)}`
      },
      { quoted: m }
    );
    return true;
  }

  if (command === "sticker" || command === "s") {
    const quoted = m.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    const targetMsg = quoted || m.message;
    const imgMsg = targetMsg?.imageMessage;
    const vidMsg = targetMsg?.videoMessage;

    if (!imgMsg && !vidMsg) {
      return sock.sendMessage(from, { text: "🎨 কোনো ছবি বা ছোট ভিডিওতে রিপ্লাই দিয়ে `.sticker` লিখুন!" }, { quoted: m }), true;
    }

    const type = imgMsg ? "image" : "video";
    const stream = await downloadContentFromMessage(imgMsg || vidMsg, type);
    const buffer = await streamToBuffer(stream);

    const sticker = new Sticker(buffer, {
      pack: "𝐋𝐎𝐕𝐄𝐋𝐘 𝐁𝐎𝐘 • 𝐗𝐕𝟐",
      author: config.ownerName,
      type: StickerTypes.FULL,
      quality: 75
    });

    await sock.sendMessage(from, await sticker.toMessage(), { quoted: m });
    return true;
  }

  if (command === "vv") {
    const quoted = m.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    const viewOnce = quoted?.viewOnceMessageV2?.message || quoted?.viewOnceMessage?.message;
    if (!viewOnce) {
      return sock.sendMessage(from, { text: "👁️ যেকোনো View-Once ছবি বা ভিডিওতে রিপ্লাই দিয়ে `.vv` লিখুন!" }, { quoted: m }), true;
    }

    const mediaMsg = viewOnce.imageMessage || viewOnce.videoMessage;
    const type = viewOnce.imageMessage ? "image" : "video";
    const stream = await downloadContentFromMessage(mediaMsg, type);
    const buffer = await streamToBuffer(stream);

    await sock.sendMessage(
      from,
      { [type]: buffer, caption: "🔓 *Unlocked by 𝐋𝐎𝐕𝐄𝐋𝐘 𝐁𝐎𝐘 • 𝐗𝐕𝟐*" },
      { quoted: m }
    );
    return true;
  }

  if (command === "fancy") {
    if (!text) return sock.sendMessage(from, { text: "✨ নাম লিখুন! উদাহরণ: `.fancy Samin Bhai`" }, { quoted: m }), true;
    const styles = [
      `⚡ ꧁༒☬ ${text} ☬༒꧂ ⚡`,
      `👑 ★彡[ ${text} ]彡★ 👑`,
      `🔥 ▄︻デ${text}══━一 🔥`,
      `💎 ✦•┈๑⋅⋯ ${text} ⋯⋅๑┈•✦ 💎`
    ];
    await sock.sendMessage(from, { text: `✨ *FANCY STYLES:*\n\n${styles.join("\n\n")}` }, { quoted: m });
    return true;
  }

  if (command === "qr") {
    if (!text) return sock.sendMessage(from, { text: "📱 টেক্সট বা লিংক দিন! উদাহরণ: `.qr https://t.me/LovelyBoyXV2`" }, { quoted: m }), true;
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(text)}`;
    await sock.sendMessage(from, { image: { url: qrUrl }, caption: `📱 *QR Code:* ${text}` }, { quoted: m });
    return true;
  }

  return false;
}

module.exports = { execute };
