import type { ShowreelSectionConfig } from '../../../types/cms'

interface ShowreelHeadingProps {
  content: ShowreelSectionConfig['content']
  align: ShowreelSectionConfig['desktop']['contentAlign']
}

export function ShowreelHeading({ content, align }: ShowreelHeadingProps) {
  if (!content.showHeading && !content.showDescription) return null

  return (
    <div className="sr-head" data-align={align}>
      {content.showHeading && (
        <h2 id="sr-heading" className="sr-heading">
          {content.headingLine1 && (
            <span className="sr-line">
              <span>{content.headingLine1}</span>
            </span>
          )}
          {content.headingHighlight && (
            <span className="sr-line">
              <span className="sr-heading-highlight">{content.headingHighlight}</span>
            </span>
          )}
        </h2>
      )}

      {content.showDescription && content.description && (
        <p className="sr-description">{content.description}</p>
      )}
    </div>
  )
}
