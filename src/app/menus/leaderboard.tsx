import { Section, Separator, TextDisplay, Thumbnail } from "commandkit"
import { type MenuData, paginationMenu } from "commandkit-plugin-menu"
import type { Client } from "discord.js"
import { getLeaderboard } from "@/database/queries"
import type { User } from "@/database/schema"
import { formatWithCommas } from "@/utils/formatter"

export interface LeaderboardData extends MenuData {
  params: {
    guildId: string
    client: Client
  }
  item: User
}

export default paginationMenu<LeaderboardData>({
  name: "leaderboard",
  color: "#ffeed9",
  perPage: 5,
  preloadAll: true,

  sessionOptions: {
    ephemeral: true
  },

  createKey(params) {
    return `${this.name}|${params.guildId}`
  },

  async fetch(params) {
    const leaderboard = await getLeaderboard(params.guildId)
    return leaderboard
  },

  async renderItem(item, index, pageIndex, ctx) {
    const user = await ctx.params.client.users.fetch(item.userId)

    return (
      <>
        <Separator />
        <Section>
          <TextDisplay content={`### Rank #${index + 1}`} />
          <TextDisplay
            content={`- **User:** ${user}\n - **Balance:** $${formatWithCommas(item.balance)}`}
          />
          <Thumbnail url={user.displayAvatarURL()} />
        </Section>
      </>
    )
  },

  async renderTitle(ctx) {
    return <TextDisplay content="# Balance Leaderboard" />
  },

  async renderFooter(ctx) {
    return <Separator />
  }
})
