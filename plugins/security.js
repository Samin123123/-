const config = require("../config");

const settings = {
  antiBug: config.antiBug,
  antiDelete: config.antiDelete,
  antiLink: false
};

async function runAutoProtection(sock, m, from, sender, body, isGroup) {
  // 1. Anti-Bug / Crash Message Blocker (Blocks huge lag/unicode bomb texts)
  if (settings.antiBug && !m.key.fromMe && body && body.length > 4500) {
    await sock.sendMessage(from, { delete: m.key }).catch(() => {});
    await sock.sendMessage(from, {
      text: `🛡️ *𝐋𝐎𝐕𝐄𝐋𝐘 𝐁𝐎𝐘 • 𝐗𝐕𝟐 ANTI-BUG SHIELD*\n⚠️ @${sender.split("@")[0]} একটি সন্দেহজনক বাগ/ল্যাগ মেসেজ পাঠিয়েছিল, যা অটোমেটিক ব্লক ও ডিলিট করা হয়েছে!`,
      mentions: [sender]
    });
    return true;
  }

  // 2. Anti-Link in Groups
  if (settings.antiLink && isGroup && !m.key.fromMe && /chat\.whatsapp\.com\//i.test(body)) {
    await sock.sendMessage(from, { delete: m.key }).catch(() => {});
    await sock.sendMessage(from, {
      text: `🚫 @${sender.split("@")[0]} এই গ্রুপে WhatsApp লিংক শেয়ার করা নিষেধ!`,
      mentions: [sender]
    });
    return true;
  }

  return false;
}

async function onMessageDelete(sock, updates, messageStore) {
  if (!settings.antiDelete) return;
  for (const update of updates) {
    if (update.update.message === null || update.update.messageStubType === 68) {
      const saved = messageStore.get(update.key.id);
      if (saved && saved.message) {
        const sender = saved.key.participant || saved.key.remoteJid;
        const text =
          saved.message.conversation ||
          saved.message.extendedTextMessage?.text ||
          "[মিডিয়া / ফটো / ভয়েস মেসেজ]";
        await sock.sendMessage(saved.key.remoteJid, {
          text: `╭─「 👁️ 𝐀𝐍𝐓𝐈-𝐃𝐄𝐋𝐄𝐓𝐄 𝐑𝐄𝐂𝐎𝐕𝐄𝐑𝐘 」\n│ 👤 *Sender:* @${sender.split("@")[0]}\n│ 💬 *Deleted:* ${text}\n╰──────────────────────`,
          mentions: [sender]
        }).catch(() => {});
      }
    }
  }
}

async function execute(ctx) {
  const { sock, m, from, text, command } = ctx;

  if (command === "antibug") {
    settings.antiBug = text.toLowerCase() === "on";
    await sock.sendMessage(from, { text: `🛡️ Anti-Bug Shield এখন *${settings.antiBug ? "ON ✅" : "OFF ❌"}*` }, { quoted: m });
    return true;
  }

  if (command === "antidelete") {
    settings.antiDelete = text.toLowerCase() === "on";
    await sock.sendMessage(from, { text: `👁️ Anti-Delete এখন *${settings.antiDelete ? "ON ✅" : "OFF ❌"}*` }, { quoted: m });
    return true;
  }

  if (command === "antilink") {
    settings.antiLink = text.toLowerCase() === "on";
    await sock.sendMessage(from, { text: `🔗 Anti-Link এখন *${settings.antiLink ? "ON ✅" : "OFF ❌"}*` }, { quoted: m });
    return true;
  }

  return false;
}

module.exports = { execute, runAutoProtection, onMessageDelete };
