interface ContactEditorialHeadingProps {
  showHeading: boolean
  headingLine1: string
  headingLine2: string
  headingHighlight: string
  showDescription: boolean
  description: string
}

export function ContactEditorialHeading({
  showHeading,
  headingLine1,
  headingLine2,
  headingHighlight,
  showDescription,
  description,
}: ContactEditorialHeadingProps) {
  return (
    <div className="ct-heading-block">
      {showHeading && (
        <h2 id="contact-heading" className="ct-heading">
          {headingLine1 && (
            <span className="ct-heading-line">
              <span className="ct-heading-line-inner" data-ct-heading-line>
                {headingLine1}
              </span>
            </span>
          )}
          {headingLine2 && (
            <span className="ct-heading-line">
              <span className="ct-heading-line-inner" data-ct-heading-line>
                {headingLine2}
              </span>
            </span>
          )}
          {headingHighlight && (
            <span className="ct-heading-line is-highlighted">
              <span className="ct-heading-line-inner" data-ct-heading-line>
                {headingHighlight}
              </span>
            </span>
          )}
        </h2>
      )}

      {showDescription && description && (
        <p className="ct-description" data-ct-entrance="desc">
          {description}
        </p>
      )}
    </div>
  )
}
