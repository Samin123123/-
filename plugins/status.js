const { downloadContentFromMessage } = require("@whiskeysockets/baileys");

const state = {
  autoStatus: true,
  welcome: true,
  afkUsers: new Map()
};

async function streamToBuffer(stream) {
  let buffer = Buffer.from([]);
  for await (const chunk of stream) {
    buffer = Buffer.concat([buffer, chunk]);
  }
  return buffer;
}

async function handleAutoStatusAndAfk(sock, m, from, sender, body) {
  // 1. Auto Status View
  if (from === "status@broadcast" && state.autoStatus) {
    await sock.readMessages([m.key]).catch(() => {});
    return true;
  }

  // 2. AFK Check
  if (state.afkUsers.has(sender) && !body.startsWith(".afk")) {
    state.afkUsers.delete(sender);
    await sock.sendMessage(from, { text: `👋 স্বাগতম @${sender.split("@")[0]}, আপনি আবার অনলাইনে ফিরে এসেছেন!`, mentions: [sender] });
  }

  const mentioned = m.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
  for (const user of mentioned) {
    if (state.afkUsers.has(user)) {
      const info = state.afkUsers.get(user);
      await sock.sendMessage(from, {
        text: `💤 @${user.split("@")[0]} এখন *AFK (অফলাইন)* আছেন।\n📝 *কারণ:* ${info.reason}`,
        mentions: [user]
      }, { quoted: m });
    }
  }

  return false;
}

async function execute(ctx) {
  const { sock, m, from, sender, text, command } = ctx;

  if (command === "autostatus") {
    state.autoStatus = text.toLowerCase() === "on";
    await sock.sendMessage(from, { text: `👁️ Auto-Status View এখন *${state.autoStatus ? "ON ✅" : "OFF ❌"}*` }, { quoted: m });
    return true;
  }

  if (command === "welcome") {
    state.welcome = text.toLowerCase() === "on";
    await sock.sendMessage(from, { text: `🎉 Group Welcome এখন *${state.welcome ? "ON ✅" : "OFF ❌"}*` }, { quoted: m });
    return true;
  }

  if (command === "afk") {
    const reason = text || "ব্যস্ত আছি, পরে কথা হবে";
    state.afkUsers.set(sender, { reason, time: Date.now() });
    await sock.sendMessage(from, {
      text: `💤 @${sender.split("@")[0]} এখন *AFK মোডে* গেলেন।\n📝 *কারণ:* ${reason}`,
      mentions: [sender]
    }, { quoted: m });
    return true;
  }

  if (command === "save") {
    const quoted = m.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    if (!quoted) return sock.sendMessage(from, { text: "📥 যেকোনো স্ট্যাটাস বা মিডিয়ায় রিপ্লাই দিয়ে `.save` লিখুন!" }, { quoted: m }), true;

    const img = quoted.imageMessage;
    const vid = quoted.videoMessage;
    if (img || vid) {
      const type = img ? "image" : "video";
      const stream = await downloadContentFromMessage(img || vid, type);
      const buffer = await streamToBuffer(stream);
      const myJid = sock.user.id.split(":")[0] + "@s.whatsapp.net";
      await sock.sendMessage(myJid, { [type]: buffer, caption: "⚡ *Saved by 𝐋𝐎𝐕𝐄𝐋𝐘 𝐁𝐎𝐘 • 𝐗𝐕𝟐*" });
      await sock.sendMessage(from, { text: "✅ স্ট্যাটাসটি আপনার ইনবক্সে সেভ করা হয়েছে!" }, { quoted: m });
    }
    return true;
  }

  return false;
}

module.exports = { execute, handleAutoStatusAndAfk, state };
