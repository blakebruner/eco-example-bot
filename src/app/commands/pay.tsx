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
import { getOrCreateUser, transferMoney } from "../../database/queries"

export const command: CommandData = {
  name: "pay",
  description: "Pay another user money.",
  options: [
    {
      name: "user",
      description: "The user to view the balance of.",
      type: ApplicationCommandOptionType.User,
      required: true
    },
    {
      name: "amount",
      description: "The amount of money to pay.",
      type: ApplicationCommandOptionType.Number,
      required: true
    }
  ]
}

export const chatInput: ChatInputCommand = async ctx => {
  const targetUser = ctx.interaction.options.getUser("user", true)
  const amount = ctx.interaction.options.getNumber("amount", true)

  const userBalance = await getOrCreateUser(
    ctx.interaction.user.id,
    ctx.guild!.id
  )

  let errorContent: string | null = null

  if (targetUser.id === ctx.interaction.user.id) {
    errorContent = "You cannot pay yourself."
  } else if (targetUser.bot) {
    errorContent = "You cannot pay bots."
  } else if (amount <= 0) {
    errorContent = "The amount must be greater than zero."
  } else if (amount > Number(userBalance.balance)) {
    errorContent = "You do not have enough money to make this payment."
  }

  if (errorContent) {
    await ctx.interaction.reply({
      content: errorContent,
      flags: [MessageFlags.Ephemeral]
    })
    return
  }

  await transferMoney(
    ctx.interaction.user.id,
    targetUser.id,
    ctx.guild!.id,
    amount
  )

  await ctx.interaction.reply({
    components: [
      <Container accentColor={Colors.Green}>
        <Section>
          <TextDisplay content={`## Money Sent`} />
          <TextDisplay content={`You sent: $${formatWithCommas(amount)} to ${targetUser}!`} />
          <TextDisplay
            content={`Your new balance: $${formatWithCommas(Number(userBalance.balance) - amount)}`}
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
