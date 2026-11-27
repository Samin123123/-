const axios = require("axios");

async function execute(ctx) {
  const { sock, m, from, text, command } = ctx;

  if (command === "lyrics") {
    if (!text) return sock.sendMessage(from, { text: "🎶 গানের নাম লিখুন! উদাহরণ: `.lyrics Tum Hi Ho`" }, { quoted: m }), true;
    await sock.sendMessage(from, { react: { text: "🎶", key: m.key } });
    try {
      const res = await axios.get(`https://api.lyrics.ovh/v1/${encodeURIComponent(text.split("-")[0] || "Arijit")}/${encodeURIComponent(text)}`);
      if (!res.data?.lyrics) throw new Error("Not found");
      await sock.sendMessage(from, { text: `🎶 *LYRICS: ${text}*\n\n${res.data.lyrics.slice(0, 3500)}` }, { quoted: m });
    } catch {
      const aiRes = await axios.get(`https://text.pollinations.ai/${encodeURIComponent("Write full song lyrics for: " + text)}`);
      await sock.sendMessage(from, { text: `🎶 *LYRICS: ${text}*\n\n${aiRes.data}` }, { quoted: m });
    }
    return true;
  }

  if (command === "weather") {
    if (!text) return sock.sendMessage(from, { text: "🌦️ শহরের নাম দিন! উদাহরণ: `.weather Mumbai`" }, { quoted: m }), true;
    try {
      const res = await axios.get(`https://wttr.in/${encodeURIComponent(text)}?format=3`);
      await sock.sendMessage(from, { text: `🌦️ *WEATHER REPORT*\n${res.data}` }, { quoted: m });
    } catch {
      await sock.sendMessage(from, { text: "❌ আবহাওয়ার তথ্য পাওয়া যায়নি।" }, { quoted: m });
    }
    return true;
  }

  if (command === "wiki") {
    if (!text) return sock.sendMessage(from, { text: "📚 বিষয় লিখুন! উদাহরণ: `.wiki Mumbai`" }, { quoted: m }), true;
    try {
      const res = await axios.get(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(text)}`);
      await sock.sendMessage(from, { text: `📚 *WIKIPEDIA: ${res.data.title}*\n\n${res.data.extract}` }, { quoted: m });
    } catch {
      await sock.sendMessage(from, { text: "❌ উইকিপিডিয়ায় তথ্য পাওয়া যায়নি।" }, { quoted: m });
    }
    return true;
  }

  if (command === "google") {
    if (!text) return sock.sendMessage(from, { text: "🔍 কী খুঁজতে চান লিখুন! উদাহরণ: `.google Free Fire OB update`" }, { quoted: m }), true;
    const res = await axios.get(`https://text.pollinations.ai/${encodeURIComponent("Give concise Google search summary with key facts for: " + text)}`);
    await sock.sendMessage(from, { text: `🔍 *SEARCH RESULT:*\n\n${res.data}` }, { quoted: m });
    return true;
  }

  if (command === "apk") {
    if (!text) return sock.sendMessage(from, { text: "📱 অ্যাপের নাম লিখুন! উদাহরণ: `.apk WhatsApp`" }, { quoted: m }), true;
    const link = `https://d.apkpure.com/b/APK/${encodeURIComponent(text)}?version=latest`;
    const searchUrl = `https://apkpure.com/search?q=${encodeURIComponent(text)}`;
    await sock.sendMessage(
      from,
      { text: `📱 *APK DOWNLOADER (${text})*\n\n🔗 *Search & Direct Link:*\n${searchUrl}\n\n⚡ *Powered by 𝐋𝐎𝐕𝐄𝐋𝐘 𝐁𝐎𝐘 • 𝐗𝐕𝟐*` },
      { quoted: m }
    );
    return true;
  }

  return false;
}

module.exports = { execute };
