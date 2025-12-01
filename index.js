import {
  Client,
  Events,
  GatewayIntentBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
  MessageFlags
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
  if (interaction.commandName !== "ateveryone") return;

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

  const response = await interaction.reply({
    embeds: [embed],
    components: [row],
    flags: MessageFlags.Ephemeral,
    withResponse: true
  });
  const reply = response.resource.message;

  const filter = (i) =>
    (i.customId === "confirm_list" || i.customId === "cancel_list") &&
    i.user.id === interaction.user.id;

  try {
    const btn = await reply.awaitMessageComponent({
      filter,
      time: 60000
    });

    if (btn.customId === "cancel_list") {
      await btn.update({
        content: "Cancelled.",
        embeds: [],
        components: []
      });
      return;
    }

    if (btn.customId === "confirm_list") {
      await btn.update({
        content: "Fetching members...",
        embeds: [],
        components: []
      });

      // --- STEP 2: FETCH MEMBERS ---
      await interaction.guild.members.fetch();

      const allMembers = interaction.guild.members.cache
        .map((m) => PREFIX + m.user.tag)
        .join("\n");

      const chunks = chunkText(allMembers);

      // --- STEP 3: PUBLIC OUTPUT MESSAGES ---
      const channel = await interaction.guild.channels.fetch(interaction.channelId);

      await channel.send(`**Members in ${interaction.guild.name}:**\n${chunks[0]}`);

      for (let i = 1; i < chunks.length; i++) {
        await channel.send(chunks[i]);
      }
    }
  } catch (err) {
    if (err.code === "InteractionCollectorError") {
      await interaction.editReply({
        content: "Timed out.",
        embeds: [],
        components: []
      });
    }
  }
});

client.login(process.env.TOKEN);