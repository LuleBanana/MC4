const { ActionRowBuilder, ButtonStyle, escapeMarkdown } = require('discord.js');
const { db, deny, button, panel, field, linkButton } = require('./store');

// ---------- LFG ----------
function lfgMessage(member) {
  const voice = member.voice.channel;
  const message = panel('Traži se tim', `**${escapeMarkdown(member.displayName)}** traži saigrače.`, {
    fields: [field('Status', voice ? `U voice kanalu <#${voice.id}>` : 'Čeka saigrače')],
    thumbnail: member.displayAvatarURL(),
    guild: member.guild,
  });
  const row = voice ? linkButton('Uđi u voice', voice.url)
    : new ActionRowBuilder().addComponents(button('lfg:join', 'Pridruži se', ButtonStyle.Primary));
  return { ...message, components: [row] };
}

async function joinLfg(i) {
  const key = Object.keys(db.lfg).find((k) => db.lfg[k].message === i.message.id);
  if (!key) return deny(i, 'Ova objava više nije aktivna.');
  const author = key.split(':')[1];
  if (author === i.user.id) return deny(i, 'Ne možeš da se pridružiš sam/a sebi.');
  await i.deferUpdate();
  await i.channel.send({
    content: `<@${author}>`,
    ...panel('Novi saigrač', `${i.user} želi da se pridruži tvom timu.`, { thumbnail: i.user.displayAvatarURL(), guild: i.guild }),
    allowedMentions: { users: [author] },
  });
}

module.exports = { lfgMessage, joinLfg };
