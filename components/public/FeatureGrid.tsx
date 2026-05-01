'use client'

/**
 * FeatureGrid — animated feature showcase grid for landing page sections.
 * Used twice: once for member features (red accent), once for gym features (gold accent).
 *
 * Effects:
 * - Scroll-triggered staggered fade-in (Framer Motion `whileInView`)
 * - Card hover: gradient border activates, icon glows, slight lift
 * - Section eyebrow has a pulsing dot
 */

import { motion } from 'framer-motion'
import {
  Users, CalendarClock, Wallet, Palette, PenTool, UserCircle2, GraduationCap,
  FileQuestion, Megaphone, Tag, Trophy, BarChart3,
  CalendarCheck, NotebookPen, Award, TrendingUp, Brain, Users2,
  Crown, Timer, Bell, Globe, MessageSquareText,
  type LucideIcon,
} from 'lucide-react'

const ICONS: Record<string, LucideIcon> = {
  Users, CalendarClock, Wallet, Palette, PenTool, UserCircle2, GraduationCap,
  FileQuestion, Megaphone, Tag, Trophy, BarChart3,
  CalendarCheck, NotebookPen, Award, TrendingUp, Brain, Users2,
  Crown, Timer, Bell, Globe, MessageSquareText,
}

export interface Feature {
  icon: string
  title: string
  body: string
}

interface FeatureGridProps {
  id: string
  eyebrow: string
  headline: React.ReactNode
  subhead: string
  features: readonly Feature[]
  accent: 'crimson' | 'chalk'
  background?: string
}

const ACCENT = {
  crimson: { color: '#dc2626', glow: 'rgba(220,38,38,0.35)' },
  chalk: { color: '#f5f5f0', glow: 'rgba(245,245,240,0.25)' },
}

export function FeatureGrid({
  id,
  eyebrow,
  headline,
  subhead,
  features,
  accent,
  background = '#0a0a0a',
}: FeatureGridProps) {
  const ac = ACCENT[accent]

  return (
    <section
      id={id}
      style={{
        background,
        padding: '140px 24px',
        borderTop: '1px solid rgba(245,245,240,0.06)',
        position: 'relative',
        overflow: 'hidden',
        scrollMarginTop: 80,
      }}
    >
      {/* Subtle grid background */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(245,245,240,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(245,245,240,0.025) 1px, transparent 1px)',
          backgroundSize: '80px 80px',
          maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 80%)',
        }}
      />

      <div style={{ maxWidth: 1200, margin: '0 auto', position: 'relative', zIndex: 1 }}>
        {/* Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.5 }}
          style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}
        >
          <motion.span
            animate={{ scale: [1, 1.4, 1], opacity: [1, 0.6, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ width: 8, height: 8, borderRadius: '50%', background: ac.color, boxShadow: `0 0 16px ${ac.glow}` }}
          />
          <p
            style={{
              fontFamily: 'var(--f-mono)',
              fontSize: 11,
              letterSpacing: '0.32em',
              textTransform: 'uppercase',
              color: ac.color,
              fontWeight: 700,
              margin: 0,
            }}
          >
            {eyebrow}
          </p>
        </motion.div>

        {/* Headline */}
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, delay: 0.1 }}
          style={{
            fontFamily: 'var(--f-display)',
            fontSize: 'clamp(40px, 6vw, 84px)',
            fontWeight: 900,
            color: '#f5f5f0',
            textTransform: 'uppercase',
            letterSpacing: '-0.02em',
            lineHeight: 0.92,
            margin: '0 0 28px',
            maxWidth: 900,
          }}
        >
          {headline}
        </motion.h2>

        {/* Subhead */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, delay: 0.2 }}
          style={{
            fontFamily: 'var(--f-serif)',
            fontStyle: 'italic',
            fontSize: 'clamp(16px, 1.6vw, 20px)',
            color: '#9a9a96',
            maxWidth: 640,
            lineHeight: 1.65,
            margin: '0 0 80px',
          }}
        >
          {subhead}
        </motion.p>

        {/* Bento grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: 16,
          }}
        >
          {features.map((feature, i) => {
            const Icon = ICONS[feature.icon] ?? Trophy
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{
                  duration: 0.5,
                  delay: Math.min(i * 0.04, 0.4),
                  ease: 'easeOut',
                }}
                whileHover={{
                  y: -4,
                  transition: { duration: 0.2 },
                }}
                style={{
                  position: 'relative',
                  padding: '32px 28px',
                  background: 'rgba(245,245,240,0.02)',
                  border: '1px solid rgba(245,245,240,0.08)',
                  cursor: 'default',
                  transition: 'border-color 0.2s, background 0.2s',
                  // Hover styles handled inline + via wrapping CSS-in-JS hack below
                }}
                className="feature-card"
              >
                {/* Icon */}
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 48,
                    height: 48,
                    background: `${ac.color}14`,
                    border: `1px solid ${ac.color}30`,
                    marginBottom: 24,
                    transition: 'box-shadow 0.3s, transform 0.3s',
                  }}
                  className="feature-icon"
                >
                  <Icon size={22} color={ac.color} strokeWidth={1.8} />
                </div>

                {/* Title */}
                <h3
                  style={{
                    fontFamily: 'var(--f-display)',
                    fontSize: 22,
                    fontWeight: 900,
                    color: '#f5f5f0',
                    textTransform: 'uppercase',
                    letterSpacing: '-0.005em',
                    margin: '0 0 12px',
                    lineHeight: 1.1,
                  }}
                >
                  {feature.title}
                </h3>

                {/* Body */}
                <p
                  style={{
                    fontFamily: 'var(--f-mono)',
                    fontSize: 13,
                    color: '#9a9a96',
                    lineHeight: 1.65,
                    margin: 0,
                  }}
                >
                  {feature.body}
                </p>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Hover effects via global styles (scoped via class) */}
      <style jsx>{`
        section :global(.feature-card):hover {
          background: rgba(245, 245, 240, 0.04) !important;
          border-color: ${ac.color}55 !important;
        }
        section :global(.feature-card):hover :global(.feature-icon) {
          box-shadow: 0 0 32px ${ac.glow};
          transform: scale(1.06);
        }
      `}</style>
    </section>
  )
}
