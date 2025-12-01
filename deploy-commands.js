import { REST, Routes, ApplicationCommandType, ApplicationCommandOptionType } from "discord.js";
import dotenv from "dotenv";
dotenv.config();

const commands = [
  {
    name: "ping",
    description: "Ping a user",
    type: ApplicationCommandType.ChatInput,
    integration_types: [1], // 1 = User Install only
    contexts: [0, 1, 2], // 0 = Guild, 1 = Bot DM, 2 = Private Channel
    options: [
      {
        name: "user",
        description: "The user to ping",
        type: ApplicationCommandOptionType.User,
        required: true
      }
    ]
  }
];

const rest = new REST({ version: "10" }).setToken(process.env.TOKEN);

async function deploy() {
  try {
    console.log("Deploying commands...");
    await rest.put(
      Routes.applicationCommands(process.env.CLIENT_ID),
      { body: commands }
    );
    console.log("Commands deployed.");
  } catch (err) {
    console.error(err);
  }
}

deploy();