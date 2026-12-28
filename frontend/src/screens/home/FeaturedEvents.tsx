'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { SpotlightGroup } from './spotlights';

export function FeaturedEvents({ groups }: { groups: SpotlightGroup[] }) {
  const [selected, setSelected] = useState(0);

  return (
    <section className="wrap highlights" aria-labelledby="highlights-heading">
      <div className="section-intro">
        <div>
          <p className="eyebrow"><span />Event catalogue</p>
          <h2 id="highlights-heading">In the spotlight<span>.</span></h2>
        </div>
        <Link className="text-link" href="/events">All events <ArrowRight size={17} /></Link>
      </div>
      <div className="highlight-filters" role="group" aria-label="Spotlight category">
        {groups.map(({ label }, index) => (
          <button type="button" key={label} aria-pressed={selected === index} onClick={() => setSelected(index)}>
            {label}
          </button>
        ))}
      </div>
      <div className="spotlight-grid">
        {groups[selected].events.map((event) => (
          <Link className="spot-card" href={'/events/' + event.id} key={event.id}>
            <div className="spot-art">
              <img src={event.cover} width="724" height="724" loading="lazy" alt="" />
              <span>{event.category}</span>
            </div>
            <div className="spot-content">
              <p>{event.discipline}</p>
              <h3>{event.name}</h3>
              <div className="spot-bottom"><span>{event.format}</span><ArrowUpRight size={17} /></div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
