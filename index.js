const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  EmbedBuilder
} = require('discord.js');

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

// =====================================
// CLASSICAL RNG VERIFIED PLAYER DATA
// =====================================

// Only add players after staff approves their screenshots.
// rolls = total verified rolls
// auraOdds = rarity denominator (example: 1000000 means 1 in 1M)

const players = [
  // Example format:
  // {
  //   id: 'DISCORD_USER_ID',
  //   name: 'PlayerName',
  //   rolls: 500000,
  //   aura: 'Example Aura',
  //   auraOdds: 1000000,
  //   verified: true
  // }
];

// =====================================
// SLASH COMMAND
// =====================================

const leaderboardCommand = new SlashCommandBuilder()
  .setName('leaderboard')
  .setDescription('Show the top 3 Classical RNG players');

client.once('ready', () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== 'leaderboard') return;

  const channel = interaction.channel.name;

  let title;
  let description;
  let rankedPlayers;

  const verifiedPlayers = players.filter(p => p.verified === true);

  // =====================================
  // ROLLS LEADERBOARD
  // =====================================

  if (channel === 'rolls-request') {
    title = '🎲 Most Total Rolls — Top 3';

    rankedPlayers = verifiedPlayers
      .filter(p => Number.isFinite(p.rolls))
      .sort((a, b) => b.rolls - a.rolls)
      .slice(0, 3);

    description = rankedPlayers.length
      ? rankedPlayers.map((p, i) =>
          `**${['🥇', '🥈', '🥉'][i]} #${i + 1} — ${p.name}**\n${p.rolls.toLocaleString()} rolls`
        ).join('\n\n')
      : 'Nobody has been verified yet! Be the first!';

  // =====================================
  // AURA LEADERBOARD
  // =====================================

  } else if (channel === 'aura-request') {
    title = '🍀 Luckiest Auras — Top 3';

    rankedPlayers = verifiedPlayers
      .filter(p => Number.isFinite(p.auraOdds) && p.aura)
      .sort((a, b) => b.auraOdds - a.auraOdds)
      .slice(0, 3);

    description = rankedPlayers.length
      ? rankedPlayers.map((p, i) =>
          `**${['🥇', '🥈', '🥉'][i]} #${i + 1} — ${p.name}**\n${p.aura} (1 in ${p.auraOdds.toLocaleString()})`
        ).join('\n\n')
      : 'Nobody has been verified yet! Be the first!';

  } else {
    return interaction.reply({
      content: 'Please use this command in #rolls-request or #aura-request!',
      ephemeral: true
    });
  }

  const embed = new EmbedBuilder()
    .setTitle(title)
    .setDescription(description)
    .setColor(0x9B59B6)
    .setFooter({
      text: 'Classical RNG Official Leaderboards'
    })
    .setTimestamp();

  await interaction.reply({
    embeds: [embed]
  });
});

// =====================================
// START BOT
// =====================================

async function start() {
  const token = process.env.DISCORD_TOKEN;
  const clientId = process.env.CLIENT_ID;
  const guildId = process.env.GUILD_ID;

  if (!token || !clientId || !guildId) {
    throw new Error(
      'Missing DISCORD_TOKEN, CLIENT_ID, or GUILD_ID in Railway Variables!'
    );
  }

  const rest = new REST({ version: '10' }).setToken(token);

  await rest.put(
    Routes.applicationGuildCommands(clientId, guildId),
    {
      body: [leaderboardCommand.toJSON()]
    }
  );

  await client.login(token);
}

start().catch(error => {
  console.error('BOT STARTUP ERROR:', error);
  process.exit(1);
});
