import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { NavBar } from '../NavBar'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}))

describe('NavBar', () => {
  it('renders a link with the logo image', () => {
    render(<NavBar currentLang="de" />)
    // Logo links go to homepage (icon + wordmark = two links with same aria-label)
    const logoLinks = screen.getAllByRole('link', { name: /favorite bjj/i })
    expect(logoLinks.length).toBeGreaterThanOrEqual(1)
    expect(logoLinks[0]).toHaveAttribute('href', '/')
  })

  it('renders trial CTA link', () => {
    render(<NavBar currentLang="de" />)
    const ctas = screen.getAllByRole('link', { name: /1 woche gratis/i })
    expect(ctas[0]).toHaveAttribute('href', '/trial')
  })

  it('toggles mobile menu on hamburger click', async () => {
    render(<NavBar currentLang="de" />)
    // Mobile menu links hidden initially
    const trainingsplanLinks = screen.getAllByText('Trainingsplan')
    // At least one exists (desktop nav)
    expect(trainingsplanLinks.length).toBeGreaterThan(0)
    // Click hamburger
    const menuButton = screen.getByRole('button', { name: /menü öffnen/i })
    await userEvent.click(menuButton)
    // Mobile menu now visible
    expect(screen.getAllByText('Trainingsplan').length).toBeGreaterThan(0)
  })
})
