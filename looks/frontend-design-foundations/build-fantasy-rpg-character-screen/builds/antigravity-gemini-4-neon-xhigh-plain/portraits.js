/**
 * FINAL FANTASY: AETHERIA — Iconic Fine-Art JRPG Character Showcase Illustrations & Icons
 * Classic Final Fantasy Job-Class Silhouettes with Chiaroscuro Lighting, Filigree Armor,
 * Celestial Astrolabe Halos, and Dramatic Iconic Headgear (Dragoon Wyvern Helm,
 * White Mage Cathedral Hood, Shadow Spellblade Scarf & Visor, Red Mage Plumed Chapeau).
 */
(function () {
  const GLOVE_SVG = `
    <svg class="ff-glove-svg" viewBox="0 0 32 22" fill="none" aria-hidden="true">
      <path d="M3 7.5C3 6.2 4.1 5.2 5.4 5.2H11.5L13.5 3.1C14.3 2.3 15.6 2.5 16.2 3.4L17 4.8H26.4C28.1 4.8 29.4 6 29.4 7.5C29.4 9 28.1 10.2 26.4 10.2H19.6L20.3 11.4C21.1 12.6 20.5 14.1 19.2 14.5L18.4 14.7C18.9 15.9 18.1 17.2 16.8 17.5L15.9 17.7C16.1 18.9 15.1 20 13.8 20H8.6C6.4 20 4.8 18.7 4.2 16.8L3.2 13.4C3.1 12.9 3 12.4 3 11.8V7.5Z"
            fill="url(#gloveGrad)" stroke="#061029" stroke-width="2" stroke-linejoin="round"/>
      <path d="M18.5 7.5H26.2" stroke="#9ec5ff" stroke-width="1" stroke-linecap="round" opacity="0.72"/>
      <path d="M5.2 6.8H8.2V17.4H5.8" stroke="#6d92cf" stroke-width="1.2" opacity="0.65"/>
      <defs>
        <linearGradient id="gloveGrad" x1="3" y1="3" x2="28" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="68%" stop-color="#e5f0ff"/>
          <stop offset="100%" stop-color="#b6d0f8"/>
        </linearGradient>
      </defs>
    </svg>`;

  const ELEMENT_ICONS = {
    fire: `<svg viewBox="0 0 20 20" fill="none"><path d="M10.4 2C11.2 5.2 14.5 6.8 14.5 10.8C14.5 14.2 12.2 17 9.6 17.6C11.4 15.8 11.2 13.6 9.8 12.4C9.5 14 8.2 15.3 6.8 15.8C5.4 14.4 5 12.4 5.5 10.2C6 8 8.3 6.1 10.4 2Z" fill="#fb7185" stroke="#ffe4e6" stroke-width="0.9"/></svg>`,
    ice: `<svg viewBox="0 0 20 20" fill="none"><path d="M10 2V18M3.1 6L16.9 14M16.9 6L3.1 14M10 5L12 3.2M10 5L8 3.2M10 15L12 16.8M10 15L8 16.8" stroke="#7dd3fc" stroke-width="1.5" stroke-linecap="round"/><polygon points="10,7.2 12.4,10 10,12.8 7.6,10" fill="#e0f2fe"/></svg>`,
    lightning: `<svg viewBox="0 0 20 20" fill="none"><path d="M11.8 2L4.8 10.8H9.8L8.2 18L15.4 9.1H10.4L11.8 2Z" fill="#fde047" stroke="#fef9c3" stroke-width="0.8" stroke-linejoin="round"/></svg>`,
    wind: `<svg viewBox="0 0 20 20" fill="none"><path d="M3 8.5H12.5C14.2 8.5 15.4 7.3 15.4 5.9C15.4 4.5 14.2 3.5 12.7 3.7M2.5 11.8H14.8C16.3 11.8 17.4 12.9 17.4 14.3C17.4 15.7 16.2 16.7 14.6 16.4M5 14.8H10.5" stroke="#6ee7b7" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    earth: `<svg viewBox="0 0 20 20" fill="none"><polygon points="10,3 17,9 14.2,16.8 5.8,16.8 3,9" fill="#b8844c" stroke="#f5d7b0" stroke-width="1.1"/><path d="M10 3L12.5 10.5L14.2 16.8M3 9L12.5 10.5L17 9" stroke="#5c3d1e" stroke-width="0.9"/></svg>`,
    water: `<svg viewBox="0 0 20 20" fill="none"><path d="M10 2.5C10 2.5 15.5 8.8 15.5 12.4C15.5 15.4 13 17.6 10 17.6C7 17.6 4.5 15.4 4.5 12.4C4.5 8.8 10 2.5 10 2.5Z" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1"/><path d="M7.6 12.6C7.6 14 8.6 15.1 10 15.3" stroke="#ffffff" stroke-width="1.1" stroke-linecap="round" opacity="0.75"/></svg>`,
    holy: `<svg viewBox="0 0 20 20" fill="none"><path d="M10 1.8L11.8 8.2L18.2 10L11.8 11.8L10 18.2L8.2 11.8L1.8 10L8.2 8.2L10 1.8Z" fill="#fef08a" stroke="#ffffff" stroke-width="0.9"/><circle cx="10" cy="10" r="2.2" fill="#ffffff"/></svg>`,
    dark: `<svg viewBox="0 0 20 20" fill="none"><path d="M13.8 3.6C11.2 4.1 9.2 6.6 9.2 9.8C9.2 13 11.4 15.5 14.3 16.1C13.1 16.9 11.6 17.4 10 17.4C5.9 17.4 2.8 14.1 2.8 10C2.8 5.9 6.1 2.6 10.2 2.6C11.5 2.6 12.8 3 13.8 3.6Z" fill="#c084fc" stroke="#f3e8ff" stroke-width="1"/><circle cx="14.6" cy="7.4" r="1.4" fill="#e9d5ff"/></svg>`
  };

  const SLOT_ICONS = {
    weapon: `<svg viewBox="0 0 20 20" fill="none"><path d="M16.5 3.5L14 9.5L7.5 16L4 12.5L10.5 6L16.5 3.5Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M5.5 10.5L9.5 14.5M3.5 16.5L6.5 13.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
    offhand: `<svg viewBox="0 0 20 20" fill="none"><path d="M10 2.5L16.2 5V10.4C16.2 14.1 13.4 16.6 10 17.8C6.6 16.6 3.8 14.1 3.8 10.4V5L10 2.5Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M10 5.5V14.5M6.8 9.2H13.2" stroke="currentColor" stroke-width="1.1" opacity="0.7"/></svg>`,
    head: `<svg viewBox="0 0 20 20" fill="none"><path d="M4.2 12.2C4.2 7.5 6.8 4.4 10 4.4C13.2 4.4 15.8 7.5 15.8 12.2L17 14.8H3L4.2 12.2Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M10 4.4V2.4M7.2 10.8H12.8" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>`,
    body: `<svg viewBox="0 0 20 20" fill="none"><path d="M6.5 3.4L10 5.2L13.5 3.4L17 6.2L14.8 9.2L13.8 8.6V16.6H6.2V8.6L5.2 9.2L3 6.2L6.5 3.4Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M10 5.2V16.4" stroke="currentColor" stroke-width="1" opacity="0.55"/></svg>`,
    acc1: `<svg viewBox="0 0 20 20" fill="none"><circle cx="10" cy="11.5" r="5" stroke="currentColor" stroke-width="1.4"/><polygon points="10,2.5 12.5,5.5 10,8 7.5,5.5" fill="currentColor" opacity="0.85"/></svg>`,
    acc2: `<svg viewBox="0 0 20 20" fill="none"><circle cx="10" cy="11.5" r="5" stroke="currentColor" stroke-width="1.4"/><polygon points="10,2.5 12.5,5.5 10,8 7.5,5.5" stroke="currentColor" stroke-width="1.2"/></svg>`
  };

  /**
   * Ethereal Rotating Celestial Astrolabe + Filigree Wing Aura (Seamless — zero box edges!)
   */
  function celestialHalo(uid, primary, secondary) {
    return `
      <g>
        <circle cx="200" cy="190" r="190" fill="url(#${uid}_aura)"/>
        <g class="portrait-astrolabe" opacity="0.54">
          <circle cx="200" cy="190" r="160" fill="none" stroke="${primary}" stroke-width="0.9" stroke-dasharray="3 7"/>
          <circle cx="200" cy="190" r="142" fill="none" stroke="${secondary}" stroke-width="1.2" opacity="0.72"/>
          <circle cx="200" cy="190" r="118" fill="none" stroke="${primary}" stroke-width="0.65" opacity="0.52"/>
          <circle cx="200" cy="190" r="150" fill="none" stroke="${primary}" stroke-width="0.5" stroke-dasharray="20 8 4 8" opacity="0.55"/>
          <polygon points="200,26 210,54 200,66 190,54" fill="${secondary}" opacity="0.7"/>
          <polygon points="200,354 209,328 200,316 191,328" fill="${secondary}" opacity="0.45"/>
          <polygon points="38,190 64,180 74,190 64,200" fill="${primary}" opacity="0.48"/>
          <polygon points="362,190 336,180 326,190 336,200" fill="${primary}" opacity="0.48"/>
          <path d="M88,78 L118,108 M282,272 L312,302 M312,78 L282,108 M118,272 L88,302"
                stroke="${secondary}" stroke-width="0.8" opacity="0.48"/>
        </g>
        <!-- Amano Sweeping Calligraphic Wind Ribbons -->
        <path d="M26 286 C68 228 96 156 54 82" fill="none" stroke="${primary}" stroke-width="1.1" opacity="0.34"/>
        <path d="M374 268 C332 212 316 144 354 74" fill="none" stroke="${secondary}" stroke-width="1.1" opacity="0.34"/>
      </g>`;
  }

  /**
   * 1. CAELEN VANCE — Dragoon Knight
   * Iconic FF Winged Azure Dragon Helm (Kain / Estinien homage) with luminous cyan eyes peering
   * from the dark visor slit, sweeping silver hair, articulated dragonscale armor & Gungnir Aether spear.
   */
  function renderCaelen(uid, cropMode) {
    const vb = cropMode ? '92 38 216 216' : '0 0 400 520';
    return `
    <svg class="portrait-svg" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Caelen Vance, Dragoon Knight">
      <defs>
        <radialGradient id="${uid}_aura" cx="50%" cy="38%" r="54%">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.38"/>
          <stop offset="50%" stop-color="#1d4ed8" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="#050b20" stop-opacity="0"/>
        </radialGradient>
        <filter id="${uid}_glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4.5"/>
        </filter>
        <linearGradient id="${uid}_helm" x1="120" y1="60" x2="280" y2="230" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#5c8ae0"/>
          <stop offset="35%" stop-color="#22448c"/>
          <stop offset="72%" stop-color="#102252"/>
          <stop offset="100%" stop-color="#060e26"/>
        </linearGradient>
        <linearGradient id="${uid}_steel" x1="70" y1="180" x2="240" y2="390" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#d8ecff"/>
          <stop offset="34%" stop-color="#6b96d4"/>
          <stop offset="70%" stop-color="#213f82"/>
          <stop offset="100%" stop-color="#0a1638"/>
        </linearGradient>
        <linearGradient id="${uid}_gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fffbeb"/>
          <stop offset="45%" stop-color="#ecd08a"/>
          <stop offset="80%" stop-color="#b68534"/>
          <stop offset="100%" stop-color="#6c4914"/>
        </linearGradient>
        <linearGradient id="${uid}_hair" x1="120" y1="140" x2="290" y2="310" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#f8fcff"/>
          <stop offset="52%" stop-color="#b9d0ee"/>
          <stop offset="100%" stop-color="#4e6896"/>
        </linearGradient>
        <linearGradient id="${uid}_spear" x1="296" y1="14" x2="372" y2="176" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="35%" stop-color="#7dd3fc"/>
          <stop offset="72%" stop-color="#2563eb"/>
          <stop offset="100%" stop-color="#172554"/>
        </linearGradient>
        <linearGradient id="${uid}_fade" x1="0" y1="360" x2="0" y2="520" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#050b20" stop-opacity="0"/>
          <stop offset="80%" stop-color="#050b20" stop-opacity="0.9"/>
          <stop offset="100%" stop-color="#050b20" stop-opacity="1"/>
        </linearGradient>
      </defs>

      ${cropMode ? `<rect width="400" height="520" fill="#07122e"/>` : ''}
      ${celestialHalo(uid, '#7dd3fc', '#ecd08a')}

      <!-- Billowing Azure Highwind Cloak -->
      <path d="M116 244 C56 278 24 366 14 510 L158 510 L146 270 Z" fill="#0c204f"/>
      <path d="M284 244 C344 278 374 366 388 510 L242 510 L254 270 Z" fill="#071538"/>
      <path d="M40 342 C82 362 94 426 72 510" fill="none" stroke="#38bdf8" stroke-width="1.4" opacity="0.4"/>
      <path d="M62 292 C98 314 114 378 96 480" fill="none" stroke="url(#${uid}_gold)" stroke-width="1.1" opacity="0.48"/>

      <!-- Gungnir Aether Spear (Diagonally Framing Behind Right Shoulder) -->
      <g>
        <path d="M376 16 L346 124 L314 96 Z" fill="#38bdf8" opacity="0.42" filter="url(#${uid}_glow)"/>
        <line x1="336" y1="108" x2="150" y2="516" stroke="#7c9dc8" stroke-width="8" stroke-linecap="round"/>
        <line x1="336" y1="108" x2="150" y2="516" stroke="#e0f7ff" stroke-width="2" stroke-linecap="round" opacity="0.82"/>
        <path d="M378 14 L344 128 L322 114 L302 142 L316 90 L378 14 Z" fill="url(#${uid}_spear)" stroke="#e0f7ff" stroke-width="1.2"/>
        <path d="M378 14 L330 104 L344 128 Z" fill="#ffffff" opacity="0.42"/>
        <!-- Winged Spear Crossguard -->
        <path d="M292 98 C322 106 346 120 364 148 C340 138 320 130 304 132 C306 120 302 108 292 98 Z" fill="url(#${uid}_gold)" stroke="#fffbeb" stroke-width="0.8"/>
        <circle cx="326" cy="118" r="5" fill="#7dd3fc" stroke="#ffffff" stroke-width="1"/>
      </g>

      <!-- Streaming Silver Hair Flowing from Under the Dragoon Helm -->
      <path d="M138 176 C96 208 78 264 98 324 C112 284 126 254 148 232 Z" fill="url(#${uid}_hair)"/>
      <path d="M262 176 C302 206 318 260 296 318 C286 280 274 252 252 230 Z" fill="#5e79a8"/>
      <path d="M126 200 C98 236 86 276 96 314" fill="none" stroke="#ffffff" stroke-width="1.2" opacity="0.65"/>

      <!-- Heroic Dragoon Dragonscale Plate & Layered Pauldrons -->
      <path d="M80 294 C102 248 148 234 200 234 C252 234 298 248 320 294 L348 510 H52 L80 294 Z"
            fill="url(#${uid}_helm)" stroke="#7faae3" stroke-width="1.2"/>
      <!-- High Engraved Steel Gorget -->
      <path d="M142 232 C174 258 226 258 258 232 L276 280 C232 308 168 308 124 280 Z"
            fill="#112454" stroke="url(#${uid}_gold)" stroke-width="1.8"/>
      <polygon points="200,260 215,280 200,300 185,280" fill="#38bdf8" stroke="url(#${uid}_gold)" stroke-width="1.5"/>
      <polygon points="200,260 215,280 200,280" fill="#e0f7ff" opacity="0.75"/>

      <!-- Articulated Breastplate Filigree -->
      <path d="M122 294 L200 396 L278 294 L300 370 L200 468 L100 370 Z"
            fill="#0b1a40" stroke="url(#${uid}_gold)" stroke-width="1.5"/>
      <path d="M138 314 L200 386 L262 314 M154 352 L200 416 L246 352" fill="none" stroke="#60a5fa" stroke-width="1.1" opacity="0.56"/>
      <path d="M200 302 V464" stroke="url(#${uid}_gold)" stroke-width="1.4" opacity="0.78"/>

      <!-- Spiked Dragonscale Pauldrons (Left — Rim Lit) -->
      <path d="M44 294 C58 238 114 220 160 246 L142 338 C100 354 58 340 40 310 Z"
            fill="url(#${uid}_steel)" stroke="url(#${uid}_gold)" stroke-width="1.8"/>
      <path d="M44 268 L20 244 L64 250 Z" fill="url(#${uid}_steel)" stroke="url(#${uid}_gold)" stroke-width="1.2"/>
      <path d="M56 276 C88 246 126 242 156 264 M50 302 C84 278 122 276 148 296" fill="none" stroke="url(#${uid}_gold)" stroke-width="1.3"/>
      <path d="M54 260 C82 236 116 230 148 244" fill="none" stroke="#ffffff" stroke-width="1.7" opacity="0.78" stroke-linecap="round"/>

      <!-- Spiked Dragonscale Pauldrons (Right — Shadowed) -->
      <path d="M356 294 C342 238 286 220 240 246 L258 338 C300 354 342 340 360 310 Z"
            fill="#10224e" stroke="url(#${uid}_gold)" stroke-width="1.8"/>
      <path d="M356 268 L380 244 L336 250 Z" fill="#17306b" stroke="url(#${uid}_gold)" stroke-width="1.2"/>
      <path d="M344 276 C312 246 274 242 244 264 M350 302 C316 278 278 276 252 296" fill="none" stroke="url(#${uid}_gold)" stroke-width="1.15" opacity="0.68"/>

      <!-- Diagonal Leather Baldric -->
      <path d="M124 262 L270 478 L242 494 L98 278 Z" fill="#17192b" stroke="url(#${uid}_gold)" stroke-width="1.2"/>
      <rect x="176" y="348" width="28" height="20" rx="2" transform="rotate(56 190 358)" fill="url(#${uid}_gold)" stroke="#fffbeb" stroke-width="0.9"/>

      <!-- ICONIC WINGED WYVERN DRAGOON HELM -->
      <g>
        <!-- Swept Metallic Dragon Wings on Helm -->
        <path d="M144 134 L82 44 L120 82 L88 80 L126 116 L98 118 L142 152 Z"
              fill="url(#${uid}_steel)" stroke="url(#${uid}_gold)" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M256 134 L318 44 L280 82 L312 80 L274 116 L302 118 L258 152 Z"
              fill="url(#${uid}_helm)" stroke="url(#${uid}_gold)" stroke-width="1.4" stroke-linejoin="round"/>
        <!-- Main Sculpted Helm Dome -->
        <path d="M142 150 C142 86 168 58 200 54 C232 58 258 86 258 150 L248 214 L200 246 L152 214 Z"
              fill="url(#${uid}_helm)" stroke="url(#${uid}_gold)" stroke-width="1.7"/>
        <!-- Center Dorsal Dragon Crest Fin -->
        <path d="M200 32 L214 84 L200 132 L186 84 Z" fill="url(#${uid}_steel)" stroke="url(#${uid}_gold)" stroke-width="1.3"/>
        <path d="M200 32 L200 132" stroke="#ffffff" stroke-width="1.2" opacity="0.72"/>
        <!-- Dark Shadowed Visor Cavity & Chin Guard -->
        <path d="M158 152 L200 166 L242 152 L236 188 L200 202 L164 188 Z" fill="#040917" stroke="url(#${uid}_gold)" stroke-width="1.3"/>
        <!-- Piercing Luminous Dragoon Eyes Inside Shadowed Visor -->
        <g filter="url(#${uid}_glow)" opacity="0.85">
          <ellipse cx="180" cy="172" rx="10" ry="3.5" fill="#38bdf8"/>
          <ellipse cx="220" cy="172" rx="10" ry="3.5" fill="#38bdf8"/>
        </g>
        <path d="M168 170 Q180 166 192 173 Q180 176 168 170 Z" fill="#e0f7ff"/>
        <path d="M232 170 Q220 166 208 173 Q220 176 232 170 Z" fill="#e0f7ff"/>
        <!-- Angled Cheekplates & Lower Dragon-Jaw Chin Guard -->
        <path d="M150 174 L196 202 L196 242 L156 214 Z" fill="url(#${uid}_steel)" stroke="url(#${uid}_gold)" stroke-width="1.3"/>
        <path d="M250 174 L204 202 L204 242 L244 214 Z" fill="#112454" stroke="url(#${uid}_gold)" stroke-width="1.3"/>
        <!-- Gold Brow Filigree & Noseguard -->
        <path d="M148 144 L200 162 L252 144 L244 134 L200 148 L156 134 Z" fill="url(#${uid}_gold)"/>
        <polygon points="200,136 207,154 200,180 193,154" fill="url(#${uid}_gold)" stroke="#fffbeb" stroke-width="0.7"/>
        <polygon points="200,104 208,118 200,132 192,118" fill="#38bdf8" stroke="#ffffff" stroke-width="0.9"/>
      </g>

      <!-- Floating Wind & Lightning Aether Motes -->
      <circle cx="80" cy="146" r="2.4" fill="#7dd3fc" opacity="0.9"/>
      <circle cx="322" cy="178" r="2" fill="#fef08a" opacity="0.85"/>
      <circle cx="104" cy="240" r="1.6" fill="#ffffff" opacity="0.8"/>

      ${cropMode ? '' : `<rect x="0" y="360" width="400" height="160" fill="url(#${uid}_fade)"/>`}
    </svg>`;
  }

  /**
   * 2. SERAPHINA LYRA — Astral Oracle (Classic Final Fantasy White Mage Hooded Silhouette)
   * Draped cathedral ivory hood with iconic crimson diamond border, starlight shadow veil,
   * luminous indigo-gold eyes, pearl tresses & radiant Celestial Astrolabe staff.
   */
  function renderSeraphina(uid, cropMode) {
    const vb = cropMode ? '92 38 216 216' : '0 0 400 520';
    return `
    <svg class="portrait-svg" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Seraphina Lyra, Astral Oracle">
      <defs>
        <radialGradient id="${uid}_aura" cx="50%" cy="38%" r="54%">
          <stop offset="0%" stop-color="#fef08a" stop-opacity="0.34"/>
          <stop offset="52%" stop-color="#38bdf8" stop-opacity="0.18"/>
          <stop offset="100%" stop-color="#050b20" stop-opacity="0"/>
        </radialGradient>
        <filter id="${uid}_glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="5"/>
        </filter>
        <linearGradient id="${uid}_hood" x1="100" y1="54" x2="300" y2="320" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="45%" stop-color="#dde8fb"/>
          <stop offset="82%" stop-color="#8da6d6"/>
          <stop offset="100%" stop-color="#354d84"/>
        </linearGradient>
        <linearGradient id="${uid}_robe" x1="80" y1="220" x2="320" y2="510" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#f8fbff"/>
          <stop offset="44%" stop-color="#cfdcf4"/>
          <stop offset="84%" stop-color="#5d76b0"/>
          <stop offset="100%" stop-color="#192954"/>
        </linearGradient>
        <linearGradient id="${uid}_shadowFace" x1="160" y1="110" x2="240" y2="230" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#182248"/>
          <stop offset="42%" stop-color="#50547c"/>
          <stop offset="76%" stop-color="#d5b8ba"/>
          <stop offset="100%" stop-color="#edd5d0"/>
        </linearGradient>
        <linearGradient id="${uid}_gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fffdf0"/>
          <stop offset="48%" stop-color="#f5d796"/>
          <stop offset="85%" stop-color="#b88430"/>
          <stop offset="100%" stop-color="#764e12"/>
        </linearGradient>
        <linearGradient id="${uid}_fade" x1="0" y1="360" x2="0" y2="520" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#050b20" stop-opacity="0"/>
          <stop offset="80%" stop-color="#050b20" stop-opacity="0.9"/>
          <stop offset="100%" stop-color="#050b20" stop-opacity="1"/>
        </linearGradient>
      </defs>

      ${cropMode ? `<rect width="400" height="520" fill="#081432"/>` : ''}
      ${celestialHalo(uid, '#fef08a', '#7dd3fc')}

      <!-- Radiant Celestial Astrolabe Staff (Left) -->
      <g>
        <circle cx="78" cy="116" r="36" fill="#fef08a" opacity="0.26" filter="url(#${uid}_glow)"/>
        <line x1="82" y1="158" x2="112" y2="512" stroke="url(#${uid}_gold)" stroke-width="6.5" stroke-linecap="round"/>
        <circle cx="78" cy="116" r="39" fill="none" stroke="url(#${uid}_gold)" stroke-width="2.6"/>
        <circle cx="78" cy="116" r="28" fill="none" stroke="#fffbeb" stroke-width="0.9" stroke-dasharray="3 4" opacity="0.75"/>
        <ellipse cx="78" cy="116" rx="38" ry="14" transform="rotate(-30 78 116)" fill="none" stroke="#fef08a" stroke-width="1.4" opacity="0.88"/>
        <ellipse cx="78" cy="116" rx="38" ry="14" transform="rotate(34 78 116)" fill="none" stroke="#7dd3fc" stroke-width="1.3" opacity="0.78"/>
        <polygon points="78,90 89,116 78,142 67,116" fill="#7dd3fc" stroke="#ffffff" stroke-width="1.1"/>
        <circle cx="78" cy="116" r="5.5" fill="#ffffff"/>
      </g>

      <!-- Flowing Cathedral Mantle & Robe -->
      <path d="M84 300 C108 248 150 232 200 232 C250 232 292 248 316 300 L352 510 H48 L84 300 Z"
            fill="url(#${uid}_robe)" stroke="url(#${uid}_gold)" stroke-width="1.6"/>
      <!-- Deep Sapphire Cathedral Under-Vestment -->
      <path d="M150 246 L200 364 L250 246 L264 510 H136 Z" fill="#132960"/>
      <path d="M200 320 V506" stroke="url(#${uid}_gold)" stroke-width="1.4" opacity="0.75"/>
      <!-- Iconic FF White Mage Crimson Geometric Border -->
      <path d="M126 270 L141 290 L156 270 L171 290 L186 270 L200 288 L214 270 L229 290 L244 270 L259 290 L274 270"
            fill="none" stroke="#e11d48" stroke-width="2.7" stroke-linejoin="round"/>
      <path d="M122 258 C158 316 242 316 278 258" fill="none" stroke="url(#${uid}_gold)" stroke-width="2.2"/>
      <!-- Sunburst Starlight Brooch -->
      <circle cx="200" cy="312" r="17" fill="url(#${uid}_gold)" stroke="#fffdf0" stroke-width="1.1"/>
      <polygon points="200,297 209,312 200,327 191,312" fill="#38bdf8" stroke="#ffffff" stroke-width="0.9"/>

      <!-- Classic White Mage Draped Cathedral Hood -->
      <path d="M200 50 C142 54 114 114 106 190 L94 282 C136 260 166 250 200 250 C234 250 264 260 306 282 L294 190 C286 114 258 54 200 50 Z"
            fill="url(#${uid}_hood)" stroke="url(#${uid}_gold)" stroke-width="1.8"/>
      <!-- Crimson & Gold Trim Along Hood Opening -->
      <path d="M200 66 C158 72 138 122 136 184 C138 228 164 252 200 256 C236 252 262 228 264 184 C262 122 242 72 200 66 Z"
            fill="#0d1736" stroke="#e11d48" stroke-width="2.4"/>
      <path d="M200 62 C154 68 132 120 130 184" fill="none" stroke="url(#${uid}_gold)" stroke-width="1.4"/>
      <path d="M200 62 C246 68 268 120 270 184" fill="none" stroke="url(#${uid}_gold)" stroke-width="1.4"/>

      <!-- Pearl-Platinum Hair Framing Inside Hood -->
      <path d="M156 126 C138 178 138 242 158 296 C148 242 154 186 170 140 Z" fill="#f1edfc"/>
      <path d="M244 126 C262 178 262 242 242 296 C252 242 246 186 230 140 Z" fill="#dcd6f2"/>

      <!-- Chiaroscuro Half-Shadowed Serene Oracle Face Inside Hood -->
      <path d="M162 136 C164 102 236 102 238 136 C240 174 230 204 214 220 C206 227 203 229 200 229 C197 229 194 227 186 220 C170 204 160 174 162 136 Z"
            fill="url(#${uid}_shadowFace)"/>
      <!-- Ethereal Luminous Eyes Glowing Softly Beneath Hood Shadow -->
      <g filter="url(#${uid}_glow)" opacity="0.65">
        <ellipse cx="182" cy="166" rx="8" ry="4" fill="#a5b4fc"/>
        <ellipse cx="218" cy="166" rx="8" ry="4" fill="#a5b4fc"/>
      </g>
      <path d="M170 166 Q182 159 194 166 Q182 172 170 166 Z" fill="#f8fafc"/>
      <circle cx="182" cy="166" r="4.3" fill="#6366f1"/>
      <circle cx="180.5" cy="164.5" r="1.4" fill="#ffffff"/>
      <path d="M168 165 Q182 157 195 165" fill="none" stroke="#1e1b4b" stroke-width="2" stroke-linecap="round"/>

      <path d="M206 166 Q218 159 230 166 Q218 172 206 166 Z" fill="#f8fafc"/>
      <circle cx="218" cy="166" r="4.3" fill="#6366f1"/>
      <circle cx="216.5" cy="164.5" r="1.4" fill="#ffffff"/>
      <path d="M205 165 Q218 157 232 165" fill="none" stroke="#1e1b4b" stroke-width="2" stroke-linecap="round"/>

      <!-- Subtle Delicate Lips & Starlight Chin Highlight -->
      <path d="M192 204 Q200 208 208 204" fill="none" stroke="#b97886" stroke-width="1.5" stroke-linecap="round"/>

      <!-- Golden Crescent Circlet & Hanging Star-Veil Jewel Across Forehead -->
      <path d="M150 130 Q200 112 250 130" fill="none" stroke="url(#${uid}_gold)" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M188 106 C193 120 207 120 212 106 C206 114 194 114 188 106 Z" fill="url(#${uid}_gold)" stroke="#fffdf0" stroke-width="0.8"/>
      <polygon points="200,120 206,132 200,144 194,132" fill="#7dd3fc" stroke="#ffffff" stroke-width="0.9"/>

      <!-- Celestial Motes -->
      <circle cx="110" cy="146" r="2.2" fill="#fef08a" opacity="0.92"/>
      <circle cx="298" cy="128" r="2.4" fill="#7dd3fc" opacity="0.88"/>
      <circle cx="284" cy="222" r="1.6" fill="#ffffff" opacity="0.85"/>

      ${cropMode ? '' : `<rect x="0" y="360" width="400" height="160" fill="url(#${uid}_fade)"/>`}
    </svg>`;
  }

  /**
   * 3. KUROGANE REN — Shadow Spellblade / Machinist
   * Dramatic brooding silhouette: high crimson face-scarf pulled up to nose bridge, glowing amber
   * Nocturne Optical Crystal Visor over right eye, spiky obsidian hair + crimson lock, rune Gunblade.
   */
  function renderRen(uid, cropMode) {
    const vb = cropMode ? '92 38 216 216' : '0 0 400 520';
    return `
    <svg class="portrait-svg" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Kurogane Ren, Shadow Spellblade">
      <defs>
        <radialGradient id="${uid}_aura" cx="50%" cy="38%" r="54%">
          <stop offset="0%" stop-color="#f43f5e" stop-opacity="0.34"/>
          <stop offset="52%" stop-color="#9a3412" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="#050b20" stop-opacity="0"/>
        </radialGradient>
        <filter id="${uid}_ember" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4.5"/>
        </filter>
        <linearGradient id="${uid}_skin" x1="154" y1="100" x2="246" y2="210" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#ebd2c4"/>
          <stop offset="65%" stop-color="#c49f8e"/>
          <stop offset="100%" stop-color="#7c5b58"/>
        </linearGradient>
        <linearGradient id="${uid}_hair" x1="110" y1="36" x2="290" y2="230" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#485270"/>
          <stop offset="45%" stop-color="#191d2e"/>
          <stop offset="100%" stop-color="#070912"/>
        </linearGradient>
        <linearGradient id="${uid}_coat" x1="80" y1="230" x2="320" y2="510" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#353c54"/>
          <stop offset="48%" stop-color="#181c2c"/>
          <stop offset="100%" stop-color="#070912"/>
        </linearGradient>
        <linearGradient id="${uid}_scarf" x1="120" y1="175" x2="280" y2="395" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#e11d48"/>
          <stop offset="48%" stop-color="#9f1239"/>
          <stop offset="100%" stop-color="#4c0519"/>
        </linearGradient>
        <linearGradient id="${uid}_blade" x1="250" y1="146" x2="384" y2="444" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#f1f5f9"/>
          <stop offset="45%" stop-color="#64748b"/>
          <stop offset="100%" stop-color="#1e293b"/>
        </linearGradient>
        <linearGradient id="${uid}_fade" x1="0" y1="360" x2="0" y2="520" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#050b20" stop-opacity="0"/>
          <stop offset="80%" stop-color="#050b20" stop-opacity="0.9"/>
          <stop offset="100%" stop-color="#050b20" stop-opacity="1"/>
        </linearGradient>
      </defs>

      ${cropMode ? `<rect width="400" height="520" fill="#0d1122"/>` : ''}
      ${celestialHalo(uid, '#fb7185', '#f59e0b')}

      <!-- Back Spiky Obsidian Hair Silhouette -->
      <path d="M120 120 L92 168 L118 180 L100 230 L152 234 L250 234 L302 220 L282 174 L306 156 L274 108 C246 56 154 52 120 120 Z"
            fill="#101422"/>

      <!-- Charcoal Armored Leather Longcoat & High Collar -->
      <path d="M80 296 C100 250 144 234 200 234 C256 234 300 250 320 296 L346 510 H54 L80 296 Z"
            fill="url(#${uid}_coat)" stroke="#64748b" stroke-width="1.3"/>
      <path d="M124 218 L154 306 L200 322 L246 306 L276 218 L244 256 L200 270 L156 256 Z"
            fill="#1f2538" stroke="#e2bc72" stroke-width="1.5"/>

      <!-- Brass-Buckled Ignis Aether Cartridge Bandolier -->
      <path d="M122 286 L266 474 L240 494 L98 306 Z" fill="#29211d" stroke="#d97706" stroke-width="1.2"/>
      <rect x="142" y="330" width="13" height="24" rx="3" transform="rotate(-38 148 342)" fill="#fb923c" stroke="#fef3c7" stroke-width="0.9"/>
      <rect x="168" y="364" width="13" height="24" rx="3" transform="rotate(-38 174 376)" fill="#fb7185" stroke="#ffe4e6" stroke-width="0.9"/>
      <rect x="194" y="398" width="13" height="24" rx="3" transform="rotate(-38 200 410)" fill="#fb923c" stroke="#fef3c7" stroke-width="0.9"/>

      <!-- Eclipse Revolver Gunblade Crossing Foreground -->
      <g>
        <path d="M364 150 L250 408" stroke="#fb7185" stroke-width="10" opacity="0.3" filter="url(#${uid}_ember)"/>
        <path d="M368 144 L386 164 L260 444 L234 430 Z" fill="url(#${uid}_blade)" stroke="#e2e8f0" stroke-width="1.2"/>
        <path d="M360 172 L266 388" stroke="#fb7185" stroke-width="2.5" stroke-dasharray="16 6" opacity="0.95"/>
        <circle cx="254" cy="426" r="22" fill="#222738" stroke="#ebd08c" stroke-width="2"/>
        <circle cx="254" cy="426" r="10" fill="#f43f5e" opacity="0.86"/>
      </g>

      <!-- Upper Face Above Dramatic High Mask-Scarf -->
      <path d="M156 122 C158 84 244 82 248 122 C250 156 244 188 230 206 L170 206 C158 188 154 156 156 122 Z"
            fill="url(#${uid}_skin)"/>
      <path d="M156 116 C188 106 226 108 248 126 L248 148 C220 134 184 134 156 148 Z" fill="#18182a" opacity="0.38"/>

      <!-- Sharp Left Eye + Glowing Nocturne Optical Crystal Monocle (Right Eye) -->
      <g>
        <!-- Left Fierce Amber Eye -->
        <path d="M167 154 Q181 147 195 154 Q182 161 167 154 Z" fill="#f8fafc"/>
        <ellipse cx="182" cy="154" rx="5.2" ry="4.4" fill="#d97706"/>
        <ellipse cx="182" cy="154.5" rx="3.2" ry="2.7" fill="#fde047"/>
        <circle cx="182" cy="153.8" r="1.8" fill="#18120c"/>
        <circle cx="180" cy="152.2" r="1.2" fill="#ffffff"/>
        <path d="M164 152 Q181 144.5 197 153" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M164 141 L196 145" fill="none" stroke="#181c2b" stroke-width="2.4" stroke-linecap="round"/>

        <!-- Right Eye Behind Glowing Nocturne Optical Visor -->
        <path d="M210 153 Q224 147 237 154 Q224 160 210 153 Z" fill="#f8fafc"/>
        <ellipse cx="224" cy="153.8" rx="4.8" ry="4.2" fill="#f59e0b"/>
        <circle cx="224" cy="153.8" r="1.6" fill="#18120c"/>
        <path d="M208 144 L244 138 L250 158 L234 168 L206 162 Z" fill="rgba(56, 189, 248, 0.32)" stroke="#7dd3fc" stroke-width="1.5"/>
        <line x1="214" y1="154" x2="238" y2="154" stroke="#e0f7ff" stroke-width="1" opacity="0.8"/>
        <circle cx="224" cy="154" r="6" fill="none" stroke="#fde047" stroke-width="1" stroke-dasharray="3 2"/>
      </g>

      <!-- Dramatic High Crimson Scarf Wrapped Over Lower Face (Classic Shadow / Assassin Look) -->
      <path d="M144 182 C176 174 224 174 256 182 L266 254 C224 278 176 278 134 254 Z"
            fill="url(#${uid}_scarf)" stroke="#fb7185" stroke-width="1.2"/>
      <path d="M146 202 C180 216 222 216 254 202 M140 226 C178 242 224 242 260 226"
            fill="none" stroke="#4c0519" stroke-width="1.8" opacity="0.65"/>
      <!-- Flowing Scarf Tails -->
      <path d="M138 244 L100 398 L138 416 L172 266 Z" fill="#be123c" stroke="#fb7185" stroke-width="0.9"/>
      <path d="M240 250 L282 372 L254 388 L216 266 Z" fill="#881337" opacity="0.88"/>

      <!-- Spiky Obsidian Hair Crown + Crimson Streak -->
      <path d="M132 134 L114 96 L150 84 L142 48 L186 68 L212 36 L232 68 L272 56 L262 92 L290 110 L270 144 C252 106 228 90 202 90 C174 90 148 106 132 134 Z"
            fill="url(#${uid}_hair)"/>
      <path d="M164 78 C154 114 160 150 176 174 C170 142 178 112 194 88 Z" fill="url(#${uid}_hair)"/>
      <path d="M198 72 C192 108 198 146 214 170 C210 136 218 106 232 84 Z" fill="#e11d48"/>
      <path d="M230 82 C248 114 254 150 246 178 C262 152 268 118 252 84 Z" fill="url(#${uid}_hair)"/>
      <path d="M142 114 L120 176 L146 208 L154 146 Z" fill="#181c2b"/>
      <path d="M258 114 L280 176 L254 208 L246 146 Z" fill="#181c2b"/>

      <!-- Floating Ember Sparks -->
      <circle cx="92" cy="158" r="2.4" fill="#fb7185" opacity="0.92"/>
      <circle cx="322" cy="126" r="2.1" fill="#fbbf24" opacity="0.88"/>
      <circle cx="294" cy="244" r="2.4" fill="#f43f5e" opacity="0.85"/>

      ${cropMode ? '' : `<rect x="0" y="360" width="400" height="160" fill="url(#${uid}_fade)"/>`}
    </svg>`;
  }

  /**
   * 4. VESPERA ORLANDU — Rune Summoner / Red Mage
   * Classic Final Fantasy Red Mage Tilted Plumed Chapeau casting dramatic shadow across her brow,
   * gleaming emerald eyes, flowing Venetian-crimson curls, velvet duelist lapels & Bahamut Grimoire.
   */
  function renderVespera(uid, cropMode) {
    const vb = cropMode ? '92 38 216 216' : '0 0 400 520';
    return `
    <svg class="portrait-svg" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Vespera Orlandu, Rune Summoner">
      <defs>
        <radialGradient id="${uid}_aura" cx="50%" cy="38%" r="54%">
          <stop offset="0%" stop-color="#c084fc" stop-opacity="0.36"/>
          <stop offset="52%" stop-color="#10b981" stop-opacity="0.18"/>
          <stop offset="100%" stop-color="#050b20" stop-opacity="0"/>
        </radialGradient>
        <filter id="${uid}_prism" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4.5"/>
        </filter>
        <linearGradient id="${uid}_faceShadow" x1="160" y1="125" x2="242" y2="225" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#2e1124"/>
          <stop offset="32%" stop-color="#7c4755"/>
          <stop offset="68%" stop-color="#e5c2ba"/>
          <stop offset="100%" stop-color="#f7dfd8"/>
        </linearGradient>
        <linearGradient id="${uid}_hair" x1="104" y1="90" x2="296" y2="340" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#fb7185"/>
          <stop offset="44%" stop-color="#9f1239"/>
          <stop offset="84%" stop-color="#4c0519"/>
          <stop offset="100%" stop-color="#22040e"/>
        </linearGradient>
        <linearGradient id="${uid}_hat" x1="90" y1="40" x2="310" y2="155" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#be123c"/>
          <stop offset="52%" stop-color="#6b0a26"/>
          <stop offset="100%" stop-color="#280410"/>
        </linearGradient>
        <linearGradient id="${uid}_coat" x1="82" y1="230" x2="318" y2="510" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#9f1239"/>
          <stop offset="46%" stop-color="#4c0519"/>
          <stop offset="100%" stop-color="#170613"/>
        </linearGradient>
        <linearGradient id="${uid}_gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fffbeb"/>
          <stop offset="50%" stop-color="#ebd08c"/>
          <stop offset="100%" stop-color="#966620"/>
        </linearGradient>
        <linearGradient id="${uid}_fade" x1="0" y1="360" x2="0" y2="520" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#050b20" stop-opacity="0"/>
          <stop offset="80%" stop-color="#050b20" stop-opacity="0.9"/>
          <stop offset="100%" stop-color="#050b20" stop-opacity="1"/>
        </linearGradient>
      </defs>

      ${cropMode ? `<rect width="400" height="520" fill="#150d26"/>` : ''}
      ${celestialHalo(uid, '#c084fc', '#34d399')}

      <!-- Flowing Venetian-Crimson Waves -->
      <path d="M116 142 C86 204 94 286 76 402 L324 402 C306 286 314 204 284 142 Z" fill="#570922"/>
      <path d="M100 206 C82 266 96 322 80 384" fill="none" stroke="#fb7185" stroke-width="1.5" opacity="0.58"/>
      <path d="M300 206 C318 266 304 322 320 384" fill="none" stroke="#c084fc" stroke-width="1.4" opacity="0.52"/>

      <!-- Neck & Emerald Velvet Choker -->
      <path d="M178 198 L176 256 C176 276 224 276 224 256 L222 198 Z" fill="#e8c8c0"/>
      <rect x="176" y="222" width="48" height="9" rx="3" fill="#180a1c" stroke="url(#${uid}_gold)" stroke-width="0.9"/>
      <polygon points="200,219 206,226.5 200,234 194,226.5" fill="#34d399" stroke="#ecfdf5" stroke-width="0.7"/>

      <!-- Crimson Velvet & Obsidian Duelist Coat -->
      <path d="M88 294 C108 250 150 234 200 234 C250 234 292 250 312 294 L342 510 H58 L88 294 Z"
            fill="url(#${uid}_coat)" stroke="url(#${uid}_gold)" stroke-width="1.6"/>
      <!-- Silver Lace Cravat -->
      <path d="M170 246 L200 360 L230 246 Z" fill="#f8fafc" opacity="0.94"/>
      <path d="M178 270 L200 332 L222 270" fill="none" stroke="#cbd5e1" stroke-width="1.3"/>
      <!-- Sharp Obsidian Duelist Lapels -->
      <path d="M134 244 L196 354 L164 380 L110 272 Z" fill="#140b1f" stroke="url(#${uid}_gold)" stroke-width="1.4"/>
      <path d="M266 244 L204 354 L236 380 L290 272 Z" fill="#140b1f" stroke="url(#${uid}_gold)" stroke-width="1.4"/>
      <circle cx="200" cy="290" r="11.5" fill="url(#${uid}_gold)"/>
      <circle cx="200" cy="290" r="5.5" fill="#c084fc"/>

      <!-- Levitating Gilded Codex of the Wyrmking + Prism Crystal -->
      <g transform="translate(274, 274) rotate(-10)">
        <circle cx="46" cy="-18" r="28" fill="#34d399" opacity="0.3" filter="url(#${uid}_prism)"/>
        <path d="M0 16 Q26 4 46 18 L42 90 Q22 78 -4 86 Z" fill="#1e1b4b" stroke="url(#${uid}_gold)" stroke-width="1.6"/>
        <path d="M46 18 Q68 4 96 16 L92 86 Q64 78 42 90 Z" fill="#312e81" stroke="url(#${uid}_gold)" stroke-width="1.6"/>
        <path d="M6 24 Q24 14 43 24 L40 80 Q22 70 3 78 Z" fill="#fef3c7" opacity="0.9"/>
        <path d="M48 24 Q66 14 88 24 L84 78 Q64 70 45 80 Z" fill="#fde68a" opacity="0.84"/>
        <polygon points="46,-40 60,-14 46,4 32,-14" fill="#34d399" stroke="#ecfdf5" stroke-width="1.1"/>
        <polygon points="46,-40 60,-14 46,-16" fill="#ffffff" opacity="0.5"/>
        <polygon points="20,-22 28,-10 20,0 12,-10" fill="#c084fc" opacity="0.92"/>
        <polygon points="74,-26 82,-14 74,-4 66,-14" fill="#7dd3fc" opacity="0.92"/>
      </g>

      <!-- Dramatic Hat-Shadowed Aristocratic Face -->
      <path d="M160 132 C162 98 238 98 242 132 C244 168 236 198 220 214 C211 223 205 226 200 226 C195 226 189 223 180 214 C164 198 158 168 160 132 Z"
            fill="url(#${uid}_faceShadow)"/>

      <!-- Glowing Emerald-Gold Eyes Gleaming Under Chapeau Shadow -->
      <g filter="url(#${uid}_prism)" opacity="0.65">
        <ellipse cx="182" cy="164" rx="8" ry="3.8" fill="#34d399"/>
        <ellipse cx="218" cy="164" rx="8" ry="3.8" fill="#34d399"/>
      </g>
      <path d="M169 164 Q182 157 194 164 Q182 171 169 164 Z" fill="#ffffff"/>
      <circle cx="182" cy="164" r="4.3" fill="#059669"/>
      <circle cx="180.5" cy="162.5" r="1.4" fill="#ffffff"/>
      <path d="M166 163 Q182 155 196 163" fill="none" stroke="#2d0a1a" stroke-width="2.2" stroke-linecap="round"/>

      <path d="M206 164 Q218 157 231 164 Q218 171 206 164 Z" fill="#ffffff"/>
      <circle cx="218" cy="164" r="4.3" fill="#059669"/>
      <circle cx="216.5" cy="162.5" r="1.4" fill="#ffffff"/>
      <path d="M204 163 Q218 155 234 163" fill="none" stroke="#2d0a1a" stroke-width="2.2" stroke-linecap="round"/>

      <!-- Velvet Crimson Lips -->
      <path d="M190 202 Q200 206 210 201.5 Q200 209 190 202 Z" fill="#be123c" opacity="0.92"/>

      <!-- Framing Auburn Locks -->
      <path d="M154 134 C132 184 136 244 152 296 C146 244 152 190 168 144 Z" fill="url(#${uid}_hair)"/>
      <path d="M246 134 C268 184 264 244 248 296 C254 244 248 190 232 144 Z" fill="url(#${uid}_hair)"/>

      <!-- ICONIC FINAL FANTASY RED MAGE TILTED PLUMED CHAPEAU -->
      <g>
        <!-- Sweeping White Ostrich Plume Feather -->
        <path d="M236 86 C268 48 310 38 334 52 C310 68 292 88 264 108 C252 114 240 106 236 86 Z"
              fill="#fffbeb" stroke="url(#${uid}_gold)" stroke-width="1.2"/>
        <path d="M248 92 C278 68 304 58 324 54" fill="none" stroke="#e2bc72" stroke-width="1.1"/>
        <!-- Sculpted Hat Crown -->
        <path d="M138 118 C144 68 172 48 206 48 C240 48 264 72 264 114 Z"
              fill="url(#${uid}_hat)" stroke="url(#${uid}_gold)" stroke-width="1.6"/>
        <!-- Dramatic Rakishly Tilted Wide Brim -->
        <path d="M84 148 C132 112 248 100 318 122 C282 148 148 158 84 148 Z"
              fill="url(#${uid}_hat)" stroke="url(#${uid}_gold)" stroke-width="1.8"/>
        <!-- Gold Hatband & Emerald Astrolabe Brooch -->
        <path d="M142 118 Q202 104 262 112" fill="none" stroke="url(#${uid}_gold)" stroke-width="4"/>
        <circle cx="238" cy="108" r="9" fill="url(#${uid}_gold)" stroke="#fffbeb" stroke-width="0.9"/>
        <polygon points="238,101 243,108 238,115 233,108" fill="#34d399"/>
      </g>

      <!-- Arcane Prism Motes -->
      <circle cx="96" cy="166" r="2.4" fill="#c084fc" opacity="0.92"/>
      <circle cx="312" cy="144" r="2.2" fill="#34d399" opacity="0.88"/>
      <circle cx="116" cy="242" r="1.6" fill="#fef08a" opacity="0.82"/>

      ${cropMode ? '' : `<rect x="0" y="360" width="400" height="160" fill="url(#${uid}_fade)"/>`}
    </svg>`;
  }

  function renderPortrait(charId, cropMode = false) {
    const uid = `p_${charId}_${cropMode ? 'sm' : 'lg'}`;
    switch (charId) {
      case 'caelen':
        return renderCaelen(uid, cropMode);
      case 'seraphina':
        return renderSeraphina(uid, cropMode);
      case 'ren':
        return renderRen(uid, cropMode);
      case 'vespera':
        return renderVespera(uid, cropMode);
      default:
        return renderCaelen(uid, cropMode);
    }
  }

  window.FFPortraits = {
    GLOVE_SVG,
    ELEMENT_ICONS,
    SLOT_ICONS,
    renderPortrait
  };
})();
