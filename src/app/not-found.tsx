import Link from 'next/link';
export default function NotFound() { return <section className="wrap lost"><p className="eyebrow">404 / Page unavailable</p><h1>Out of orbit.</h1><p>This page couldn’t be found. Pick an event from the programme to continue.</p><Link className="btn primary" href="/events">Explore events</Link></section>; }
