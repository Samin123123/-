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
┌───「 👑 𝐒𝐘𝐒𝐓𝐄𝐌 & 𝐔𝐒𝐄𝐑 」───
│ ✦ 𝗨𝘀𝗲𝗿    : ${senderName}
│ ✦ 𝗢𝘄𝗻𝗲𝗿   : ${config.ownerName}
│ ✦ 𝗣𝗿𝗲𝗳𝗶𝘅  : [ ${p} ]
│ ✦ 𝗥𝘂𝗻𝘁𝗶𝗺𝗲 : ${uptime}
│ ✦ 𝗦𝗵𝗶𝗲𝗹𝗱  : Anti-Bug Active 🛡️
└──────────────────────────

┌───「 🤖 𝐀𝐈 & 𝐒𝐌𝐀𝐑𝐓 𝐓𝐎𝐎𝐋𝐒 」───
│ ◈ ${p}ai <প্রশ্ন>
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
│ ◈ ${p}apk <অ্যাপ ডাউনলোড>
└──────────────────────────

┌───「 🔍 𝐒𝐄𝐀𝐑𝐂𝐇 & 𝐈𝐍𝐅𝐎 」───
│ ◈ ${p}google <সার্চ>
│ ◈ ${p}wiki <উইকিপিডিয়া>
│ ◈ ${p}lyrics <গানের লিরিক্স>
│ ◈ ${p}weather <শহরের নাম>
└──────────────────────────

┌───「 🎧 𝐀𝐔𝐃𝐈𝐎 & 𝐕𝐎𝐈𝐂𝐄 𝐅𝐗 」───
│ ◈ ${p}bass (হেভি বেস বুস্ট)
│ ◈ ${p}robot (রোবট ভয়েস)
│ ◈ ${p}deep (গভীর ভয়েস)
│ ◈ ${p}nightcore (হাই পিচ)
│ ◈ ${p}slow / ${p}fast
│ ◈ ${p}tomp3 (ভিডিও থেকে MP3)
└──────────────────────────

┌───「 🛡️ 𝐆𝐑𝐎𝐔𝐏 & 𝐒𝐄𝐂𝐔𝐑𝐈𝐓𝐘 」───
│ ◈ ${p}antibug on/off
│ ◈ ${p}antidelete on/off
│ ◈ ${p}antilink on/off
│ ◈ ${p}welcome on/off
│ ◈ ${p}tagall / ${p}hidetag
│ ◈ ${p}kick / ${p}add
│ ◈ ${p}promote / ${p}demote
│ ◈ ${p}group open/close
└──────────────────────────

┌───「 👁️ 𝐒𝐓𝐀𝐓𝐔𝐒 & 𝐀𝐔𝐓𝐎 」───
│ ◈ ${p}autostatus on/off
│ ◈ ${p}save (স্ট্যাটাস সেভ)
│ ◈ ${p}afk <কারণ> (অফলাইন মোড)
└──────────────────────────

┌───「 🎮 𝐆𝐀𝐌𝐄𝐒 & 𝐅𝐔𝐍 」───
│ ◈ ${p}ttt @user (Tic-Tac-Toe)
│ ◈ ${p}truth / ${p}dare
│ ◈ ${p}ship @user (লাভ মিটার)
│ ◈ ${p}roast @user / ${p}joke
└──────────────────────────

┌───「 🎨 𝐒𝐓𝐈𝐂𝐊𝐄𝐑 & 𝐔𝐓𝐈𝐋𝐒 」───
│ ◈ ${p}sticker / ${p}s
│ ◈ ${p}vv (View-Once আনলক)
│ ◈ ${p}fancy <স্টাইলিশ নাম>
│ ◈ ${p}qr <লিংক থেকে QR>
│ ◈ ${p}ping / ${p}alive / ${p}owner
└──────────────────────────

📢 *𝐎𝐅𝐅𝐈𝐂𝐈𝐀𝐋 𝐂𝐇𝐀𝐍𝐍𝐄𝐋 (View Link):*
🔗 ${config.channelLink}`;
}

module.exports = { generatePremiumMenu, formatUptime };
