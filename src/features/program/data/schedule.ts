export type ProgrammeTrack = 'Main fest' | 'Hackathon' | 'University only'

export interface ProgrammeEntry {
  dates: string
  track: ProgrammeTrack
  title: string
  details: string
  items?: string[]
  action?: { label: string; href: string }
}

export const programmeTracks: ProgrammeTrack[] = ['Main fest', 'Hackathon', 'University only']

export const programme: ProgrammeEntry[] = [
  {
    dates: '19–20',
    track: 'University only',
    title: 'Badminton',
    details: 'Four categories for Pondicherry University students.',
    items: ['Men’s singles', 'Men’s doubles', 'Mixed doubles', 'Women’s singles'],
    action: { label: 'Explore university sports', href: '/events?category=Sports' },
  },
  {
    dates: '20–21',
    track: 'University only',
    title: 'Men’s cricket',
    details: 'A team competition for university students. The organizers expect 16 teams and will announce fixtures separately.',
    action: { label: 'View cricket details', href: '/events/mens-cricket' },
  },
  {
    dates: '22–23',
    track: 'Hackathon',
    title: 'LUMICODE 24',
    details: 'A 24-hour online innovation hackathon with three problem domains. The winning team in each domain advances to the overall final.',
    action: { label: 'Explore the hackathon', href: '/events/lumicode-24' },
  },
  {
    dates: '24 & 26',
    track: 'University only',
    title: 'Football under the lights',
    details: 'Men’s and women’s university teams play night matches on both dates. The organizers expect 16 men’s teams and 8 women’s teams.',
  },
  {
    dates: '26–27',
    track: 'Main fest',
    title: 'Technical & non-technical events',
    details: 'Two days at Pondicherry University for students from other institutions. Explore seven technical and eight non-technical competitions.',
    action: { label: 'Browse main events', href: '/events' },
  },
  {
    dates: 'TBA',
    track: 'University only',
    title: 'Internal pre-events',
    details: 'These activities are exclusively for Pondicherry University students. Dates will be announced.',
    items: ['Internal Hackathon', 'Coding and Decoding', 'Internal Backtracking Challenge', 'Non-Technical Treasure Hunt', 'Slow Cycle Race'],
    action: { label: 'Explore internal events', href: '/events?category=Internal' },
  },
]
