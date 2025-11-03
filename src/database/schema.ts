import { relations } from "drizzle-orm"
import {
  index,
  numeric,
  pgTable,
  serial,
  timestamp,
  uniqueIndex,
  varchar
} from "drizzle-orm/pg-core"

export const users = pgTable(
  "User",
  {
    id: serial("id").primaryKey(),
    userId: varchar("userId", { length: 255 }).notNull(),
    guildId: varchar("guildId", { length: 255 }).notNull(),
    balance: numeric("balance", { precision: 20, scale: 2 })
      .notNull()
      .default("0"),
    lastDaily: timestamp("lastDaily", { mode: "date" }),
    createdAt: timestamp("createdAt", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updatedAt", { mode: "date" })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date())
  },
  table => [
    uniqueIndex("User_userId_guildId_key").on(table.userId, table.guildId),

    index("User_guildId_balance_idx").on(table.guildId, table.balance.desc()),
    index("User_userId_idx").on(table.userId),
    index("User_lastDaily_idx").on(table.lastDaily)
  ]
)

export const transactions = pgTable(
  "Transaction",
  {
    id: serial("id").primaryKey(),
    fromUserId: varchar("fromUserId", { length: 255 }).notNull(),
    toUserId: varchar("toUserId", { length: 255 }).notNull(),
    guildId: varchar("guildId", { length: 255 }).notNull(),
    amount: numeric("amount", { precision: 20, scale: 2 }).notNull(),
    createdAt: timestamp("createdAt", { mode: "date" }).notNull().defaultNow()
  },
  table => [
    index("Transaction_fromUserId_guildId_createdAt_idx").on(
      table.fromUserId,
      table.guildId,
      table.createdAt.desc()
    ),
    index("Transaction_toUserId_guildId_createdAt_idx").on(
      table.toUserId,
      table.guildId,
      table.createdAt.desc()
    ),
    index("Transaction_guildId_createdAt_idx").on(
      table.guildId,
      table.createdAt.desc()
    )
  ]
)

export const usersRelations = relations(users, ({ many }) => ({
  transactionsFrom: many(transactions, { relationName: "TransactionFrom" }),
  transactionsTo: many(transactions, { relationName: "TransactionTo" })
}))

export const transactionsRelations = relations(transactions, ({ one }) => ({
  fromUser: one(users, {
    relationName: "TransactionFrom",
    fields: [transactions.fromUserId, transactions.guildId],
    references: [users.userId, users.guildId]
  }),
  toUser: one(users, {
    relationName: "TransactionTo",
    fields: [transactions.toUserId, transactions.guildId],
    references: [users.userId, users.guildId]
  })
}))

export type User = typeof users.$inferSelect
export type Transaction = typeof transactions.$inferSelect
