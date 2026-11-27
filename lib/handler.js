const config = require("../config");
const { generatePremiumMenu } = require("./menuDesign");
const aiPlugin = require("../plugins/ai");
const dlPlugin = require("../plugins/downloader");
const groupPlugin = require("../plugins/group");
const securityPlugin = require("../plugins/security");
const toolsPlugin = require("../plugins/tools");
const audioPlugin = require("../plugins/audio");
const searchPlugin = require("../plugins/search");
const gamePlugin = require("../plugins/game");
const statusPlugin = require("../plugins/status");

const messageStore = new Map();

function getMessageText(m) {
  const msg = m.message;
  if (!msg) return "";
  return (
    msg.conversation ||
    msg.extendedTextMessage?.text ||
    msg.imageMessage?.caption ||
    msg.videoMessage?.caption ||
    ""
  );
}

async function handleMessage(sock, m, startTime) {
  const from = m.key.remoteJid;
  if (!from) return;

  const body = getMessageText(m);
  const sender = m.key.fromMe
    ? sock.user.id.split(":")[0] + "@s.whatsapp.net"
    : m.key.participant || from;

  // Auto Status View & AFK
  if (await statusPlugin.handleAutoStatusAndAfk(sock, m, from, sender, body)) return;
  if (from === "status@broadcast") return;

  // Save incoming messages for Anti-Delete
  if (!m.key.fromMe && m.message) {
    messageStore.set(m.key.id, m);
    if (messageStore.size > 500) {
      const firstKey = messageStore.keys().next().value;
      messageStore.delete(firstKey);
    }
  }

  const isGroup = from.endsWith("@g.us");
  const pushName = m.pushName || "User";

  // Auto Security Checks (Anti-Bug & Anti-Link)
  const blocked = await securityPlugin.runAutoProtection(sock, m, from, sender, body, isGroup);
  if (blocked) return;

  // Check active Tic-Tac-Toe moves (1-9 without prefix)
  if (!body.startsWith(config.prefix)) {
    await gamePlugin.handleGameMove(sock, m, from, sender, body);
    return;
  }

  const args = body.slice(config.prefix.length).trim().split(/ +/);
  const command = args.shift().toLowerCase();
  const text = args.join(" ");

  const ctx = { sock, m, from, sender, pushName, args, text, command, isGroup, startTime };

  // All-in-One Premium Menu with Channel View Link Card
  if (command === "menu" || command === "help" || command === "list") {
    const menuText = generatePremiumMenu(pushName, startTime);
    await sock.sendMessage(
      from,
      {
        image: { url: config.menuImage },
        caption: menuText,
        contextInfo: {
          externalAdReply: {
            title: "⚡ 𝐋𝐎𝐕𝐄𝐋𝐘 𝐁𝐎𝐘 • 𝐗𝐕𝟐 Official",
            body: "Click here to View Official Channel & Updates",
            thumbnailUrl: config.menuImage,
            sourceUrl: config.channelLink,
            mediaType: 1,
            renderLargerThumbnail: false
          }
        }
      },
      { quoted: m }
    ).catch(async () => {
      await sock.sendMessage(from, { text: menuText }, { quoted: m });
    });
    return;
  }

  // Execute All Modular Plugins
  if (await aiPlugin.execute(ctx)) return;
  if (await dlPlugin.execute(ctx)) return;
  if (await audioPlugin.execute(ctx)) return;
  if (await searchPlugin.execute(ctx)) return;
  if (await gamePlugin.execute(ctx)) return;
  if (await statusPlugin.execute(ctx)) return;
  if (await groupPlugin.execute(ctx)) return;
  if (await securityPlugin.execute(ctx)) return;
  if (await toolsPlugin.execute(ctx)) return;
}

async function handleAntiDelete(sock, updates) {
  await securityPlugin.onMessageDelete(sock, updates, messageStore);
}

module.exports = { handleMessage, handleAntiDelete };
    
