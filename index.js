
const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  Events
} = require('discord.js');

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

// ONLY ADD REAL, VERIFIED PLAYERS HERE
const players = [];

const command = new SlashCommandBuilder()
  .setName('leaderboard')
  .setDescription('Shows the top 3 players');

async function start() {
  const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID } = process.env;

  if (!DISCORD_TOKEN || !CLIENT_ID || !GUILD_ID) {
    throw new Error('Missing Railway environment variables!');
  }

  const rest = new REST({ version: '10' }).setToken(DISCORD_TOKEN);

  await rest.put(
    Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
    { body: [command.toJSON()] }
  );

  await client.login(DISCORD_TOKEN);
}

client.once(Events.ClientReady, (c) => {
  console.log(`Logged in as ${c.user.tag}`);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== 'leaderboard') return;

  const channel = interaction.channel.name;

  if (channel !== 'rolls-request' && channel !== 'aura-request') {
    return interaction.reply({
      content: 'Use this command in #rolls-request or #aura-request!',
      ephemeral: true
    });
  }

  const isRolls = channel === 'rolls-request';

  const ranked = players
    .filter(player => player.verified === true)
    .filter(player => isRolls
      ? Number(player.rolls) > 0
      : Number(player.auraOdds) > 0
    )
    .sort((a, b) => isRolls
      ? Number(b.rolls) - Number(a.rolls)
      : Number(b.auraOdds) - Number(a.auraOdds)
    )
    .slice(0, 3);

  if (ranked.length === 0) {
    return interaction.reply(
      'Nobody has been verified yet! Be the first!'
    );
  }

  const medals = ['🥇', '🥈', '🥉'];

  const leaderboard = ranked.map((player, index) => {
    const name = player.id
      ? `<@${player.id}>`
      : player.name;

    const stat = isRolls
      ? `${Number(player.rolls).toLocaleString()} rolls`
      : `${player.aura} — 1 in ${Number(player.auraOdds).toLocaleString()}`;

    return `${medals[index]} **${name}** — ${stat}`;
  });

  await interaction.reply(
    `🏆 **${isRolls ? 'ROLLS' : 'AURA'} LEADERBOARD**\n\n${leaderboard.join('\n\n')}`
  );
});

