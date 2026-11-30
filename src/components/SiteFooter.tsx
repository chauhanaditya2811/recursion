import Link from 'next/link';
import { navigation } from './navigation';
import { Wordmark } from './Wordmark';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <div>
          <Wordmark />
          <p>Department of Computer Science<br />Pondicherry University, Puducherry</p>
        </div>
        <nav aria-label="Footer navigation">
          {navigation.slice(1).map(({ href, label }) => <Link key={href} href={href}>{label}</Link>)}
        </nav>
        <p className="footer-note">Festival preview<br />Proposed for February 2027</p>
      </div>
    </footer>
  );
}
