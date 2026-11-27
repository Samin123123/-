const yts = require("yt-search");
const axios = require("axios");

async function execute(ctx) {
  const { sock, m, from, text, command } = ctx;

  if (command === "song" || command === "play") {
    if (!text) return sock.sendMessage(from, { text: "🎵 গানের নাম লিখুন! উদাহরণ: `.song Kesariya`" }, { quoted: m }), true;
    await sock.sendMessage(from, { react: { text: "🎵", key: m.key } });
    const search = await yts(text);
    const vid = search.videos[0];
    if (!vid) return sock.sendMessage(from, { text: "❌ গানটি খুঁজে পাওয়া যায়নি।" }, { quoted: m }), true;

    try {
      const api = await axios.get(`https://api.siputzx.my.id/api/d/ytmp3?url=${encodeURIComponent(vid.url)}`);
      const dlUrl = api.data?.data?.dl;
      if (!dlUrl) throw new Error("No DL");
      await sock.sendMessage(
        from,
        {
          audio: { url: dlUrl },
          mimetype: "audio/mpeg",
          contextInfo: {
            externalAdReply: {
              title: vid.title,
              body: "𝐋𝐎𝐕𝐄𝐋𝐘 𝐁𝐎𝐘 • 𝐗𝐕𝟐 Music",
              thumbnailUrl: vid.thumbnail,
              sourceUrl: vid.url,
              mediaType: 1
            }
          }
        },
        { quoted: m }
      );
    } catch {
      await sock.sendMessage(from, { text: `🎬 *${vid.title}*\n🔗 ${vid.url}\n⚠️ অডিও সার্ভার সাময়িক ব্যস্ত।` }, { quoted: m });
    }
    return true;
  }

  if (command === "video") {
    if (!text) return sock.sendMessage(from, { text: "🎬 ভিডিওর নাম লিখুন! উদাহরণ: `.video Free Fire montage`" }, { quoted: m }), true;
    await sock.sendMessage(from, { react: { text: "🎬", key: m.key } });
    const search = await yts(text);
    const vid = search.videos[0];
    if (!vid) return sock.sendMessage(from, { text: "❌ ভিডিও পাওয়া যায়নি।" }, { quoted: m }), true;

    try {
      const api = await axios.get(`https://api.siputzx.my.id/api/d/ytmp4?url=${encodeURIComponent(vid.url)}`);
      const dlUrl = api.data?.data?.dl;
      if (!dlUrl) throw new Error("No DL");
      await sock.sendMessage(from, { video: { url: dlUrl }, caption: `🎬 *${vid.title}*\n⚡ *𝐋𝐎𝐕𝐄𝐋𝐘 𝐁𝐎𝐘 • 𝐗𝐕𝟐*` }, { quoted: m });
    } catch {
      await sock.sendMessage(from, { text: `🎬 *${vid.title}*\n🔗 ${vid.url}` }, { quoted: m });
    }
    return true;
  }

  if (command === "insta" || command === "fb" || command === "tiktok") {
    if (!text) return sock.sendMessage(from, { text: `📥 লিংক দিন! উদাহরণ: \`.${command} <url>\`` }, { quoted: m }), true;
    await sock.sendMessage(from, { react: { text: "📥", key: m.key } });
    try {
      const api = await axios.get(`https://api.siputzx.my.id/api/d/igdl?url=${encodeURIComponent(text)}`);
      const mediaUrl = api.data?.data?.[0]?.url;
      if (!mediaUrl) throw new Error("No Media");
      await sock.sendMessage(from, { video: { url: mediaUrl }, caption: "⚡ *Downloaded by 𝐋𝐎𝐕𝐄𝐋𝐘 𝐁𝐎𝐘 • 𝐗𝐕𝟐*" }, { quoted: m });
    } catch {
      await sock.sendMessage(from, { text: "❌ লিংকটি প্রাইভেট বা ডাউনলোড করা সম্ভব হয়নি।" }, { quoted: m });
    }
    return true;
  }

  return false;
}

module.exports = { execute };
