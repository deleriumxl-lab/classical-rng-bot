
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

// Add verified players here when ready.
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

  const medals = ['🥇', '🥈', '🥉'];

  const title = isRolls ? 'ROLLS' : 'AURA';

  const entries = ranked.map((player, index) => {
    const top = `**TOP ${index + 1} ${medals[index]} ${title}**`;

    const name = player.id
      ? `<@${player.id}>`
      : player.name;

    const stat = isRolls
      ? `${Number(player.rolls).toLocaleString()} Rolls`
      : `${player.aura} (1 in ${Number(player.auraOdds).toLocaleString()})`;

    return `${top}\n${name}\n${stat}`;
  });

  if (entries.length === 0) {
    return interaction.reply(
      `🏆 **${title} LEADERBOARD**\n\nNobody has been verified yet! Be the first!`
    );
  }

  const embed = new EmbedBuilder()
    .setTitle(`🏆 ${title} LEADERBOARD`)
    .setDescription(entries.join('\n\n'))
    .setColor(0xFFD700);

  await interaction.reply({ embeds: [embed] });
});

start().catch(console.error);

