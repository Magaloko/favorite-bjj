import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { AdminSidebar } from '../AdminSidebar'
import { coachNavConfig } from '../configs/coach'
import { ownerNavConfig } from '../configs/owner'
import { developerNavConfig } from '../configs/developer'

vi.mock('lucide-react', () => ({
  LogOut: () => null,
  ChevronLeft: () => null,
  ChevronRight: () => null,
  MoreHorizontal: () => null,
  X: () => null,
  Zap: () => null,
  LayoutDashboard: () => null,
  CheckSquare: () => null,
  CalendarDays: () => null,
  Users: () => null,
  Award: () => null,
  ClipboardList: () => null,
  FileText: () => null,
  Megaphone: () => null,
  BookOpen: () => null,
  GraduationCap: () => null,
  MonitorPlay: () => null,
  Building2: () => null,
  Settings: () => null,
  ScrollText: () => null,
  SlidersHorizontal: () => null,
  Trophy: () => null,
  UsersRound: () => null,
  FileUp: () => null,
  Timer: () => null,
  Camera: () => null,
  Code2: () => null,
  Palette: () => null,
  BarChart3: () => null,
}))

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/dashboard',
  useRouter: () => ({ push: vi.fn() }),
}))
vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({ auth: { signOut: vi.fn().mockResolvedValue({}) } }),
}))
vi.mock('@/gym.config', () => ({ default: { mode: 'full' } }))
vi.mock('@/components/LanguageSwitcher', () => ({
  LanguageSwitcher: () => <div data-testid="lang-switcher" />,
}))

const baseProps = {
  user: { name: 'Max Trainer' },
  lang: 'de' as const,
  collapsed: false,
  onToggle: vi.fn(),
}

describe('AdminSidebar — coach', () => {
  it('renders only coach items', () => {
    render(<AdminSidebar role="coach" config={coachNavConfig('de')} {...baseProps} />)
    expect(screen.getAllByRole('link', { name: /dashboard/i })[0]).toBeInTheDocument()
    expect(screen.queryByText(/berichte/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/einstellungen/i)).not.toBeInTheDocument()
  })
})

describe('AdminSidebar — owner', () => {
  it('renders business section items', () => {
    render(<AdminSidebar role="owner" config={ownerNavConfig('de')} {...baseProps} />)
    expect(screen.getByRole('link', { name: /berichte/i })).toBeInTheDocument()
  })

  it('does not render DeveloperStrip', () => {
    render(<AdminSidebar role="owner" config={ownerNavConfig('de')} {...baseProps} />)
    expect(screen.queryByText(/god mode/i)).not.toBeInTheDocument()
  })
})

describe('AdminSidebar — developer', () => {
  it('renders DeveloperStrip', () => {
    render(<AdminSidebar role="developer" config={developerNavConfig('de')} {...baseProps} />)
    expect(screen.getByText(/god mode/i)).toBeInTheDocument()
  })

  it('renders developer section items', () => {
    render(<AdminSidebar role="developer" config={developerNavConfig('de')} {...baseProps} />)
    expect(screen.getByRole('link', { name: /developer panel/i })).toBeInTheDocument()
  })
})

describe('AdminSidebar — collapse', () => {
  it('calls onToggle when toggle button clicked', () => {
    const onToggle = vi.fn()
    render(<AdminSidebar role="owner" config={ownerNavConfig('de')} {...baseProps} onToggle={onToggle} />)
    fireEvent.click(screen.getByRole('button', { name: /collapse sidebar/i }))
    expect(onToggle).toHaveBeenCalledOnce()
  })

  it('hides nav labels when collapsed', () => {
    render(<AdminSidebar role="owner" config={ownerNavConfig('de')} {...baseProps} collapsed />)
    expect(screen.queryByText('Berichte')).not.toBeInTheDocument()
  })
})

describe('AdminSidebar — pendingApprovals badge', () => {
  it('shows badge on klassen link when pendingApprovals > 0', () => {
    render(<AdminSidebar role="owner" config={ownerNavConfig('de')} {...baseProps} pendingApprovals={3} />)
    expect(screen.getByText('3')).toBeInTheDocument()
  })

  it('hides badge when pendingApprovals is 0', () => {
    render(<AdminSidebar role="owner" config={ownerNavConfig('de')} {...baseProps} pendingApprovals={0} />)
    expect(screen.queryByText('0')).not.toBeInTheDocument()
  })
})
