import Link from "next/link";
import type { FestivalEvent } from '@recursion/backend/domain/events';

export function EventCard({ event }: { event: FestivalEvent }) {
  return (
    <article className="catalog-card" data-category={event.category}>
      <Link href={`/events/${event.id}`} className="catalog-card-link">
        <div className="catalog-card-category">
          <i className="catalog-phase" aria-hidden="true" />
          {event.category}
        </div>
        <h2>{event.name}</h2>
        <p>{event.summary}</p>
        <div className="catalog-card-bottom">
          <span>{event.format}</span><span aria-hidden="true" className="catalog-card-arrow">↗</span>
        </div>
      </Link>
    </article>
  );
}
