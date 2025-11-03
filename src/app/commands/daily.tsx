import {
  type ChatInputCommand,
  type CommandData,
  Container,
  Section,
  TextDisplay,
  Thumbnail
} from "commandkit"
import { Colors, MessageFlags } from "discord.js"
import { config } from "@/config"
import { formatWithCommas } from "@/utils/formatter"
import { getOrCreateUser, giveDaily } from "../../database/queries"

export const command: CommandData = {
  name: "daily",
  description: "Claim your daily money."
}

export const chatInput: ChatInputCommand = async ctx => {
  const userBalance = await getOrCreateUser(
    ctx.interaction.user.id,
    ctx.guild!.id
  )

  if (userBalance.lastDaily) {
    const now = new Date()
    const lastDaily = new Date(userBalance.lastDaily)
    const timeSince = now.getTime() - lastDaily.getTime()
    const twentyFourHours = 24 * 60 * 60 * 1000

    if (timeSince < twentyFourHours) {
      await ctx.interaction.reply({
        content: `You have already claimed your daily reward. You can claim it again in ${Math.ceil((twentyFourHours - timeSince) / 3600000)} hours.`,
        flags: [MessageFlags.Ephemeral]
      })
      return
    }
  }

  const randomAmount =
    Math.floor(
      Math.random() * (config.dailyRange.max - config.dailyRange.min + 1)
    ) + config.dailyRange.min

  await giveDaily(ctx.interaction.user.id, ctx.guild!.id, randomAmount)

  await ctx.interaction.reply({
    components: [
      <Container accentColor={Colors.Gold}>
        <Section>
          <TextDisplay content={`## Daily Claimed`} />
          <TextDisplay
            content={`You have claimed your daily reward of $${randomAmount}!`}
          />
          <TextDisplay
            content={`Your new balance is: $${formatWithCommas(Number(userBalance.balance) + randomAmount)}`}
          />
          <Thumbnail url={ctx.interaction.user.displayAvatarURL()} />
        </Section>
      </Container>
    ],
    flags: [
      MessageFlags.Ephemeral,
      MessageFlags.SuppressNotifications,
      MessageFlags.IsComponentsV2
    ]
  })
}
