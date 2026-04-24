import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { ProgramsGrid } from '../ProgramsGrid'

describe('ProgramsGrid', () => {
  it('renders all 4 program cards', () => {
    render(<ProgramsGrid />)
    expect(screen.getByText('Gi')).toBeInTheDocument()
    expect(screen.getByText('No-Gi')).toBeInTheDocument()
    expect(screen.getByText('Wrestling')).toBeInTheDocument()
    expect(screen.getByText('Kids')).toBeInTheDocument()
  })
})
