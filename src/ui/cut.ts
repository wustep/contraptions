/**
 * How tall to make a box that scrolls so that the last line in sight is cut through its middle, or 0 to leave it as it
 * is. Cut between two lines, as it would fall as often as not, what is in sight looks like all there is.
 */
export function cutThrough(box: HTMLElement): number {
  const { top, height } = box.getBoundingClientRect()
  const words = document.createTreeWalker(box, NodeFilter.SHOW_TEXT)
  const line = document.createRange()
  let cut = 0
  let more = false
  while (words.nextNode()) {
    line.selectNodeContents(words.currentNode)
    for (const r of line.getClientRects()) {
      const y = r.top - top + box.scrollTop + r.height * 0.7
      if (y > height) more = true
      else cut = Math.max(cut, y)
    }
  }
  // With room for only a line or two, they are had whole.
  return more && cut > 80 ? cut : 0
}
