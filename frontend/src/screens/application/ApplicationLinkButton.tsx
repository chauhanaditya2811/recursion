'use client';

import { useState } from 'react';

export function ApplicationLinkButton() {
  const [copied, setCopied] = useState(false);
  return <button className="application-copy" type="button" onClick={async () => {
    try { await navigator.clipboard.writeText(window.location.href); setCopied(true); }
    catch { setCopied(false); }
  }}>{copied ? 'Private link copied' : 'Copy private status link'}</button>;
}
