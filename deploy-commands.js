import { REST, Routes, ApplicationCommandType, ApplicationCommandOptionType } from "discord.js";
import dotenv from "dotenv";
dotenv.config();

const userOptions = [];
for (let i = 1; i <= 24; i++) {
  userOptions.push({
    name: `user${i}`,
    description: `User ${i} to ping`,
    type: ApplicationCommandOptionType.User,
    required: i === 1
  });
}

const commands = [
  {
    name: "ping",
    description: "Ping up to 24 users at once",
    type: ApplicationCommandType.ChatInput,
    integration_types: [1],
    contexts: [0, 1, 2],
    options: userOptions
  },
  {
    name: "msg",
    description: "Send a custom message",
    type: ApplicationCommandType.ChatInput,
    integration_types: [1],
    contexts: [0, 1, 2],
    options: [
      {
        name: "message",
        description: "The message to send",
        type: ApplicationCommandOptionType.String,
        required: true
      }
    ]
  },
  {
    name: "spam",
    description: "Send a message 5 times (repeatable)",
    type: ApplicationCommandType.ChatInput,
    integration_types: [1],
    contexts: [0, 1, 2],
    options: [
      {
        name: "message",
        description: "The message to spam",
        type: ApplicationCommandOptionType.String,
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