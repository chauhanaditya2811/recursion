import Link from "next/link";
import { describeAudience, type FestivalEvent } from '@recursion/backend/domain/events';
import "./events.css";

export function EventPage({ event }: { event: FestivalEvent }) {
  const facts = [
    ["Proposed dates", event.date],
    ["Participation", event.format],
    ["Who can enter", describeAudience(event)],
    ["Registration fee", "To be announced"],
    ...(event.divisions ? [["Categories", event.divisions]] : []),
    ...(event.rounds ? [["Format", event.rounds]] : []),
    ...(event.category === "Hackathon" ? [["Mode", "Online"]] : []),
  ];
  return (
    <div className="catalog-page event-detail" data-category={event.category}>
      <Link className="catalog-back" href={`/events?category=${encodeURIComponent(event.category)}`}>← {event.category} events</Link>
      <header className="event-intro">
        <div className="event-intro-words">
          <p className="catalog-kicker">{event.discipline}</p>
          <h1>{event.name}<span>.</span></h1>
          <p className="catalog-lede">{event.summary}</p>
        </div>
        <div className="event-intro-moon" aria-hidden="true" />
      </header>
      <div className="event-layout">
        <div className="event-sections">
          <section><h2>About the event</h2>{event.details.map((line) => <p key={line}>{line}</p>)}</section>
          {event.judging && <section><h2>Suggested judging criteria</h2><ul>{event.judging.map((item) => <li key={item}>{item}</li>)}</ul></section>}
          {event.aiPolicy && <section><h2>AI policy</h2><p>{event.aiPolicy}</p></section>}
        </div>
        <aside className="event-facts" aria-label="Participation details">
          <h2>Participation details</h2>
          <dl>{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
          <Link href={`/register?event=${event.id}`} className="event-register">Go to registration <span aria-hidden="true">↗</span></Link>
        </aside>
      </div>
    </div>
  );
}
