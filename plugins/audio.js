const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
const ffmpeg = require("fluent-ffmpeg");
const fs = require("fs-extra");
const path = require("path");

async function streamToBuffer(stream) {
  let buffer = Buffer.from([]);
  for await (const chunk of stream) {
    buffer = Buffer.concat([buffer, chunk]);
  }
  return buffer;
}

const EFFECTS = {
  bass: "-af equalizer=f=94:width_type=o:width=2:g=22",
  robot: "-af afftdn=nf=-25,asetrate=44100*0.85,aresample=44100,aecho=0.8:0.88:40:0.4",
  deep: "-af asetrate=44100*0.75,aresample=44100,atempo=1.15",
  nightcore: "-af asetrate=44100*1.25,aresample=44100",
  slow: "-af atempo=0.75",
  fast: "-af atempo=1.45",
  tomp3: "-vn -ar 44100 -ac 2 -b:a 192k"
};

async function execute(ctx) {
  const { sock, m, from, command } = ctx;
  if (!EFFECTS[command]) return false;

  const quoted = m.message?.extendedTextMessage?.contextInfo?.quotedMessage;
  const targetMsg = quoted || m.message;
  const audioMsg = targetMsg?.audioMessage;
  const videoMsg = targetMsg?.videoMessage;

  if (!audioMsg && !(command === "tomp3" && videoMsg)) {
    await sock.sendMessage(from, { text: `🎧 কোনো ভয়েস নোট বা অডিওতে রিপ্লাই দিয়ে \`.${command}\` লিখুন!` }, { quoted: m });
    return true;
  }

  await sock.sendMessage(from, { react: { text: "🎧", key: m.key } });
  const tempDir = path.join(__dirname, "../temp");
  await fs.ensureDir(tempDir);

  const id = Date.now();
  const inFile = path.join(tempDir, `in_${id}.${videoMsg ? "mp4" : "ogg"}`);
  const outFile = path.join(tempDir, `out_${id}.mp3`);

  try {
    const stream = await downloadContentFromMessage(audioMsg || videoMsg, videoMsg ? "video" : "audio");
    const buffer = await streamToBuffer(stream);
    await fs.writeFile(inFile, buffer);

    await new Promise((resolve, reject) => {
      ffmpeg(inFile)
        .outputOptions(EFFECTS[command].split(" "))
        .save(outFile)
        .on("end", resolve)
        .on("error", reject);
    });

    const outBuffer = await fs.readFile(outFile);
    await sock.sendMessage(
      from,
      { audio: outBuffer, mimetype: "audio/mpeg", ptt: command !== "tomp3" },
      { quoted: m }
    );
  } catch (err) {
    await sock.sendMessage(from, { text: "❌ অডিও প্রসেস করতে সমস্যা হয়েছে (FFmpeg চেক করুন)।" }, { quoted: m });
  } finally {
    await fs.remove(inFile).catch(() => {});
    await fs.remove(outFile).catch(() => {});
  }

  return true;
}

module.exports = { execute };
