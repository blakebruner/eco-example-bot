import {
  type ChatInputCommand,
  type CommandData,
  Container,
  Label,
  Modal,
  Section,
  ShortInput,
  TextDisplay,
  Thumbnail
} from "commandkit"
import {
  ApplicationCommandOptionType,
  Colors,
  MessageFlags,
  PermissionFlagsBits
} from "discord.js"
import { config } from "@/config"
import { formatWithCommas } from "@/utils/formatter"
import { getOrCreateUser, setBalance } from "../../database/queries"

export const command: CommandData = {
  name: "set",
  description: "Set a user's balance.",
  options: [
    {
      name: "user",
      description: "The user to set their balance.",
      type: ApplicationCommandOptionType.User,
      required: true
    },
    {
      name: "amount",
      description: "The amount of money to set it to.",
      type: ApplicationCommandOptionType.Number,
      required: true
    }
  ]
}

export const chatInput: ChatInputCommand = async ctx => {
  const member = ctx.interaction.member
    ? await ctx.interaction.guild!.members.fetch(ctx.interaction.member.user.id)
    : null

  if (!member?.permissions.has(PermissionFlagsBits.ManageGuild)) {
    await ctx.interaction.reply({
      content: "You do not have permission to use this command.",
      flags: [MessageFlags.Ephemeral]
    })
    return
  }

  const targetUser = ctx.interaction.options.getUser("user", true)
  const amount = ctx.interaction.options.getNumber("amount", true)

  let errorContent: string | null = null

  if (targetUser.bot) {
    errorContent = "You cannot pay bots."
  } else if (amount < 0) {
    errorContent = "The amount must be greater than -1."
  }

  if (errorContent) {
    await ctx.interaction.reply({
      content: errorContent,
      flags: [MessageFlags.Ephemeral]
    })
    return
  }

  const targetBalance = await getOrCreateUser(targetUser.id, ctx.guild!.id)

  const modal = (
    <Modal
      title="User Profile"
      onSubmit={async (interaction, context) => {
        const didConfirm = interaction.fields.getTextInputValue("confirm") === config.confirmationCode
        if (!didConfirm) {
          await interaction.reply({
            content: "You did not confirm the action correctly. Balance change cancelled.",
            flags: MessageFlags.Ephemeral
          })
          context.dispose()
        } else {
          await setBalance(targetBalance.userId, ctx.guild!.id, amount)
          await interaction.reply({
            components: [
              <Container accentColor={Colors.Green}>
                <Section>
                  <TextDisplay content={`## Balance Set`} />
                  <TextDisplay
                    content={`You set ${targetUser}'s balance to: $${formatWithCommas(amount)}!`}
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

        context.dispose()
      }}
    >
      <Label label="Set Balance Confirmation">
        <ShortInput
          customId="confirm"
          placeholder={`Type "${config.confirmationCode}" to confirm`}
          required
        />
      </Label>

    </Modal>
  )

  await ctx.interaction.showModal(modal)

}
