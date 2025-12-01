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
    const user = interaction.options.getUser("user");
    
    if (!user) {
      await interaction.reply({
        content: "Please select a user to ping.",
        ephemeral: true
      });
      return;
    }

    // Send a public message pinging the user
    await interaction.reply({
      content: `<@${user.id}>`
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