const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, EmbedBuilder } = require('discord.js');

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

// YOUR LEADERBOARD DATA
const auraRanks = [
  { name: 'Player 1', aura: 'Example Aura', odds: '1 in 100M' },
  { name: 'Player 2', aura: 'Example Aura', odds: '1 in 50M' },
  { name: 'Player 3', aura: 'Example Aura', odds: '1 in 10M' }
];

const rollRanks = [
  { name: 'Player 1', rolls: '500,000' },
  { name: 'Player 2', rolls: '350,000' },
  { name: 'Player 3', rolls: '200,000' }
];

const command = new SlashCommandBuilder()
  .setName('leaderboard')
  .setDescription('Show the top 3 Classical RNG players');

client.once('ready', () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== 'leaderboard') return;

  let title;
  let description;

  if (interaction.channel.name === 'aura-request') {
    title = '🍀 Luckiest Auras — Top 3';
    description = auraRanks.map((p, i) =>
      `**#${i + 1} ${p.name}**\n${p.aura} — ${p.odds}`
    ).join('\n\n');
  } else if (interaction.channel.name === 'rolls-request') {
    title = '🎲 Most Total Rolls — Top 3';
    description = rollRanks.map((p, i) =>
      `**#${i + 1} ${p.name}**\n${p.rolls} rolls`
    ).join('\n\n');
  } else {
    return interaction.reply({
      content: 'Use this command in a leaderboard request channel!',
      ephemeral: true
    });
  }

  const embed = new EmbedBuilder()
    .setTitle(title)
    .setDescription(description)
    .setColor(0x9B59B6)
    .setFooter({ text: 'Classical RNG Official Leaderboards' });

  await interaction.reply({ embeds: [embed] });
});

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

async function start() {
  await rest.put(
    Routes.applicationGuildCommands(
      process.env.CLIENT_ID,
      process.env.GUILD_ID
    ),
    { body: [command.toJSON()] }
  );

  await client.login(process.env.DISCORD_TOKEN);
}

start().catch(console.error);
