"use client";

import { useRef, type FormEvent } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { eventCategories, findEvents } from '@recursion/backend/domain/events';
import { EventCard } from "./EventCard";
import "./events.css";

export function EventsPage() {
  const pathname = usePathname();
  const params = useSearchParams();
  const categoryValue = params.get("category")?.toLowerCase();
  const category = eventCategories.find((value) => value.toLowerCase() === categoryValue) ?? "All";
  const search = params.get("q") ?? "";
  const input = useRef<HTMLInputElement>(null);
  const events = findEvents(category, search);

  function updateFilters(nextCategory: string, nextSearch: string) {
    const updated = new URLSearchParams();
    if (nextCategory !== "All") updated.set("category", nextCategory);
    if (nextSearch) updated.set("q", nextSearch);
    const query = updated.toString();
    window.history.replaceState(null, "", query ? `${pathname}?${query}` : pathname);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    input.current?.blur();
  }

  return (
    <div className="catalog-page">
      <header className="catalog-intro">
        <div>
          <p className="catalog-kicker">RECURSION ’27 × LUNOVA</p>
          <h1>Event catalogue<span>.</span></h1>
          <p className="catalog-lede">Explore the competitions, check who can enter and find your event.</p>
        </div>
        <div className="catalog-phases" aria-hidden="true"><i /><i /><i /></div>
      </header>
      <div className="catalog-controls">
        <div className="catalog-filters" role="group" aria-label="Event categories">
          {(["All", ...eventCategories] as const).map((item) => (
            <button key={item} type="button" aria-pressed={category === item} onClick={() => updateFilters(item, search)}>
              {item === "All" ? "All events" : item}
            </button>
          ))}
        </div>
        <form className="catalog-search" role="search" noValidate onSubmit={handleSubmit}>
          <label htmlFor="catalog-query" className="catalog-visually-hidden">Search events</label>
          <i className="catalog-search-icon" aria-hidden="true" />
          <input id="catalog-query" ref={input} type="search" placeholder="Search events" value={search}
            onChange={(e) => updateFilters(category, e.target.value)} />
          {search && <button type="button" onClick={() => { updateFilters(category, ""); input.current?.focus(); }} aria-label="Clear event search">×</button>}
        </form>
      </div>
      <p className="catalog-count" role="status">{events.length} {events.length === 1 ? "event" : "events"}{category !== "All" && ` · ${category}`}</p>
      {events.length > 0
        ? <div className="catalog-grid">{events.map((event) => <EventCard key={event.id} event={event} />)}</div>
        : <section className="catalog-empty">
            <h2>No matching events</h2>
            <p>Try a different name, discipline or category.</p>
            <button type="button" onClick={() => { updateFilters("All", ""); input.current?.focus(); }}>Clear filters</button>
          </section>}
    </div>
  );
}
