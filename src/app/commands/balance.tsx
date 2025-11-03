import {
  type ChatInputCommand,
  type CommandData,
  Container,
  Section,
  TextDisplay,
  Thumbnail
} from "commandkit"
import { ApplicationCommandOptionType, Colors, MessageFlags } from "discord.js"
import { formatWithCommas } from "@/utils/formatter"
import { getOrCreateUser } from "../../database/queries"

export const command: CommandData = {
  name: "balance",
  description: "View yours or another user's balance.",
  options: [
    {
      name: "user",
      description: "The user to view the balance of.",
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
      content: "Bots do not have balances.",
      flags: [MessageFlags.Ephemeral]
    })
    return
  }

  const userBalance = await getOrCreateUser(targetUser.id, ctx.guild!.id)

  await ctx.interaction.reply({
    components: [
      <Container accentColor={Colors.Purple}>
        <Section>
          <TextDisplay content={`## ${targetUser}'s Balance`} />
          <TextDisplay
            content={`Currently at: $${formatWithCommas(userBalance.balance)}`}
          />
          <Thumbnail url={targetUser.displayAvatarURL()} />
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
