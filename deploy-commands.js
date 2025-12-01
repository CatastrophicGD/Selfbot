import { REST, Routes, ApplicationCommandType } from "discord.js";
import dotenv from "dotenv";
dotenv.config();

const commands = [
  {
    name: "ateveryone",
    description: "@everyone ping from temu",
    type: ApplicationCommandType.ChatInput,
    integration_types: [0, 1], // 0 = Guild Install, 1 = User Install
    contexts: [0, 1, 2] // 0 = Guild, 1 = Bot DM, 2 = Private Channel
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