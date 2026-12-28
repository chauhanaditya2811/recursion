'use client';

import { useState } from 'react';

export function PrintPassButton() {
  const [copied, setCopied] = useState(false);
  return <>
    <button className="pass-print" type="button" onClick={() => window.print()}>
      Print / save as PDF <span aria-hidden="true">↗</span>
    </button>
    <button className="pass-back" type="button" onClick={async () => {
      try { await navigator.clipboard.writeText(window.location.href); setCopied(true); }
      catch { setCopied(false); }
    }}>{copied ? 'Private link copied' : 'Copy private link'}</button>
  </>;
}
