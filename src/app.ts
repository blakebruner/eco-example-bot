import { MemoryQueueDriver, setQueueDriver } from "commandkit-plugin-menu"
import { Client, GatewayIntentBits } from "discord.js"

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
})

setQueueDriver(new MemoryQueueDriver())

export default client
