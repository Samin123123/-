async function execute(ctx) {
  const { sock, m, from, text, command, isGroup } = ctx;
  const groupCommands = ["tagall", "hidetag", "kick", "add", "promote", "demote", "group"];
  if (!groupCommands.includes(command)) return false;

  if (!isGroup) {
    await sock.sendMessage(from, { text: "⚠️ এই কমান্ডটি শুধুমাত্র গ্রুপে কাজ করবে!" }, { quoted: m });
    return true;
  }

  const metadata = await sock.groupMetadata(from);
  const participants = metadata.participants;
  const mentioned = m.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
  const quotedUser = m.message?.extendedTextMessage?.contextInfo?.participant;
  const targetUser = mentioned[0] || quotedUser;

  if (command === "tagall") {
    let msg = `╔══════════════════════╗\n║  📢 𝐆𝐑𝐎𝐔𝐏 𝐌𝐄𝐍𝐓𝐈𝐎𝐍  ║\n╚══════════════════════╝\n📝 *মেসেজ:* ${text || "সবাই মনোযোগ দিন!"}\n\n`;
    const mentions = [];
    for (const p of participants) {
      msg += `◈ @${p.id.split("@")[0]}\n`;
      mentions.push(p.id);
    }
    await sock.sendMessage(from, { text: msg, mentions }, { quoted: m });
    return true;
  }

  if (command === "hidetag") {
    const mentions = participants.map((p) => p.id);
    await sock.sendMessage(from, { text: text || "⚡ 𝐋𝐎𝐕𝐄𝐋𝐘 𝐁𝐎𝐘 • 𝐗𝐕𝟐 Notice", mentions });
    return true;
  }

  if (command === "kick") {
    if (!targetUser) return sock.sendMessage(from, { text: "⚠️ যাকে রিমুভ করবেন তাকে মেনশন বা রিপ্লাই দিন।" }, { quoted: m }), true;
    await sock.groupParticipantsUpdate(from, [targetUser], "remove");
    await sock.sendMessage(from, { text: "✅ গ্রুপ থেকে রিমুভ করা হয়েছে।" });
    return true;
  }

  if (command === "add") {
    const num = text.replace(/[^0-9]/g, "");
    if (!num) return sock.sendMessage(from, { text: "⚠️ নম্বর দিন! উদাহরণ: `.add 919876543210`" }, { quoted: m }), true;
    await sock.groupParticipantsUpdate(from, [num + "@s.whatsapp.net"], "add");
    await sock.sendMessage(from, { text: "✅ গ্রুপে অ্যাড রিকোয়েস্ট পাঠানো হয়েছে।" });
    return true;
  }

  if (command === "promote") {
    if (!targetUser) return sock.sendMessage(from, { text: "⚠️ কাকে অ্যাডমিন করবেন মেনশন করুন।" }, { quoted: m }), true;
    await sock.groupParticipantsUpdate(from, [targetUser], "promote");
    await sock.sendMessage(from, { text: "👑 নতুন অ্যাডমিন বানানো হয়েছে!" });
    return true;
  }

  if (command === "demote") {
    if (!targetUser) return sock.sendMessage(from, { text: "⚠️ কাকে অ্যাডমিন থেকে সরাবেন মেনশন করুন।" }, { quoted: m }), true;
    await sock.groupParticipantsUpdate(from, [targetUser], "demote");
    await sock.sendMessage(from, { text: "📉 অ্যাডমিন পদ থেকে সরানো হয়েছে।" });
    return true;
  }

  if (command === "group") {
    if (text === "close") {
      await sock.groupSettingUpdate(from, "announcement");
      await sock.sendMessage(from, { text: "🔒 গ্রুপ লক করা হয়েছে (শুধু অ্যাডমিন মেসেজ দিতে পারবে)।" });
    } else if (text === "open") {
      await sock.groupSettingUpdate(from, "not_announcement");
      await sock.sendMessage(from, { text: "🔓 গ্রুপ আনলক করা হয়েছে (সবাই মেসেজ দিতে পারবে)।" });
    } else {
      await sock.sendMessage(from, { text: "ব্যবহার: `.group open` অথবা `.group close`" });
    }
    return true;
  }

  return false;
}

module.exports = { execute };
