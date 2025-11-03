export const config = {
  defaultBalance: 1000,
  dailyRange: { min: 100, max: 500 },
  confirmationCode: "confirm",
  balanceGainOnMessage(messageLength: number) {
    return Math.min(10, Math.max(1, Math.floor(messageLength / 20)))
  }
}
