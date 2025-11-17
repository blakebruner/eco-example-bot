import { and, desc, eq, or, sql } from "drizzle-orm"
import { config } from "@/config"
import { db } from "./db"
import { transactions, users } from "./schema"

export async function getOrCreateUser(userId: string, guildId: string) {
  let user = await db.query.users.findFirst({
    where: and(eq(users.userId, userId), eq(users.guildId, guildId))
  })

  if (!user) {
    const balance = config.defaultBalance
    const [newUser] = await db
      .insert(users)
      .values({
        userId,
        guildId,
        balance: balance.toString()
      })
      .returning()

    if (!newUser) {
      throw new Error("Failed to create user")
    }

    user = newUser
  }

  return user
}

export async function setBalance(
  userId: string,
  guildId: string,
  newBalance: number
) {
  const [updated] = await db
    .update(users)
    .set({
      balance: newBalance.toString(),
      updatedAt: new Date()
    })
    .where(and(eq(users.userId, userId), eq(users.guildId, guildId)))
    .returning()

  if (!updated) {
    throw new Error("Failed to update balance")
  }

  return updated
}

export async function addBalance(
  userId: string,
  guildId: string,
  amount: number
) {
  const result = await db.execute(sql`
    UPDATE "User" 
    SET balance = balance + ${amount}, "updatedAt" = NOW()
    WHERE "userId" = ${userId} AND "guildId" = ${guildId}
    RETURNING *
  `)

  return result.rows[0]
}

export async function transferMoney(
  fromUserId: string,
  toUserId: string,
  guildId: string,
  amount: number
) {
  return await db.transaction(async tx => {
    const sender = await tx.query.users.findFirst({
      where: and(eq(users.userId, fromUserId), eq(users.guildId, guildId))
    })

    if (!sender) {
      throw new Error("Sender not found")
    }

    const senderBalance = parseFloat(sender.balance)
    if (senderBalance < amount) {
      throw new Error("Insufficient balance")
    }

    await tx.execute(sql`
      UPDATE "User" 
      SET balance = balance - ${amount}, "updatedAt" = NOW()
      WHERE "userId" = ${fromUserId} AND "guildId" = ${guildId}
    `)

    const receiver = await tx.query.users.findFirst({
      where: and(eq(users.userId, toUserId), eq(users.guildId, guildId))
    })

    if (!receiver) {
      await tx.insert(users).values({
        userId: toUserId,
        guildId,
        balance: (amount + config.defaultBalance).toString()
      })
    } else {
      await tx.execute(sql`
        UPDATE "User" 
        SET balance = balance + ${amount}, "updatedAt" = NOW()
        WHERE "userId" = ${toUserId} AND "guildId" = ${guildId}
      `)
    }

    const [transaction] = await tx
      .insert(transactions)
      .values({
        fromUserId,
        toUserId,
        guildId,
        amount: amount.toString()
      })
      .returning()

    if (!transaction) {
      throw new Error("Failed to record transaction")
    }

    return transaction
  })
}

export async function giveDaily(
  userId: string,
  guildId: string,
  amount: number
) {
  return await db.transaction(async tx => {
    const result = await tx.execute(sql`
      UPDATE "User" 
      SET 
        balance = balance + ${amount}, 
        "lastDaily" = NOW(),
        "updatedAt" = NOW()
      WHERE "userId" = ${userId} AND "guildId" = ${guildId}
      RETURNING *
    `)
    const updatedUser = result.rows[0]

    if (!updatedUser) {
      throw new Error("Failed to update user for daily")
    }

    return updatedUser
  })
}

export async function getUserTransactions(userId: string, guildId: string) {
  return await db.query.transactions.findMany({
    where: and(
      eq(transactions.guildId, guildId),
      or(eq(transactions.fromUserId, userId), eq(transactions.toUserId, userId))
    ),
    orderBy: [desc(transactions.createdAt)]
  })
}

export async function getLeaderboard(guildId: string, limit: number = 10) {
  return await db.query.users.findMany({
    where: eq(users.guildId, guildId),
    orderBy: [desc(users.balance)],
    limit
  })
}
