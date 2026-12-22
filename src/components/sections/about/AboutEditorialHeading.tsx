import type { AboutHeadingLine } from '../../../types/cms'

interface AboutEditorialHeadingProps {
  lines: AboutHeadingLine[]
}

export function AboutEditorialHeading({ lines }: AboutEditorialHeadingProps) {
  const visibleLines = lines.filter((line) => line.enabled && line.text.trim().length > 0)
  if (visibleLines.length === 0) return null

  return (
    <h2 id="about-us-heading" className="au-heading">
      {visibleLines.map((line, index) => (
        <span
          key={line.id}
          className={[
            'au-heading-line',
            line.isHighlighted ? 'is-highlighted' : '',
            line.breakBeforeDesktop || index === 0 ? 'au-break-desktop' : 'au-inline-desktop',
            line.breakBeforeMobile || index === 0 ? 'au-break-mobile' : 'au-inline-mobile',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          <span className="au-heading-line-inner" data-au-heading-line>
            {line.text}
          </span>
        </span>
      ))}
    </h2>
  )
}
