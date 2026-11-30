'use client'

import { useState } from 'react'
import Link from 'next/link'
import { programme, programmeTracks, type ProgrammeTrack } from './data/schedule'
import './program.css'

export function SchedulePage() {
  const [track, setTrack] = useState<ProgrammeTrack | 'All'>('All')
  const entries = programme.filter((item) => track === 'All' || item.track === track)

  return (
    <section className="program-page" aria-labelledby="schedule-title">
      <header className="program-intro">
        <div>
          <p className="program-eyebrow">February 2027 · Proposed dates</p>
          <h1 id="schedule-title">Fest schedule<span>.</span></h1>
          <p className="program-lede">
            The main fest runs on 26–27 February. Explore the lead-up with university sports
            and the LUMICODE 24 online hackathon.
          </p>
        </div>
        <div className="program-lunar" aria-hidden="true"><i /><i /><i /></div>
      </header>
      <div className="program-filters" role="group" aria-label="Filter schedule by event type">
        {(['All', ...programmeTracks] as const).map((item) => (
          <button key={item} type="button" aria-pressed={track === item} onClick={() => setTrack(item)}>
            {item === 'All' ? 'All dates' : item}
          </button>
        ))}
      </div>
      <p className="program-sr-only" role="status">{entries.length} schedule entries</p>
      <ol className="program-timeline">
        {entries.map((item) => (
          <li key={item.title} className="program-session">
            <div className="program-date">
              <span className="program-month">{item.dates === 'TBA' ? 'Date' : 'February'}</span>
              <strong>{item.dates}</strong>
            </div>
            <div className="program-session-body">
              <span className="program-track">{item.track}</span>
              <h2>{item.title}</h2>
              <p>{item.details}</p>
              {item.items && (
                <ul className="program-item-list">
                  {item.items.map((detail) => <li key={detail}>{detail}</li>)}
                </ul>
              )}
              {item.action && (
                <Link className="program-link" href={item.action.href}>
                  {item.action.label}<span aria-hidden="true">↗</span>
                </Link>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
