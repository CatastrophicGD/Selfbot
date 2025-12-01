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
  // Handle button interactions
  if (interaction.isButton()) {
    if (interaction.customId === "cancel_list") {
      await interaction.update({
        content: "Cancelled.",
        embeds: [],
        components: []
      });
      return;
    }

    if (interaction.customId === "confirm_list") {
      await interaction.update({
        content: "Fetching members...",
        embeds: [],
        components: []
      });

      try {
        // Use interaction.guild directly
        const guild = interaction.guild;
        
        if (!guild) {
          await interaction.followUp({
            content: "Cannot access server data. Make sure the bot has proper permissions.",
            flags: MessageFlags.Ephemeral
          });
          return;
        }
        
        // Fetch members
        await guild.members.fetch();

        const allMembers = guild.members.cache
          .map((m) => PREFIX + m.user.tag)
          .join("\n");

        const chunks = chunkText(allMembers);

        // Use interaction.channel directly
        const channel = interaction.channel;
        
        if (!channel) {
          await interaction.followUp({
            content: "Cannot access this channel.",
            flags: MessageFlags.Ephemeral
          });
          return;
        }

        // Send public messages
        await channel.send(`**Members in ${guild.name}:**\n${chunks[0]}`);

        for (let i = 1; i < chunks.length; i++) {
          await channel.send(chunks[i]);
        }

        await interaction.followUp({
          content: "Done!",
          flags: MessageFlags.Ephemeral
        });
      } catch (err) {
        console.error("Error fetching/sending members:", err);
        await interaction.followUp({
          content: `Error: ${err.message}`,
          flags: MessageFlags.Ephemeral
        });
      }
    }
    return;
  }

  // Handle slash commands
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== "ateveryone") return;

  // Check if command is used in a server
  if (!interaction.guildId) {
    await interaction.reply({
      content: "This command can only be used in a server, not in DMs.",
      flags: MessageFlags.Ephemeral
    });
    return;
  }

  // Check if we have guild access
  if (!interaction.guild) {
    await interaction.reply({
      content: "Cannot access server data. The bot may need additional permissions in this server.",
      flags: MessageFlags.Ephemeral
    });
    return;
  }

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
    flags: MessageFlags.Ephemeral
  });
});

client.login(process.env.TOKEN);