export function formatWithCommas(
  value: number | bigint | string,
  locale = "en-US"
): string {
  if (typeof value === "string") {
    value = parseFloat(value)
  }

  return new Intl.NumberFormat(locale, {
    useGrouping: true,
    maximumFractionDigits: 2
  }).format(value)
}
