import type { ComponentPropsWithoutRef } from 'react'

type HeadingProps = ComponentPropsWithoutRef<'h2'> & { label?: string }

export function SectionHeading({ label, children, ...props }: HeadingProps) {
  return (
    <h2 {...props}>
      {label && <span className="studio-label">{label}</span>}
      {children}
    </h2>
  )
}
