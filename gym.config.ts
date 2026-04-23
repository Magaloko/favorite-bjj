import type { GymConfig } from '@/lib/gym-config'

const config: GymConfig = {
  mode: 'public-only',

  name: 'Favorite Brazilian Jiu Jitsu',
  sport: 'bjj',
  tagline: 'BJJ · Grappling · Wrestling · Kindertraining in Wien.',
  logo: '/logo.jpg',
  affiliation: 'Gremlin Jiu Jitsu',
  colors: {
    primary: '#E8000F',
    secondary: '#000000',
  },
  defaultLanguage: 'de',

  address: 'Johannagasse 29-35/15/R02, 1040 Wien',
  emailFrom: 'info@favorite-jiujitsu.at',

  social: {
    instagram: 'https://www.instagram.com/favorite.jiujitsu.academy/',
    facebook: null,
    whatsapp: null,
  },

  features: {
    blog: false,
    pricing: true,
    tournaments: true,
    publicCoaches: true,
    heroSlides: true,
  },
}

export default config
