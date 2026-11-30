import Link from 'next/link';
import { Orbit } from 'lucide-react';

export function Wordmark() {
  return (
    <Link className="wordmark" href="/" aria-label="Recursion ’27 home">
      <Orbit aria-hidden="true" />
      <span>RECURSION<span className="wordmark-year">’27</span></span>
    </Link>
  );
}
