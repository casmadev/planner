import { useEffect, useState } from 'react';

export interface DemoRoute {
  hash: string;
}

const ROUTES: Array<{ hash: string; label: string }> = [
  { hash: '#/main', label: 'Roadmap' },
  { hash: '#/units', label: 'Time units' },
  { hash: '#/typed', label: 'Typed rows' },
  { hash: '#/panels', label: 'Panels' },
  { hash: '#/callbacks', label: 'Callbacks' },
  { hash: '#/controlled', label: 'Controlled' },
];

export function useDemoRoute(): DemoRoute {
  const [hash, setHash] = useState(window.location.hash || '#/main');
  useEffect(() => {
    const onChange = () => setHash(window.location.hash || '#/main');
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return { hash };
}

/** Drop into a slot — a tiny tab bar switching between demos via the URL hash. */
export function DemoNav() {
  const { hash } = useDemoRoute();
  return (
    <div className="demo-nav">
      {ROUTES.map((r) => (
        <a
          key={r.hash}
          href={r.hash}
          className={`demo-nav__tab${hash === r.hash ? ' demo-nav__tab--active' : ''}`}
        >
          {r.label}
        </a>
      ))}
    </div>
  );
}
