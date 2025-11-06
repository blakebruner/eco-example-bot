import { Logger } from "commandkit/logger"
import type { Message } from "discord.js"
import { config } from "@/config"
import { addBalance, getOrCreateUser } from "@/database/queries"

export default async function onMessageCreate(message: Message) {
  if (!message.inGuild()) {
    return
  }

  if (message.author.bot) {
    return
  }

  const user = await getOrCreateUser(message.author.id, message.guild.id)

  const balanceFormula = config.balanceGainOnMessage.replace(
    "%length%",
    `${message.content.length}`
  )

  const balanceFunction = new Function(`return ${balanceFormula}`)

  const newBalance = balanceFunction() as number

  await addBalance(user.userId, user.guildId, newBalance)

  Logger.info(
    `Gave ${newBalance} to user ${user.userId} in guild ${user.guildId}.`
  )
}
