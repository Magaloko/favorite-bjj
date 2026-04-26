import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Hero } from '../Hero'
import type { HeroSlide } from '@/app/actions/hero-slides'

const defaultSlides: HeroSlide[] = []

describe('Hero', () => {
  it('renders CTA link to /trial', () => {
    render(<Hero slides={defaultSlides} lang="de" nextClass={null} />)
    const cta = screen.getByRole('link', { name: /1 woche gratis/i })
    expect(cta).toHaveAttribute('href', '/trial')
  })
  it('renders stundenplan link', () => {
    render(<Hero slides={defaultSlides} lang="de" nextClass={null} />)
    const link = screen.getByRole('link', { name: /stundenplan/i })
    expect(link).toHaveAttribute('href', '/trainingsplan')
  })
  it('renders headline', () => {
    render(<Hero slides={defaultSlides} lang="de" nextClass={null} />)
    expect(screen.getByText(/die sanfte/i)).toBeInTheDocument()
  })
})
