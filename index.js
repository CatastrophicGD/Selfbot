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
    GatewayIntentBits.Guilds
  ]
});

client.once(Events.ClientReady, () => {
  console.log(`Logged in as ${client.user.tag}`);
});

const pendingPings = new Map();
const pendingMessages = new Map();
const pendingSpam = new Map();

client.on("interactionCreate", async (interaction) => {
  if (interaction.isButton()) {
    if (interaction.customId === "cancel_ping") {
      await interaction.update({
        content: "Cancelled.",
        embeds: [],
        components: []
      });
      pendingPings.delete(interaction.message.id);
      return;
    }

    if (interaction.customId === "confirm_ping") {
      const pings = pendingPings.get(interaction.message.id);
      
      if (!pings) {
        await interaction.update({
          content: "Session expired. Please use the command again.",
          embeds: [],
          components: []
        });
        return;
      }

      await interaction.update({
        content: "Pinging...",
        embeds: [],
        components: []
      });

      await interaction.followUp({
        content: pings
      });

      pendingPings.delete(interaction.message.id);
    }

    if (interaction.customId === "cancel_msg") {
      await interaction.update({
        content: "Cancelled.",
        embeds: [],
        components: []
      });
      pendingMessages.delete(interaction.message.id);
      return;
    }

    if (interaction.customId === "confirm_msg") {
      const message = pendingMessages.get(interaction.message.id);
      
      if (!message) {
        await interaction.update({
          content: "Session expired. Please use the command again.",
          embeds: [],
          components: []
        });
        return;
      }

      await interaction.update({
        content: "Sending...",
        embeds: [],
        components: []
      });

      await interaction.followUp({
        content: message
      });

      pendingMessages.delete(interaction.message.id);
    }

    if (interaction.customId === "cancel_spam") {
      await interaction.update({
        content: "Cancelled.",
        embeds: [],
        components: []
      });
      pendingSpam.delete(interaction.message.id);
      return;
    }

    if (interaction.customId === "confirm_spam") {
      const message = pendingSpam.get(interaction.message.id);
      
      if (!message) {
        await interaction.reply({
          content: "Session expired. Please use the command again.",
          flags: MessageFlags.Ephemeral
        });
        return;
      }

      await interaction.deferUpdate();

      for (let i = 0; i < 5; i++) {
        await interaction.followUp({
          content: message
        });
      }
    }
    return;
  }

  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === "ping") {
    try {
      const users = [];
      for (let i = 1; i <= 24; i++) {
        const user = interaction.options.getUser(`user${i}`);
        if (user) {
          users.push(user);
        }
      }
      
      if (users.length === 0) {
        await interaction.reply({
          content: "Please select at least one user to ping.",
          flags: MessageFlags.Ephemeral
        });
        return;
      }

      const pings = users.map(u => `<@${u.id}>`).join(" ");

      const embed = new EmbedBuilder()
        .setTitle("Ping users?")
        .setDescription(`You are about to ping ${users.length} user(s).\n\nDo you wish to continue?`)
        .setColor("Blue");

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("confirm_ping")
          .setLabel("Confirm")
          .setStyle(ButtonStyle.Primary),
        new ButtonBuilder()
          .setCustomId("cancel_ping")
          .setLabel("Cancel")
          .setStyle(ButtonStyle.Secondary)
      );

      const reply = await interaction.reply({
        embeds: [embed],
        components: [row],
        flags: MessageFlags.Ephemeral,
        withResponse: true
      });

      pendingPings.set(reply.resource.message.id, pings);

      setTimeout(() => {
        pendingPings.delete(reply.resource.message.id);
      }, 60000);

    } catch (err) {
      console.error("Error:", err);
      await interaction.reply({
        content: `Error: ${err.message}`,
        flags: MessageFlags.Ephemeral
      });
    }
  }

  if (interaction.commandName === "msg") {
    try {
      const message = interaction.options.getString("message");
      
      if (!message) {
        await interaction.reply({
          content: "Please provide a message.",
          flags: MessageFlags.Ephemeral
        });
        return;
      }

      const embed = new EmbedBuilder()
        .setTitle("Send message?")
        .setDescription(`You are about to send:\n\n"${message}"\n\nDo you wish to continue?`)
        .setColor("Blue");

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("confirm_msg")
          .setLabel("Confirm")
          .setStyle(ButtonStyle.Primary),
        new ButtonBuilder()
          .setCustomId("cancel_msg")
          .setLabel("Cancel")
          .setStyle(ButtonStyle.Secondary)
      );

      const reply = await interaction.reply({
        embeds: [embed],
        components: [row],
        flags: MessageFlags.Ephemeral,
        withResponse: true
      });

      pendingMessages.set(reply.resource.message.id, message);

      setTimeout(() => {
        pendingMessages.delete(reply.resource.message.id);
      }, 60000);

    } catch (err) {
      console.error("Error:", err);
      await interaction.reply({
        content: `Error: ${err.message}`,
        flags: MessageFlags.Ephemeral
      });
    }
  }

  if (interaction.commandName === "spam") {
    try {
      const message = interaction.options.getString("message");
      
      if (!message) {
        await interaction.reply({
          content: "Please provide a message.",
          flags: MessageFlags.Ephemeral
        });
        return;
      }

      const embed = new EmbedBuilder()
        .setTitle("Spam message?")
        .setDescription(`Click confirm to send 5 messages.\n\nYou can click multiple times to spam more.`)
        .setColor("Orange");

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("confirm_spam")
          .setLabel("Confirm")
          .setStyle(ButtonStyle.Primary),
        new ButtonBuilder()
          .setCustomId("cancel_spam")
          .setLabel("Cancel")
          .setStyle(ButtonStyle.Secondary)
      );

      const reply = await interaction.reply({
        embeds: [embed],
        components: [row],
        flags: MessageFlags.Ephemeral,
        withResponse: true
      });

      pendingSpam.set(reply.resource.message.id, message);

      setTimeout(() => {
        pendingSpam.delete(reply.resource.message.id);
      }, 300000);

    } catch (err) {
      console.error("Error:", err);
      await interaction.reply({
        content: `Error: ${err.message}`,
        flags: MessageFlags.Ephemeral
      });
    }
  }
});

client.login(process.env.TOKEN);