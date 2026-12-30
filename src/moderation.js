const { PermissionFlagsBits: P } = require('discord.js');
const { deny, panel, post, field } = require('./store');
const { canUseModeration } = require('./access');
const config = require('../config');

async function moderate(i) {
  const name = i.commandName;
  if (!canUseModeration(i)) return deny(i, 'Nemaš dozvolu za ovu komandu.');
  if (name === 'unban') {
    const id = i.options.getString('id');
    await i.guild.members.unban(id);
    return post(i, panel('Ban skinut', null, {
      color: config.colors.done, guild: i.guild,
      fields: [field('Korisnik', `<@${id}>`), field('Moderator', `${i.user}`)],
    }));
  }
  const user = i.options.getUser('korisnik');
  const member = i.options.getMember('korisnik');
  const why = i.options.getString('razlog') ?? 'Nije naveden';
  const higher = (a) => a.roles.highest.comparePositionTo(member.roles.highest) > 0;
  if ([i.user.id, i.client.user.id, i.guild.ownerId].includes(user.id)
    || (member && !((i.user.id === i.guild.ownerId || higher(i.member)) && higher(i.guild.members.me)))) {
    return deny(i, 'Ne možeš to da uradiš ovom korisniku (provera uloga).');
  }
  if (!member && name !== 'ban') return deny(i, 'Korisnik nije na serveru.');
  await i.deferReply({ flags: 64 }); // 64 = samo za tebe
  let title;
  const fields = [field('Korisnik', `${user}`), field('Moderator', `${i.user}`)];
  if (name === 'kick') {
    await member.kick(why);
    title = 'Korisnik izbačen';
  } else if (name === 'ban') {
    await i.guild.members.ban(user, { reason: why });
    title = 'Korisnik banovan';
  } else if (name === 'timeout') {
    const min = i.options.getInteger('minuti');
    await member.timeout(min * 60_000, why);
    title = 'Korisnik utišan';
    fields.push(field('Trajanje', `${min} min`));
  } else {
    await member.timeout(null);
    title = 'Timeout skinut';
  }
  if (name !== 'untimeout') fields.push(field('Razlog', why, false));
  await post(i, panel(title, null, {
    color: name === 'untimeout' ? config.colors.done : config.colors.error,
    fields, thumbnail: user.displayAvatarURL(), guild: i.guild,
  }));
}

module.exports = { moderate };