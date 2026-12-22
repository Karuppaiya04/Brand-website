import type { ComponentPropsWithoutRef } from 'react'

type BoxProps = ComponentPropsWithoutRef<'div'>

export function Container({ className = '', ...props }: BoxProps) {
  return <div className={`studio-container ${className}`} {...props} />
}

export function Grid({ className = '', ...props }: BoxProps) {
  return <div className={`studio-grid ${className}`} {...props} />
}

type SectionProps = ComponentPropsWithoutRef<'section'> & { fullBleed?: boolean }

export function SectionWrapper({ fullBleed, children, className = '', ...props }: SectionProps) {
  return (
    <section className={`py-section ${className}`} {...props}>
      {fullBleed ? children : <Container>{children}</Container>}
    </section>
  )
}
