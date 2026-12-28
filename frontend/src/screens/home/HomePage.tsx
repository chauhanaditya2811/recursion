import Link from 'next/link';
import { ArrowRight, ArrowUpRight, CalendarDays, MapPin, Layers3, Globe2 } from 'lucide-react';
import { LunarViewer } from './LunarViewer';
import { FeaturedEvents } from './FeaturedEvents';
import { spotlights } from './spotlights';
import { technicalEvents } from '@recursion/backend/domain/data/technical-events';
import { nonTechnicalEvents } from '@recursion/backend/domain/data/non-technical-events';
import './home.css';

const facts = [
  { icon: CalendarDays, label: 'Proposed dates', value: '26–27 Feb 2027' },
  { icon: MapPin, label: 'Location', value: 'Puducherry, India' },
  { icon: Layers3, label: 'Main programme', value: `${technicalEvents.length + nonTechnicalEvents.length} competitions` },
  { icon: Globe2, label: 'Participation', value: 'Across India' },
];

export function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <p className="eyebrow hero-kicker"><span />National tech festival</p>
            <h1>
              <span className="hero-recursion">RECURSION <sup>’27</sup></span>
              <span className="hero-lunova"><i>×</i> LUNOVA</span>
            </h1>
            <p className="hero-description">
              Two days of code, design and discovery at Pondicherry University.
              Explore competitions for students from across India.
            </p>
            <div className="hero-actions">
              <Link className="btn primary" href="/events">Explore events <ArrowRight size={18} /></Link>
              <Link className="btn secondary" href="/schedule"><CalendarDays size={17} /> View schedule</Link>
            </div>
          </div>
          <LunarViewer />
        </div>
      </section>
      <section className="facts-strip" aria-label="Festival at a glance">
        <div className="wrap facts">
          {facts.map(({ icon: Icon, label, value }) => (
            <div className="fact" key={label}>
              <Icon aria-hidden="true" strokeWidth={1.5} />
              <div><span>{label}</span><strong>{value}</strong></div>
            </div>
          ))}
        </div>
      </section>
      <FeaturedEvents groups={spotlights} />
      <section className="wrap home-programme">
        <div>
          <p className="eyebrow">Festival programme</p>
          <h2>Beyond the main fest.</h2>
          <p>Explore the online hackathon, university sports and internal pre-events in the proposed February programme.</p>
        </div>
        <Link className="text-link" href="/schedule">See the schedule <ArrowUpRight size={17} /></Link>
      </section>
    </>
  );
}
