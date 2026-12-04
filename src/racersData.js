/**
 * Roster of 6 unique Penguin Racers.
 * Every racer is a distinct cartoon penguin with unique plumage, gear,
 * driving stats, and animated HTML + 3D appearance.
 */
export const RACER_ROSTER = [
  {
    id: 'pingu',
    name: 'Pingu',
    tag: 'CLASSIC',
    color: '#1d7afc',
    plumage: '#16366b',
    accent: '#ffd13b',
    personality: 'Classic Scarf • Balanced Champion',
    stats: { speed: 1.01, accel: 1.02, handling: 1.05, weight: 1.0 },
    statBars: { speed: 4, accel: 4, handling: 4 },
  },
  {
    id: 'div',
    name: 'Robo-Pingu',
    tag: 'CYBER',
    color: '#00c49a',
    plumage: '#134f46',
    accent: '#59ffe1',
    personality: 'Cyber Visor • Sturdy Heavyweight',
    stats: { speed: 1.04, accel: 0.94, handling: 0.95, weight: 1.25 },
    statBars: { speed: 4, accel: 3, handling: 3 },
  },
  {
    id: 'p',
    name: 'Prof. Pingu',
    tag: 'SCHOLAR',
    color: '#ff8c1a',
    plumage: '#4a2c11',
    accent: '#ffe29a',
    personality: 'Glasses & Mustache • Smooth Cruiser',
    stats: { speed: 0.99, accel: 1.06, handling: 1.04, weight: 1.0 },
    statBars: { speed: 3, accel: 4, handling: 4 },
  },
  {
    id: 'ul',
    name: 'Punk Pingu',
    tag: 'DRIFTER',
    color: '#9b51e0',
    plumage: '#2b124c',
    accent: '#ff4fd8',
    personality: 'Mohawk & DJ Phones • Drift King',
    stats: { speed: 1.0, accel: 1.0, handling: 1.16, weight: 1.05 },
    statBars: { speed: 4, accel: 4, handling: 5 },
  },
  {
    id: 'button',
    name: 'Queen Pingu',
    tag: 'ROYAL',
    color: '#ff3b5c',
    plumage: '#521127',
    accent: '#ffd13b',
    personality: 'Golden Crown • Fast Acceleration',
    stats: { speed: 0.98, accel: 1.15, handling: 1.06, weight: 0.95 },
    statBars: { speed: 3, accel: 5, handling: 4 },
  },
  {
    id: 'span',
    name: 'Jet Pingu',
    tag: 'TURBO',
    color: '#00c8ff',
    plumage: '#0b2c4a',
    accent: '#ffffff',
    personality: 'Pilot Helmet & Jetpack • Top Speed',
    stats: { speed: 1.09, accel: 1.04, handling: 1.02, weight: 0.8 },
    statBars: { speed: 5, accel: 4, handling: 4 },
  },
];

export function getRacerDef(id) {
  return RACER_ROSTER.find((r) => r.id === id) || RACER_ROSTER[0];
}

/**
 * Builds an animated HTML penguin body for each of the 6 distinct penguins
 * using semantic HTML elements (<div>, <p>, <ul>/<li>, <button>, <span>).
 */
export function createHtmlCharacterBody(racerId, { interactive = false } = {}) {
  const def = getRacerDef(racerId);
  const tagMap = {
    pingu: 'div',
    div: 'div',
    p: 'p',
    ul: 'ul',
    button: 'button',
    span: 'span',
  };

  const tag = tagMap[racerId] || 'div';
  const el = document.createElement(tag);
  if (tag === 'button') el.type = 'button';

  el.className = `hc hc--penguin hc--p-${def.id}`;
  el.style.setProperty('--hc-color', def.color);
  el.style.setProperty('--hc-plumage', def.plumage);
  el.style.setProperty('--hc-accent', def.accent);

  let accessoryHtml = '';
  if (def.id === 'pingu') {
    accessoryHtml = `<span class="pg-scarf"></span>`;
  } else if (def.id === 'div') {
    accessoryHtml = `<span class="pg-antenna"></span><span class="pg-cyber-visor"></span>`;
  } else if (def.id === 'p') {
    accessoryHtml = `<span class="pg-grad-cap"></span><span class="pg-glasses"></span><span class="pg-mustache"></span>`;
  } else if (def.id === 'ul') {
    accessoryHtml = `
      <li class="pg-mohawk"></li>
      <li class="pg-phones pg-phones--l"></li>
      <li class="pg-phones pg-phones--r"></li>
    `;
  } else if (def.id === 'button') {
    accessoryHtml = `<span class="pg-crown"></span><span class="pg-blush pg-blush--l"></span><span class="pg-blush pg-blush--r"></span>`;
  } else if (def.id === 'span') {
    accessoryHtml = `<i class="pg-helmet"></i><i class="pg-goggles"></i>`;
  }

  el.innerHTML = `
    <span class="pg-belly"></span>
    <span class="hc-eye hc-eye--l"><i class="hc-pupil"></i></span>
    <span class="hc-eye hc-eye--r"><i class="hc-pupil"></i></span>
    <span class="pg-beak"></span>
    <span class="pg-flipper pg-flipper--l"></span>
    <span class="pg-flipper pg-flipper--r"></span>
    ${accessoryHtml}
  `;

  if (interactive && tag === 'button') {
    el.addEventListener('click', () => {
      el.classList.remove('hc--pressed');
      void el.offsetWidth;
      el.classList.add('hc--pressed');
    });
  }

  return el;
}
