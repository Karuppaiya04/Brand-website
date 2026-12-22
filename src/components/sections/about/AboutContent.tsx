import { Fragment } from 'react'
import type { AboutContentBlock } from '../../../types/cms'
import { tokenizeAboutParagraph } from './aboutTextHighlight'

interface AboutContentProps {
  showPrimaryStatement: boolean
  primaryStatement: string
  contentBlocks: AboutContentBlock[]
  part?: 'statement' | 'description' | 'all'
}

export function AboutContent({
  showPrimaryStatement,
  primaryStatement,
  contentBlocks,
  part = 'all',
}: AboutContentProps) {
  const enabledBlocks = contentBlocks.filter(
    (block) => block.enabled && block.text.trim().length > 0,
  )

  const renderStatement =
    (part === 'all' || part === 'statement') &&
    showPrimaryStatement &&
    primaryStatement.trim().length > 0

  const renderDescription =
    (part === 'all' || part === 'description') && enabledBlocks.length > 0

  if (!renderStatement && !renderDescription) return null

  return (
    <div className="au-editorial-copy">
      {renderStatement && (
        <p className="au-primary-statement" data-au-statement>
          {primaryStatement}
        </p>
      )}

      {renderDescription && (
        <div className="au-description-stack" data-au-description>
          {enabledBlocks.map((block) => {
            const isStatementBlock = block.role === 'statement'
            const tokens = tokenizeAboutParagraph(block.text, block.highlightPhrases)
            return (
              <p
                key={block.id}
                className={isStatementBlock ? 'au-inline-statement' : 'au-paragraph'}
                data-au-paragraph
              >
                {tokens.map((token, idx) => (
                  <Fragment key={`${block.id}-${idx}`}>
                    <span
                      className={`au-scroll-word${token.highlighted ? ' is-highlight-word' : ''}`}
                      data-au-word={token.highlighted ? 'highlight' : 'normal'}
                    >
                      {token.word}
                    </span>
                    {idx < tokens.length - 1 ? ' ' : ''}
                  </Fragment>
                ))}
              </p>
            )
          })}
        </div>
      )}
    </div>
  )
}
