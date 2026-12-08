

const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  Events,
  EmbedBuilder
} = require('discord.js');

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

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
  console.log('NEW LEADERBOARD CODE IS RUNNING!');
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== 'leaderboard') return;

  console.log('NEW LEADERBOARD COMMAND WAS USED!');

  const channel = interaction.channel?.name;
  const isRolls = channel === 'rolls-request';
  const isAura = channel === 'aura-request';

  if (!isRolls && !isAura) {
    return interaction.reply({
      content: 'Use this command in #rolls-request or #aura-request!',
      ephemeral: true
    });
  }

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

  const title = isRolls ? 'ROLLS' : 'AURA';
  const medals = ['🥇', '🥈', '🥉'];

  const description = ranked.length
    ? ranked.map((player, index) =>
        `**TOP ${index + 1} ${medals[index]} ${title}**\n${player.name}`
      ).join('\n\n')
    : 'Nobody has been verified yet!';

  const embed = new EmbedBuilder()
    .setTitle(`🧪 NEW CODE TEST — ${title}`)
    .setDescription(description)
    .setColor(0xFFD700);

  await interaction.reply({ embeds: [embed] });
});

start().catch(console.error);
