const { MessageFlags, ButtonBuilder, ButtonStyle, ActionRowBuilder, EmbedBuilder } = require('discord.js');
const config = require('../config');
const fs = require('fs');
const path = require('path');

// ---------- Čuvanje podataka ----------
const FILE = path.join(__dirname, '..', 'data.json');
const db = { config: {}, events: {}, lfg: {}, voice: {} };
if (fs.existsSync(FILE)) Object.assign(db, JSON.parse(fs.readFileSync(FILE, 'utf8')));
const save = () => {
  fs.writeFileSync(`${FILE}.tmp`, JSON.stringify(db, null, 2));
  fs.renameSync(`${FILE}.tmp`, FILE);
};
const cfg = (guild) => (db.config[guild.id] ??= {});

// Jedinstven izgled svih poruka
const field = (name, value, inline = true) => ({ name, value: String(value).slice(0, 1024), inline });
// opcije: color, fields, thumbnail, guild (dodaje potpis servera i vreme)
function panel(title, text, { color = config.colors.main, fields, thumbnail, guild } = {}) {
  const embed = new EmbedBuilder().setTitle(title.slice(0, 256)).setColor(color);
  if (text) embed.setDescription(text);
  if (fields) embed.addFields(fields);
  if (thumbnail) embed.setThumbnail(thumbnail);
  if (guild) embed.setFooter({ text: guild.name, iconURL: guild.iconURL() ?? undefined }).setTimestamp();
  return { embeds: [embed] };
}
const linkButton = (label, url) => new ActionRowBuilder().addComponents(
  new ButtonBuilder().setLabel(label).setURL(url).setStyle(ButtonStyle.Link));
const deny = (i, text) => {
  const message = { ...panel('Obaveštenje', text, { color: config.colors.error }), flags: MessageFlags.Ephemeral };
  return i.deferred || i.replied ? i.followUp(message) : i.reply(message);
};
// Piše običnu poruku u kanal, bez "reply" na komandu
async function post(i, message) {
  if (!i.deferred && !i.replied) await i.deferReply({ flags: MessageFlags.Ephemeral });
  const sent = await i.channel.send(message);
  await i.deleteReply();
  return sent;
}
const button = (id, label, style) =>
  new ButtonBuilder().setCustomId(id).setLabel(label).setStyle(style);

module.exports = { db, save, cfg, deny, button, panel, post, field, linkButton };
