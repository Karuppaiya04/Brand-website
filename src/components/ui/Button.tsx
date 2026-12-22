import type { ComponentPropsWithRef } from 'react'

type Appearance = { variant?: 'primary' | 'outline' }

export function Button({
  variant = 'primary', className = '', type = 'button', ...props
}: Appearance & ComponentPropsWithRef<'button'>) {
  return <button type={type} className={`studio-button is-${variant} ${className}`} {...props} />
}

export function ButtonLink({
  variant = 'primary', className = '', ...props
}: Appearance & ComponentPropsWithRef<'a'> & { href: string }) {
  return <a className={`studio-button is-${variant} ${className}`} {...props} />
}
