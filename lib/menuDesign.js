const config = require("../config");

function formatUptime(ms) {
  const sec = Math.floor((ms / 1000) % 60);
  const min = Math.floor((ms / (1000 * 60)) % 60);
  const hr = Math.floor((ms / (1000 * 60 * 60)) % 24);
  const day = Math.floor(ms / (1000 * 60 * 60 * 24));
  return `${day}d ${hr}h ${min}m ${sec}s`;
}

function generatePremiumMenu(senderName, startTime) {
  const uptime = formatUptime(Date.now() - startTime);
  const p = config.prefix;

  return `╔══════════════════════════╗
║   ⚡ 𝐋𝐎𝐕𝐄𝐋𝐘 𝐁𝐎𝐘 • 𝐗𝐕𝟐 ⚡   ║
╚══════════════════════════╝
┌───「 👑 𝐒𝐘𝐒𝐓𝐄𝐌 𝐈𝐍𝐅𝐎 」───
│ ✦ 𝗨𝘀𝗲𝗿    : ${senderName}
│ ✦ 𝗢𝘄𝗻𝗲𝗿   : ${config.ownerName}
│ ✦ 𝗣𝗿𝗲𝗳𝗶𝘅  : [ ${p} ]
│ ✦ 𝗥𝘂𝗻𝘁𝗶𝗺𝗲 : ${uptime}
│ ✦ 𝗦𝗵𝗶𝗲𝗹𝗱  : Anti-Bug Active 🛡️
└──────────────────────────

┌───「 🤖 𝐀𝐈 & 𝐒𝐌𝐀𝐑𝐓 𝐁𝐎𝐓 」───
│ ◈ ${p}ai <যেকোনো প্রশ্ন>
│ ◈ ${p}gpt <স্মার্ট উত্তর>
│ ◈ ${p}img <AI ছবি তৈরি>
│ ◈ ${p}tts <লেখা থেকে ভয়েস>
│ ◈ ${p}tr <ভাষা অনুবাদ>
└──────────────────────────

┌───「 📥 𝐌𝐄𝐃𝐈𝐀 𝐃𝐎𝐖𝐍𝐋𝐎𝐀𝐃𝐄𝐑 」───
│ ◈ ${p}song <গানের নাম>
│ ◈ ${p}play <অডিও প্লে>
│ ◈ ${p}video <ভিডিওর নাম>
│ ◈ ${p}insta <Instagram লিংক>
│ ◈ ${p}fb <Facebook লিংক>
│ ◈ ${p}tiktok <TikTok লিংক>
└──────────────────────────

┌───「 🛡️ 𝐆𝐑𝐎𝐔𝐏 & 𝐒𝐄𝐂𝐔𝐑𝐈𝐓𝐘 」───
│ ◈ ${p}antibug on/off
│ ◈ ${p}antidelete on/off
│ ◈ ${p}antilink on/off
│ ◈ ${p}tagall <মেসেজ>
│ ◈ ${p}hidetag <মেসেজ>
│ ◈ ${p}kick / ${p}add
│ ◈ ${p}promote / ${p}demote
│ ◈ ${p}group open/close
└──────────────────────────

┌───「 🎨 𝐒𝐓𝐈𝐂𝐊𝐄𝐑 & 𝐂𝐎𝐍𝐕𝐄𝐑𝐓𝐄𝐑 」───
│ ◈ ${p}sticker / ${p}s (ফটো/ভিডিও)
│ ◈ ${p}toimg (স্টিকার থেকে ছবি)
│ ◈ ${p}vv (View-Once আনলক)
│ ◈ ${p}fancy <স্টাইলিশ নাম>
│ ◈ ${p}qr <টেক্সট থেকে QR>
└──────────────────────────

┌───「 ⚙️ 𝐎𝐖𝐍𝐄𝐑 & 𝐒𝐄𝐑𝐕𝐄𝐑 」───
│ ◈ ${p}ping (বট স্পিড চেক)
│ ◈ ${p}alive (সার্ভার স্ট্যাটাস)
│ ◈ ${p}owner (ওনার নম্বর)
│ ◈ ${p}pair (টেলিগ্রাম লিংক)
└──────────────────────────
⚡ *Powered by 𝐋𝐎𝐕𝐄𝐋𝐘 𝐁𝐎𝐘 • 𝐗𝐕𝟐* ⚡`;
}

module.exports = { generatePremiumMenu, formatUptime };
