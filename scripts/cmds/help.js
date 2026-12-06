const fs = require("fs-extra");
const path = require("path");
const https = require("https");

const BRAND = "🪶 Aʀɪʏᴀɴ ➝ 🌷🩶💋";
const BOT_NAME = "ＲＥＭ ＣＨＡＮ";
const GIF_URL = "https://i.imgur.com/JYHtlmw.gif";

const FONT = {
  A:"𝐀",B:"𝐁",C:"𝐂",D:"𝐃",E:"𝐄",F:"𝐅",G:"𝐆",H:"𝐇",
  I:"𝐈",J:"𝐉",K:"𝐊",L:"𝐋",M:"𝐌",N:"𝐍",O:"𝐎",P:"𝐏",
  Q:"𝐐",R:"𝐑",S:"𝐒",T:"𝐓",U:"𝐔",V:"𝐕",W:"𝐖",X:"𝐗",
  Y:"𝐘",Z:"𝐙",
  a:"𝐚",b:"𝐛",c:"𝐜",d:"𝐝",e:"𝐞",f:"𝐟",g:"𝐠",h:"𝐡",
  i:"𝐢",j:"𝐣",k:"𝐤",l:"𝐥",m:"𝐦",n:"𝐧",o:"𝐨",p:"𝐩",
  q:"𝐪",r:"𝐫",s:"𝐬",t:"𝐭",u:"𝐮",v:"𝐯",w:"𝐰",x:"𝐱",
  y:"𝐲",z:"𝐳"
};

const fancy = text =>
  String(text).replace(/[A-Za-z]/g, c => FONT[c] || c);

function downloadGif(url, destination) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(destination);

    https.get(url, response => {
      if (response.statusCode !== 200) {
        file.close();
        fs.remove(destination);
        return reject(new Error("GIF download failed"));
      }

      response.pipe(file);
      file.on("finish", () => file.close(resolve));
    }).on("error", error => {
      file.close();
      fs.remove(destination);
      reject(error);
    });
  });
}

module.exports = {
  config: {
    name: "help",
    aliases: ["menu", "commands"],
    version: "7.0",
    author: "ARIYAN",
    shortDescription: "REM CHAN Cute Menu",
    longDescription: "Advanced Cute Command Menu",
    category: "system",
    guide: "{pn}help [command name]"
  },

  onStart: async function ({ message, args, prefix }) {
    const allCommands = global.GoatBot.commands;

    if (!allCommands) {
      return message.reply("🌷 Command database is not available!");
    }

    // COMMAND DETAILS
    if (args[0]) {
      const cmdName = args[0].toLowerCase();

      const cmd =
        allCommands.get(cmdName) ||
        [...allCommands.values()].find(command =>
          (command.config.aliases || []).some(
            alias => alias.toLowerCase() === cmdName
          )
        );

      if (!cmd) {
        return message.reply(
          `╭───「 🌷 𝐍𝐎𝐓 𝐅𝐎𝐔𝐍𝐃 」\n` +
          `│ 🩶 Command: ${fancy(cmdName)}\n` +
          `│ 💗 Try: ${prefix}help\n` +
          `╰────────────`
        );
      }

      const config = cmd.config;
      const aliases = config.aliases?.join(", ") || "None";
      const usage = typeof config.guide === "string"
        ? config.guide.replace(/{pn}/g, config.name)
        : config.name;

      const info =
`╭━━━「 🌷 ${fancy("COMMAND INFO")} 」
│
│ 🪷 ${fancy("Name")} : ${fancy(config.name)}
│ 🎀 ${fancy("Aliases")} : ${aliases}
│ 🩶 ${fancy("Category")} : ${fancy(config.category || "Others")}
│ ✨ ${fancy("Version")} : v${config.version || "1.0"}
│ 👑 ${fancy("Author")} : ${config.author || "Unknown"}
│
│ 📝 ${fancy("Usage")} :
│ ${prefix}${usage}
│
╰━━━「 🩷 REM CHAN 」`;

      return message.reply(info);
    }

    // CATEGORY SYSTEM
    const categories = {};

    for (const [name, command] of allCommands) {
      const category =
        command.config.category?.toString().trim().toUpperCase() ||
        "OTHERS";

      if (!categories[category]) categories[category] = [];
      categories[category].push(name);
    }

    // MENU HEADER
    let msg =
`╭━━━━━━━━━━━━━━━━━━╮
       🌷 ${BOT_NAME} 🌷
╰━━━━━━━━━━━━━━━━━━╯

   🪶 ${fancy("WELCOME TO MY WORLD")}
   🩶 ${fancy("Cute • Smart • Powerful")}

━━━━━━━━━━━━━━━━━━━

`;

    // CATEGORY MENU
    const categoryNames = Object.keys(categories).sort();

    for (const category of categoryNames) {
      const commands = categories[category].sort();

      msg +=
`╭━━「 🌸 ${fancy(category)} 」
`;

      for (const command of commands) {
        msg += `│ ✦ ${fancy(command)}\n`;
      }

      msg += `╰━━━━━━━━━━━━━━\n\n`;
    }

    // BOT INFORMATION
    msg +=
`╭━━━「 🩷 ${fancy("BOT INFORMATION")} 」
│
│ 🌷 ${fancy("Bot Name")} : REM CHAN
│ 🪷 ${fancy("Total Commands")} : ${allCommands.size}
│ 🎀 ${fancy("Categories")} : ${categoryNames.length}
│ 🩶 ${fancy("Prefix")} : ${prefix}
│ 👑 ${fancy("Developer")} : 🪶 Aʀɪʏᴀɴ ➝ 🌷🩶💋
│
╰━━━━━━━━━━━━━━━━━━

💌 ${fancy("HOW TO USE")}
➤ ${prefix}help
➤ ${prefix}help commandName

━━━━━━━━━━━━━━━━━━━
${BRAND}
`;

    // GIF ATTACHMENT
    const cacheFolder = path.join(__dirname, "cache");
    const filePath = path.join(cacheFolder, "rem_chan_menu.gif");

    try {
      await fs.ensureDir(cacheFolder);

      if (!(await fs.pathExists(filePath))) {
        await downloadGif(GIF_URL, filePath);
      }

      return message.reply({
        body: msg,
        attachment: fs.createReadStream(filePath)
      });
    } catch (error) {
      console.error("[REM CHAN MENU]", error);
      return message.reply(msg);
    }
  }
};
