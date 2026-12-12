/**
 * Renders the dotted crimson "WELCOME" namaste prayer-hands seal (Scene 4)
 * and the falling white-and-gold 5-petal frangipani blossoms (Scene 3).
 */

export function renderIllustrations() {
  const seal = document.getElementById('namaste-seal');
  if (seal) {
    seal.innerHTML = namasteSealSVG();
  }

  const petals = document.getElementById('frangipani-fall');
  if (petals) {
    petals.innerHTML = frangipaniBlossomsHTML();
  }
}

function frangipaniBlossomSVG() {
  return `
  <svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <g transform="translate(20 20)">
      <ellipse cx="0" cy="-9" rx="5.2" ry="8.5" fill="#fbf7eb" />
      <ellipse cx="0" cy="-9" rx="5.2" ry="8.5" transform="rotate(72)" fill="#f4ecd8" />
      <ellipse cx="0" cy="-9" rx="5.2" ry="8.5" transform="rotate(144)" fill="#fbf7eb" />
      <ellipse cx="0" cy="-9" rx="5.2" ry="8.5" transform="rotate(216)" fill="#f1e6cc" />
      <ellipse cx="0" cy="-9" rx="5.2" ry="8.5" transform="rotate(288)" fill="#fbf7eb" />
      <circle cx="0" cy="0" r="3.6" fill="#e5b343" />
    </g>
  </svg>`;
}

function frangipaniBlossomsHTML() {
  const specs = [
    { cls: 'f1', size: 32 },
    { cls: 'f2', size: 24 },
    { cls: 'f3', size: 28 },
    { cls: 'f4', size: 22 },
    { cls: 'f5', size: 30 },
    { cls: 'f6', size: 25 }
  ];
  return specs
    .map(
      (s) =>
        `<span class="frangipani-flower ${s.cls}" style="width:${s.size}px;height:${s.size}px">${frangipaniBlossomSVG()}</span>`
    )
    .join('');
}

function namasteSealSVG() {
  return `
  <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <circle cx="60" cy="60" r="52" fill="none" stroke="#9b3636" stroke-width="2.5" stroke-dasharray="2.5 5" />
    <circle cx="60" cy="60" r="34" fill="none" stroke="#9b3636" stroke-width="1.8" stroke-dasharray="2 4" />
    <text x="60" y="23" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" font-weight="700" letter-spacing="3" fill="#9b3636">
      WELCOME
    </text>
    <path
      d="M60 36 C56 48 50 62 47 75 C52 79 58 80 60 80 C62 80 68 79 73 75 C70 62 64 48 60 36 Z"
      fill="none"
      stroke="#9b3636"
      stroke-width="2.2"
      stroke-dasharray="2.2 3.2"
      stroke-linejoin="round"
    />
    <line x1="60" y1="36" x2="60" y2="80" stroke="#9b3636" stroke-width="1.6" stroke-dasharray="2 3" />
    <path d="M46 84 L74 84" stroke="#9b3636" stroke-width="2" stroke-dasharray="2 3" stroke-linecap="round" />
  </svg>`;
}
