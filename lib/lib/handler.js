const config = require("../config");
const { generatePremiumMenu } = require("./menuDesign");
const aiPlugin = require("../plugins/ai");
const dlPlugin = require("../plugins/downloader");
const groupPlugin = require("../plugins/group");
const securityPlugin = require("../plugins/security");
const toolsPlugin = require("../plugins/tools");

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
  if (!from || from === "status@broadcast") return;

  // Save incoming messages for Anti-Delete recovery
  if (!m.key.fromMe && m.message) {
    messageStore.set(m.key.id, m);
    if (messageStore.size > 500) {
      const firstKey = messageStore.keys().next().value;
      messageStore.delete(firstKey);
    }
  }

  const body = getMessageText(m);
  const isGroup = from.endsWith("@g.us");
  const sender = m.key.fromMe
    ? sock.user.id.split(":")[0] + "@s.whatsapp.net"
    : m.key.participant || from;
  const pushName = m.pushName || "User";

  // 1. Auto Security Checks (Anti-Bug & Anti-Link)
  const blocked = await securityPlugin.runAutoProtection(sock, m, from, sender, body, isGroup);
  if (blocked) return;

  if (!body.startsWith(config.prefix)) return;

  const args = body.slice(config.prefix.length).trim().split(/ +/);
  const command = args.shift().toLowerCase();
  const text = args.join(" ");

  const ctx = { sock, m, from, sender, pushName, args, text, command, isGroup, startTime };

  // Main Menu Command
  if (command === "menu" || command === "help" || command === "list") {
    const menuText = generatePremiumMenu(pushName, startTime);
    await sock.sendMessage(
      from,
      {
        image: { url: config.menuImage },
        caption: menuText
      },
      { quoted: m }
    ).catch(async () => {
      await sock.sendMessage(from, { text: menuText }, { quoted: m });
    });
    return;
  }

  // Route to Modular Plugins
  if (await aiPlugin.execute(ctx)) return;
  if (await dlPlugin.execute(ctx)) return;
  if (await groupPlugin.execute(ctx)) return;
  if (await securityPlugin.execute(ctx)) return;
  if (await toolsPlugin.execute(ctx)) return;
}

async function handleAntiDelete(sock, updates) {
  await securityPlugin.onMessageDelete(sock, updates, messageStore);
}

module.exports = { handleMessage, handleAntiDelete };
