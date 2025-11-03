import type { ChatInputCommand, CommandData } from "commandkit"
import { menuManager } from "commandkit-plugin-menu"
import { ApplicationCommandOptionType, MessageFlags } from "discord.js"
import type { TransactionsData } from "../menus/transactions"

export const command: CommandData = {
  name: "history",
  description: "View a user's transaction history.",
  options: [
    {
      name: "user",
      description: "The user to view the transaction history of.",
      type: ApplicationCommandOptionType.User,
      required: false
    }
  ]
}

export const chatInput: ChatInputCommand = async ctx => {
  const targetUser =
    ctx.interaction.options.getUser("user") ?? ctx.interaction.user

  if (targetUser.bot) {
    await ctx.interaction.reply({
      content: "Bots do not have a history.",
      flags: [MessageFlags.Ephemeral]
    })
    return
  }

  const menu = await menuManager.createSession<TransactionsData>({
    menu: "transactions",
    interaction: ctx.interaction,
    params: {
      guildId: ctx.interaction.guildId!,
      userId: targetUser.id,
      client: ctx.client
    }
  })

  const components = await menu.render()

  const message = await ctx.interaction.reply({
    components: [components],
    flags: [
      MessageFlags.Ephemeral,
      MessageFlags.IsComponentsV2,
      MessageFlags.SuppressNotifications
    ]
  })

  await menu.updateMessageContext(
    ctx.interaction.user.id,
    message,
    ctx.interaction
  )
}
