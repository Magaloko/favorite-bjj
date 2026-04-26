import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { DeveloperStrip } from '../DeveloperStrip'

describe('DeveloperStrip', () => {
  it('renders GOD MODE label when not collapsed', () => {
    render(<DeveloperStrip collapsed={false} />)
    expect(screen.getByText(/god mode/i)).toBeInTheDocument()
  })

  it('hides label when collapsed', () => {
    render(<DeveloperStrip collapsed />)
    expect(screen.queryByText(/god mode/i)).not.toBeInTheDocument()
  })

  it('always renders the zap icon container', () => {
    const { container } = render(<DeveloperStrip collapsed />)
    expect(container.firstChild).toBeInTheDocument()
  })
})
