import type { AboutDisciplineItem } from '../../../types/cms'

interface CreativeDisciplinesStatementProps {
  enabled: boolean
  countOverride: string | null
  supportingStatement: string
  showDisciplinesList: boolean
  disciplines: AboutDisciplineItem[]
}

export function CreativeDisciplinesStatement({
  enabled,
  countOverride,
  supportingStatement,
  showDisciplinesList,
  disciplines,
}: CreativeDisciplinesStatementProps) {
  if (!enabled) return null

  const activeDisciplines = disciplines.filter(
    (d) => d.enabled && d.name.trim().length > 0,
  )
  const displayCount =
    countOverride?.trim() || String(activeDisciplines.length).padStart(2, '0')

  return (
    <div className="au-disciplines-wrap" data-au-disciplines>
      <div className="au-disciplines-top">
        <div className="au-number-mask" aria-hidden="true">
          <span className="au-disciplines-number" data-au-number>
            {displayCount}
          </span>
        </div>
        {supportingStatement.trim().length > 0 && (
          <p className="au-supporting-statement">{supportingStatement}</p>
        )}
      </div>

      {showDisciplinesList && activeDisciplines.length > 0 && (
        <ul
          className="au-disciplines-list"
          aria-label="Creative media agency disciplines"
        >
          {activeDisciplines.map((item) => (
            <li key={item.id} className="au-discipline-chip">
              <span className="au-discipline-num">{item.number}</span>
              <span className="au-discipline-name">{item.name}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
