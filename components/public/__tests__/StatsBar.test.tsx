import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { StatsBar } from '../StatsBar'

describe('StatsBar', () => {
  it('renders stat items', () => {
    render(<StatsBar />)
    expect(screen.getByText(/klassen/i)).toBeInTheDocument()
    expect(screen.getByText(/mitglieder/i)).toBeInTheDocument()
    expect(screen.getByText(/schwarzgurte/i)).toBeInTheDocument()
    expect(screen.getByText(/jahre/i)).toBeInTheDocument()
  })
})
