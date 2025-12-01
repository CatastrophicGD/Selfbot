import {
  Client,
  Events,
  GatewayIntentBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder
} from "discord.js";
import dotenv from "dotenv";
dotenv.config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
});

client.once(Events.ClientReady, () => {
  console.log(`Logged in as ${client.user.tag}`);
});

// Prefix for usernames
const PREFIX = "@";

// Helper: split long text
function chunkText(text, size = 1900) {
  const chunks = [];
  for (let i = 0; i < text.length; i += size) {
    chunks.push(text.substring(i, i + size));
  }
  return chunks;
}

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== "listmembers") return;

  // --- STEP 1: EPHEMERAL CONFIRMATION EMBED ---

  const embed = new EmbedBuilder()
    .setTitle("@everyone?")
    .setDescription("This will ping everyone!\n\nDo you wish to continue?")
    .setColor("Blue");

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("confirm_list")
      .setLabel("Confirm")
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId("cancel_list")
      .setLabel("Cancel")
      .setStyle(ButtonStyle.Secondary)
  );

  await interaction.reply({
    embeds: [embed],
    components: [row],
    ephemeral: true
  });

  const filter = (i) =>
    (i.customId === "confirm_list" || i.customId === "cancel_list") &&
    i.user.id === interaction.user.id;

  const collector = interaction.channel.createMessageComponentCollector({
    filter,
    time: 60000
  });

  collector.on("collect", async (btn) => {
    if (btn.customId === "cancel_list") {
      await btn.update({
        content: "❌ Cancelled.",
        embeds: [],
        components: [],
        ephemeral: true
      });
      return;
    }

    if (btn.customId === "confirm_list") {
      await btn.update({
        content: "Fetching members...",
        embeds: [],
        components: [],
        ephemeral: true
      });

      // --- STEP 2: FETCH MEMBERS ---
      await interaction.guild.members.fetch();

      const allMembers = interaction.guild.members.cache
        .map((m) => PREFIX + m.user.tag) // Added prefix here
        .join("\n");

      const chunks = chunkText(allMembers);

      // --- STEP 3: PUBLIC OUTPUT MESSAGES ---

      await interaction.channel.send(`**Members in ${interaction.guild.name}:**\n${chunks[0]}`);

      for (let i = 1; i < chunks.length; i++) {
        await interaction.channel.send(chunks[i]);
      }
    }
  });
});

client.login(process.env.TOKEN);