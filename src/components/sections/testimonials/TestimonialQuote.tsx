import type { TestimonialItemConfig } from '../../../types/cms'

interface TestimonialQuoteProps {
  item: TestimonialItemConfig
  transitionKey: number
}

function splitQuoteLines(quote: string): string[] {
  const sentences = quote
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
  if (sentences.length > 1) return sentences
  return [quote.trim()]
}

export function TestimonialQuote({ item, transitionKey }: TestimonialQuoteProps) {
  const segments = splitQuoteLines(item.quote)

  return (
    <div
      key={`quote-${item.id}-${transitionKey}`}
      className="tm-quote-block"
      data-tm-quote-container
    >
      <div
        className="tm-quote-mark-wrap"
        data-tm-entrance="quote-mark"
        data-tm-quote-mark
        aria-hidden="true"
      >
        <svg viewBox="0 0 64 48" fill="none" className="tm-quote-mark-svg">
          <path
            d="M27.4 6.2C18.2 10.6 12.6 17.8 11.4 27.6H26.4V46H4V28.4C4 14.8 11.8 4.4 25.4 0L27.4 6.2ZM60.4 6.2C51.2 10.6 45.6 17.8 44.4 27.6H59.4V46H37V28.4C37 14.8 44.8 4.4 58.4 0L60.4 6.2Z"
            fill="currentColor"
          />
        </svg>
      </div>

      <blockquote className="tm-blockquote" data-tm-entrance="quote-text">
        <p className="tm-quote-text">
          {segments.map((segment, idx) => (
            <span key={`${item.id}-seg-${idx}`} className="tm-quote-line-wrap">
              <span className="tm-quote-line" data-tm-quote-line>
                {segment}
                {idx < segments.length - 1 ? ' ' : ''}
              </span>
            </span>
          ))}
        </p>
      </blockquote>
    </div>
  )
}
