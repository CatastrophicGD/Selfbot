import {
  Client,
  Events,
  GatewayIntentBits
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

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== "ping") return;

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
        ephemeral: true
      });
      return;
    }

    const pings = users.map(u => `<@${u.id}>`).join(" ");

    await interaction.reply({
      content: pings
    });
  } catch (err) {
    console.error("Error:", err);
    await interaction.reply({
      content: `Error: ${err.message}`,
      ephemeral: true
    });
  }
});

client.login(process.env.TOKEN);