import {
  Section,
  Separator,
  TextDisplay,
  Thumbnail
} from "commandkit"
import { type MenuData, paginationMenu } from "commandkit-plugin-menu"
import { type Client, time } from "discord.js"
import { getUserTransactions } from "@/database/queries"
import type { Transaction } from "@/database/schema"
import { formatWithCommas } from "@/utils/formatter"

export interface TransactionsData extends MenuData {
  params: {
    userId: string
    guildId: string
    client: Client
  }
  item: Transaction
}

export default paginationMenu<TransactionsData>({
  name: "transactions",
  color: "#ffeed9",
  perPage: 1,
  preloadAll: true,

  sessionOptions: {
    ephemeral: true
  },

  createKey(params) {
    return `${this.name}|${params.userId}${params.guildId}`
  },

  async fetch(params) {
    const transactions = await getUserTransactions(
      params.userId,
      params.guildId
    )
    return transactions
  },

  async renderItem(item, index, pageIndex, ctx) {
    const toUser = await ctx.params.client.users.fetch(item.toUserId)

    return (
      <>
        <Separator />
        <Section>
          <TextDisplay
            content={`### Transaction ID #${item.id}`}
          />
          <TextDisplay
            content={`- **To:** <@${item.toUserId}>\n - **From:** <@${item.fromUserId}>\n - **Amount:** $${formatWithCommas(item.amount)}\n - **Date:** ${time(item.createdAt, "F")}`}
          />
          <Thumbnail url={toUser.displayAvatarURL()} />
        </Section>
      </>
    )
  },

  async renderTitle(ctx) {
    return (
      <TextDisplay
        content={`# Transaction History - <@${ctx.params.userId}>`}
      />
    )
  },

  async renderFooter(ctx) {
    return <Separator />
  }
})
