import type { ChatInputCommand, CommandData } from "commandkit"
import { menuManager } from "commandkit-plugin-menu"
import { MessageFlags } from "discord.js"
import type { LeaderboardData } from "../menus/leaderboard"

export const command: CommandData = {
  name: "leaderboard",
  description: "View the top balances in the guild."
}

export const chatInput: ChatInputCommand = async ctx => {
  const menu = await menuManager.createSession<LeaderboardData>({
    menu: "leaderboard",
    interaction: ctx.interaction,
    params: {
      guildId: ctx.interaction.guildId!,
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
