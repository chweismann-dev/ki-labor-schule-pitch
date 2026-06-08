/**
 * Strips Markdown syntax from text for display in compact areas (chat bubbles, inline panels).
 * Converts tables to readable "A · B · C" format, removes all formatting markers.
 */
export function stripMarkdown(text: string): string {
  return text
    // Remove horizontal rules (--- or ***)
    .replace(/^[-*]{3,}\s*$/gm, '')
    // Remove headings
    .replace(/^#{1,6}\s+/gm, '')
    // Bold+italic
    .replace(/\*{3}(.*?)\*{3}/gs, '$1')
    // Bold
    .replace(/\*\*(.*?)\*\*/gs, '$1')
    // Italic
    .replace(/\*(.*?)\*/gs, '$1')
    // Inline code
    .replace(/`([^`\n]+)`/g, '$1')
    // Remove fenced code block markers
    .replace(/^```[^\n]*$/gm, '')
    // Remove table header separator rows (| :--- | --- |)
    .replace(/^\|[-:| ]+\|$/gm, '')
    // Convert table rows: | A | B | C | → A · B · C
    .replace(/^\|(.*)\|$/gm, (_, inner: string) =>
      inner.split('|').map((s) => s.trim()).filter(Boolean).join(' · ')
    )
    // Remove blockquote markers
    .replace(/^>\s*/gm, '')
    // Collapse 3+ blank lines to 2
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}
