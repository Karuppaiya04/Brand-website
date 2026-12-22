import type { ResultsImpactSectionConfig } from '../../../types/cms'

interface ImpactHeadingProps {
  content: ResultsImpactSectionConfig['content']
  align: ResultsImpactSectionConfig['desktop']['contentAlign']
}

export function ImpactHeading({ content, align }: ImpactHeadingProps) {
  if (!content.showHeading && !content.showDescription) return null

  return (
    <div className="ri-head" data-align={align}>
      {content.showHeading && (
        <h2 id="ri-heading" className="ri-heading">
          {content.headingLine1 && (
            <span className="ri-line">
              <span>{content.headingLine1}</span>
            </span>
          )}
          {content.headingHighlight && (
            <span className="ri-line">
              <span className="ri-heading-highlight">{content.headingHighlight}</span>
            </span>
          )}
        </h2>
      )}

      {content.showDescription && content.description && (
        <p className="ri-description">{content.description}</p>
      )}
    </div>
  )
}
