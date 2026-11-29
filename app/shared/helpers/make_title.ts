const TITLE_MAX: number = 30

export const makeTitle = (text: string, maxChars = TITLE_MAX) => {
  const chars = [...text.trim()]

  if (chars.length <= maxChars) return chars.join('')

  const cut = chars.slice(0, maxChars - 1).join('')
  const lastSpace = cut.lastIndexOf(' ')

  return (lastSpace > maxChars / 2 ? cut.slice(0, lastSpace) : cut).trimEnd() + '…'
}
