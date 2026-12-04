// Bespoke Illustrated SVG Character Portraits, Icons & Classic FF Cursor
(function () {
  function getHandCursorSVG(extraClass = '') {
    return `
      <svg class="ff-hand-svg ${extraClass}" viewBox="0 0 36 26" width="28" height="20" aria-hidden="true">
        <g filter="drop-shadow(0 2px 3px rgba(0,0,0,0.85))">
          <!-- Gold Cuff -->
          <rect x="2" y="7" width="6" height="13" rx="1.5" fill="url(#cuffGrad)" stroke="#231c12" stroke-width="1.2"/>
          <!-- Main Gloved Palm & Extended Index Finger -->
          <path d="M8 7.5 L21 7.5 L33.5 7.5 C34.9 7.5 35.5 8.6 35.5 9.7 C35.5 10.9 34.8 12 33.4 12 L23.5 12
                   C24.8 12.2 25.6 13.1 25.5 14.3 C25.4 15.4 24.5 16.1 23.2 16.2
                   C24.3 16.5 24.9 17.3 24.7 18.4 C24.5 19.4 23.6 20 22.3 20.1
                   C23.1 20.5 23.5 21.3 23.2 22.2 C22.9 23.1 21.9 23.6 20.4 23.6
                   L11.5 23.6 C9.4 23.6 8 22.2 8 20.2 Z"
                fill="url(#gloveGrad)" stroke="#182246" stroke-width="1.4" stroke-linejoin="round"/>
          <!-- Knuckle Seam Lines -->
          <path d="M19.5 12 L23.5 12 M19 16.2 L23 16.2 M18.5 20.1 L22 20.1" stroke="#6f80aa" stroke-width="1.1" stroke-linecap="round"/>
          <path d="M11 10.5 L16 10.5" stroke="#b9c6e4" stroke-width="1" stroke-linecap="round"/>
        </g>
      </svg>
    `;
  }

  function getCharacterPortraitSVG(charId, mode = 'full') {
    if (mode === 'mini') {
      return getMiniAvatarSVG(charId);
    }

    switch (charId) {
      case 'caelum':
        return `
          <svg class="hero-portrait-svg" viewBox="0 0 340 420" preserveAspectRatio="xMidYMin slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Caelum Veyr — Azure Dragoon">
            <defs>
              <radialGradient id="caelumBg" cx="50%" cy="38%" r="65%">
                <stop offset="0%" stop-color="#1d4d8c" stop-opacity="0.72"/>
                <stop offset="55%" stop-color="#0d1d47" stop-opacity="0.88"/>
                <stop offset="100%" stop-color="#050919" stop-opacity="0.98"/>
              </radialGradient>
              <linearGradient id="caelumArmor" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#5cc8ff"/>
                <stop offset="35%" stop-color="#1f4d99"/>
                <stop offset="75%" stop-color="#102554"/>
                <stop offset="100%" stop-color="#08122b"/>
              </linearGradient>
              <linearGradient id="caelumSilver" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#f4f8ff"/>
                <stop offset="50%" stop-color="#9cb5dc"/>
                <stop offset="100%" stop-color="#485d87"/>
              </linearGradient>
              <linearGradient id="caelumHair" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#eef6ff"/>
                <stop offset="60%" stop-color="#adc7ea"/>
                <stop offset="100%" stop-color="#6985b3"/>
              </linearGradient>
              <linearGradient id="caelumLance" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#b8f3ff"/>
                <stop offset="50%" stop-color="#38bdf8"/>
                <stop offset="100%" stop-color="#1d4ed8"/>
              </linearGradient>
            </defs>

            <rect width="340" height="420" fill="url(#caelumBg)"/>

            <!-- Sacred Geometry Astral Halo -->
            <g class="portrait-halo-spin" opacity="0.42" stroke="#67e8f9" fill="none">
              <circle cx="170" cy="155" r="118" stroke-width="1" stroke-dasharray="6 4"/>
              <circle cx="170" cy="155" r="96" stroke-width="1.2"/>
              <polygon points="170,42 268,212 72,212" stroke-width="0.9" opacity="0.65"/>
              <polygon points="170,268 268,98 72,98" stroke-width="0.9" opacity="0.65"/>
            </g>

            <!-- Ethereal Dragon Wings Backdrop -->
            <path d="M168 185 C112 135, 58 88, 18 72 C42 118, 52 152, 34 182 C72 174, 96 196, 78 232 C112 214, 138 225, 155 245 Z"
                  fill="#38bdf8" opacity="0.16" stroke="#7dd3fc" stroke-width="1"/>
            <path d="M172 185 C228 135, 282 88, 322 72 C298 118, 288 152, 306 182 C268 174, 244 196, 262 232 C228 214, 202 225, 185 245 Z"
                  fill="#38bdf8" opacity="0.16" stroke="#7dd3fc" stroke-width="1"/>

            <!-- Diagonal Astral Lance Behind Shoulder -->
            <g transform="rotate(-26 170 210)">
              <rect x="166" y="-25" width="7" height="440" rx="3" fill="#1e3a5f" stroke="#bae6fd" stroke-width="1"/>
              <!-- Spearhead -->
              <path d="M169.5 -52 L185 8 L174 22 L169.5 14 L165 22 L154 8 Z" fill="url(#caelumLance)" stroke="#e0f2fe" stroke-width="1.4"/>
              <path d="M154 8 L138 28 L163 20 Z M185 8 L201 28 L176 20 Z" fill="url(#caelumSilver)"/>
            </g>

            <!-- Tattered Azure Dragoon Cape -->
            <path d="M92 225 C64 282, 46 355, 36 420 L304 420 C292 348, 274 282, 248 225 Z"
                  fill="#0f2352" stroke="#2d549e" stroke-width="1.5"/>
            <path d="M108 235 C86 292, 74 358, 68 420 L272 420 C264 356, 250 292, 232 235 Z"
                  fill="#173578" opacity="0.65"/>

            <!-- Dragonscale Torso & High Collar -->
            <path d="M102 250 L170 220 L238 250 L256 420 L84 420 Z" fill="url(#caelumArmor)" stroke="#93c5fd" stroke-width="1.4"/>
            <!-- High Winged Gorget Collar -->
            <path d="M126 226 L108 168 L144 198 L170 214 L196 198 L232 168 L214 226 Z" fill="url(#caelumArmor)" stroke="#cbe3ff" stroke-width="1.5"/>

            <!-- Swept Dragon Pauldrons -->
            <path d="M118 242 C82 222, 46 232, 26 266 C56 268, 78 278, 92 302 L128 274 Z"
                  fill="url(#caelumArmor)" stroke="url(#caelumSilver)" stroke-width="2"/>
            <path d="M52 246 C36 226, 28 205, 22 184 C45 204, 68 218, 96 234 Z"
                  fill="url(#caelumSilver)"/>
            <path d="M222 242 C258 222, 294 232, 314 266 C284 268, 262 278, 248 302 L212 274 Z"
                  fill="url(#caelumArmor)" stroke="url(#caelumSilver)" stroke-width="2"/>
            <path d="M288 246 C304 226, 312 205, 318 184 C295 204, 272 218, 244 234 Z"
                  fill="url(#caelumSilver)"/>

            <!-- Chestplate Filigree & Astral Sapphire Core -->
            <path d="M132 275 L170 252 L208 275 L194 358 L170 385 L146 358 Z"
                  fill="#0b1a3d" stroke="url(#caelumSilver)" stroke-width="1.8"/>
            <polygon points="170,272 184,296 170,320 156,296" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.5"/>
            <polygon points="170,280 177,296 170,312 163,296" fill="#e0f2fe"/>

            <!-- Neck & Face -->
            <path d="M154 184 L154 222 L170 232 L186 222 L186 184 Z" fill="#dfb99f"/>
            <path d="M154 194 Q170 206 186 194 L186 208 Q170 218 154 208 Z" fill="#b48a72" opacity="0.55"/>
            <!-- Sharp Noble Jawline -->
            <path d="M138 124 C138 156, 148 184, 170 194 C192 184, 202 156, 202 124 C202 102, 188 92, 170 92 C152 92, 138 102, 138 124 Z"
                  fill="#f3d4bd" stroke="#8a6552" stroke-width="1.1"/>

            <!-- Luminous Cyan Dragoon Eyes -->
            <path d="M148 143 Q156 139 163 144 Q156 147 148 143 Z" fill="#0c1938"/>
            <circle cx="156" cy="143.5" r="2.6" fill="#38bdf8"/>
            <circle cx="155" cy="142.8" r="1" fill="#ffffff"/>

            <path d="M192 143 Q184 139 177 144 Q184 147 192 143 Z" fill="#0c1938"/>
            <circle cx="184" cy="143.5" r="2.6" fill="#38bdf8"/>
            <circle cx="183" cy="142.8" r="1" fill="#ffffff"/>

            <!-- Brows, Nose & Composed Expression -->
            <path d="M145 136 L164 139 M195 136 L176 139" stroke="#576e94" stroke-width="2" stroke-linecap="round"/>
            <path d="M170 144 L168 161 L172 163" fill="none" stroke="#b98e76" stroke-width="1.3" stroke-linecap="round"/>
            <path d="M162 174 Q170 176 178 174" fill="none" stroke="#9e6f5c" stroke-width="1.5" stroke-linecap="round"/>

            <!-- Wind-Swept Silver-Azure Hair -->
            <path d="M134 134 C122 156, 116 184, 122 212 C130 190, 136 172, 141 154 Z" fill="url(#caelumHair)"/>
            <path d="M206 134 C218 156, 224 184, 218 212 C210 190, 204 172, 199 154 Z" fill="url(#caelumHair)"/>
            <path d="M134 126 C132 96, 152 80, 172 82 C194 80, 210 98, 206 128 C198 112, 188 118, 180 134 C176 116, 168 118, 162 135 C154 118, 144 116, 134 126 Z"
                  fill="url(#caelumHair)" stroke="#5b76a3" stroke-width="1"/>

            <!-- Iconic Dragoon Horned Crest Diadem -->
            <path d="M134 114 L152 104 L170 122 L188 104 L206 114 L196 92 L170 105 L144 92 Z"
                  fill="url(#caelumArmor)" stroke="url(#caelumSilver)" stroke-width="1.6"/>
            <!-- Swept Twin Dragon Horns -->
            <path d="M144 96 C122 72, 104 44, 96 18 C116 42, 136 64, 154 88 Z"
                  fill="url(#caelumSilver)" stroke="#e0f2fe" stroke-width="1.2"/>
            <path d="M196 96 C218 72, 236 44, 244 18 C224 42, 204 64, 186 88 Z"
                  fill="url(#caelumSilver)" stroke="#e0f2fe" stroke-width="1.2"/>
            <polygon points="170,84 177,102 170,115 163,102" fill="#38bdf8" stroke="#ffffff" stroke-width="1"/>

            <!-- Crackling Lightning & Aether Motes -->
            <polyline points="54,118 68,142 58,148 76,178" fill="none" stroke="#7dd3fc" stroke-width="1.8" opacity="0.8"/>
            <polyline points="286,132 272,155 282,160 264,192" fill="none" stroke="#7dd3fc" stroke-width="1.8" opacity="0.8"/>
            <circle cx="76" cy="92" r="2.5" fill="#bae6fd" opacity="0.85"/>
            <circle cx="268" cy="84" r="3" fill="#38bdf8" opacity="0.85"/>
            <circle cx="92" cy="328" r="2" fill="#bae6fd" opacity="0.7"/>
            <circle cx="254" cy="310" r="2.5" fill="#7dd3fc" opacity="0.8"/>
          </svg>
        `;

      case 'seraphina':
        return `
          <svg class="hero-portrait-svg" viewBox="0 0 340 420" preserveAspectRatio="xMidYMin slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Seraphina Vale — White Summoner">
            <defs>
              <radialGradient id="seraBg" cx="50%" cy="35%" r="68%">
                <stop offset="0%" stop-color="#5a3e7a" stop-opacity="0.65"/>
                <stop offset="50%" stop-color="#1d2459" stop-opacity="0.88"/>
                <stop offset="100%" stop-color="#070a1f" stop-opacity="0.98"/>
              </radialGradient>
              <linearGradient id="seraRobe" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#fffdf9"/>
                <stop offset="65%" stop-color="#e9e2d8"/>
                <stop offset="100%" stop-color="#b8a99e"/>
              </linearGradient>
              <linearGradient id="seraGold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#fff3c4"/>
                <stop offset="50%" stop-color="#e3b655"/>
                <stop offset="100%" stop-color="#96691e"/>
              </linearGradient>
              <linearGradient id="seraHair" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#fff9e6"/>
                <stop offset="55%" stop-color="#f3dca6"/>
                <stop offset="100%" stop-color="#c49d62"/>
              </linearGradient>
            </defs>

            <rect width="340" height="420" fill="url(#seraBg)"/>

            <!-- Radiant Celestial Astrolabe Halo -->
            <g class="portrait-halo-spin" opacity="0.48" stroke="#fde68a" fill="none">
              <circle cx="170" cy="148" r="122" stroke-width="1" stroke-dasharray="3 5"/>
              <circle cx="170" cy="148" r="102" stroke-width="1.3"/>
              <circle cx="170" cy="148" r="78" stroke-width="0.9"/>
              <path d="M170 18 L176 42 L170 36 L164 42 Z M170 278 L176 254 L170 260 L164 254 Z M40 148 L64 142 L58 148 L64 154 Z M300 148 L276 142 L282 148 L276 154 Z" fill="#fde68a"/>
            </g>

            <!-- Flowing Long Pearl-Blonde Hair Back Layer -->
            <path d="M108 130 C84 205, 66 300, 58 420 L282 420 C274 300, 256 205, 232 130 Z"
                  fill="url(#seraHair)" opacity="0.9"/>

            <!-- Nirvana Summoner Staff (Right Side) -->
            <g transform="rotate(11 258 230)">
              <rect x="255" y="65" width="6" height="365" rx="3" fill="url(#seraGold)" stroke="#6e4b12" stroke-width="1"/>
              <!-- Winged Lotus Staff Finial -->
              <circle cx="258" cy="56" r="24" fill="none" stroke="url(#seraGold)" stroke-width="3"/>
              <path d="M234 56 C214 42, 206 24, 214 14 C224 28, 234 38, 244 46 Z" fill="#fffbeb" stroke="url(#seraGold)" stroke-width="1.2"/>
              <path d="M282 56 C302 42, 310 24, 302 14 C292 28, 282 38, 272 46 Z" fill="#fffbeb" stroke="url(#seraGold)" stroke-width="1.2"/>
              <polygon points="258,38 267,56 258,74 249,56" fill="#67e8f9" stroke="#ffffff" stroke-width="1.4"/>
            </g>

            <!-- Iconic White Mage Hooded Mantle with Crimson Triangles -->
            <path d="M74 248 C96 218, 134 210, 170 210 C206 210, 244 218, 266 248 L294 420 L46 420 Z"
                  fill="url(#seraRobe)" stroke="#c7b8a8" stroke-width="1.5"/>

            <!-- Inner Astral Sapphire Gown & Obi Sash -->
            <path d="M132 238 L170 256 L208 238 L226 420 L114 420 Z" fill="#1e3a8a" stroke="url(#seraGold)" stroke-width="1.5"/>
            <path d="M126 322 L214 322 L218 352 L122 352 Z" fill="#be123c" stroke="url(#seraGold)" stroke-width="1.5"/>

            <!-- Classic FF White Mage Red Triangle Mantle Trim -->
            <path d="M78 282 L96 308 L114 282 L132 308 L142 292" fill="none" stroke="#dc2626" stroke-width="5" stroke-linejoin="round"/>
            <path d="M262 282 L244 308 L226 282 L208 308 L198 292" fill="none" stroke="#dc2626" stroke-width="5" stroke-linejoin="round"/>
            <polygon points="84,264 98,292 112,264" fill="#dc2626"/>
            <polygon points="112,264 126,292 140,264" fill="#dc2626"/>
            <polygon points="200,264 214,292 228,264" fill="#dc2626"/>
            <polygon points="228,264 242,292 256,264" fill="#dc2626"/>

            <!-- Prayer Amulet -->
            <path d="M146 226 Q170 264 194 226" fill="none" stroke="url(#seraGold)" stroke-width="2"/>
            <polygon points="170,248 179,264 170,280 161,264" fill="#34d399" stroke="#fffbeb" stroke-width="1.4"/>

            <!-- Graceful Neck & Face -->
            <path d="M157 186 L157 224 L170 232 L183 224 L183 186 Z" fill="#f7ddd0"/>
            <path d="M140 128 C140 158, 150 184, 170 192 C190 184, 200 158, 200 128 C200 104, 187 94, 170 94 C153 94, 140 104, 140 128 Z"
                  fill="#fde6da" stroke="#b38874" stroke-width="1"/>

            <!-- Luminous Emerald-Teal Summoner Eyes (Heterochromia nod to Yuna!) -->
            <path d="M148 144 Q156 138 164 144 Q156 148 148 144 Z" fill="#2c1d24"/>
            <circle cx="156" cy="144" r="3" fill="#34d399"/>
            <circle cx="155" cy="143" r="1.1" fill="#ffffff"/>

            <path d="M192 144 Q184 138 176 144 Q184 148 192 144 Z" fill="#2c1d24"/>
            <circle cx="184" cy="144" r="3" fill="#38bdf8"/>
            <circle cx="183" cy="143" r="1.1" fill="#ffffff"/>

            <path d="M147 135 Q156 132 163 136 M193 135 Q184 132 177 136" fill="none" stroke="#9e7b47" stroke-width="1.5" stroke-linecap="round"/>
            <path d="M170 146 L169 160 L171 161" fill="none" stroke="#cca08d" stroke-width="1.2" stroke-linecap="round"/>
            <path d="M163 172 Q170 176 177 172" fill="none" stroke="#d97777" stroke-width="1.8" stroke-linecap="round"/>

            <!-- Soft Framing Hair Locks with Bead Braids -->
            <path d="M136 118 C124 148, 124 198, 134 256 C138 214, 141 174, 144 144 Z" fill="url(#seraHair)" stroke="#b89054" stroke-width="0.9"/>
            <path d="M204 118 C216 148, 216 198, 206 256 C202 214, 199 174, 196 144 Z" fill="url(#seraHair)" stroke="#b89054" stroke-width="0.9"/>
            <circle cx="132" cy="222" r="4" fill="#38bdf8" stroke="url(#seraGold)" stroke-width="1.2"/>
            <circle cx="208" cy="222" r="4" fill="#f472b6" stroke="url(#seraGold)" stroke-width="1.2"/>

            <!-- Crown Bangs -->
            <path d="M136 126 C136 96, 152 84, 170 84 C188 84, 204 96, 204 126 C194 108, 182 114, 174 128 C170 112, 164 114, 158 128 C150 114, 142 112, 136 126 Z"
                  fill="url(#seraHair)" stroke="#b89054" stroke-width="0.9"/>

            <!-- Classic Summoner Crystalline Horn & Golden Tiara -->
            <path d="M142 104 Q170 116 198 104" fill="none" stroke="url(#seraGold)" stroke-width="3"/>
            <path d="M163 102 L170 36 L177 102 Z" fill="#e0f2fe" stroke="url(#seraGold)" stroke-width="1.5"/>
            <polygon points="170,96 175,106 170,114 165,106" fill="#f472b6" stroke="#ffffff" stroke-width="1"/>

            <!-- Floating Pyreflies / Astral Petals -->
            <circle cx="72" cy="112" r="3.5" fill="#fde68a" opacity="0.85"/>
            <circle cx="88" cy="186" r="2.5" fill="#6ee7b7" opacity="0.8"/>
            <circle cx="272" cy="168" r="3" fill="#fde68a" opacity="0.9"/>
            <circle cx="64" cy="312" r="3" fill="#a7f3d0" opacity="0.75"/>
          </svg>
        `;

      case 'vane':
        return `
          <svg class="hero-portrait-svg" viewBox="0 0 340 420" preserveAspectRatio="xMidYMin slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Vane Lockhart — Gunblade Mercenary">
            <defs>
              <radialGradient id="vaneBg" cx="50%" cy="38%" r="65%">
                <stop offset="0%" stop-color="#7c2d12" stop-opacity="0.65"/>
                <stop offset="55%" stop-color="#1e1b2e" stop-opacity="0.9"/>
                <stop offset="100%" stop-color="#09080f" stop-opacity="0.98"/>
              </radialGradient>
              <linearGradient id="vaneCoat" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#2e3244"/>
                <stop offset="55%" stop-color="#171924"/>
                <stop offset="100%" stop-color="#0b0c12"/>
              </linearGradient>
              <linearGradient id="vaneFur" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#f5f3ef"/>
                <stop offset="65%" stop-color="#cfc8bc"/>
                <stop offset="100%" stop-color="#8c8376"/>
              </linearGradient>
              <linearGradient id="vaneSteel" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#f8fafc"/>
                <stop offset="45%" stop-color="#94a3b8"/>
                <stop offset="100%" stop-color="#334155"/>
              </linearGradient>
            </defs>

            <rect width="340" height="420" fill="url(#vaneBg)"/>

            <!-- Clockwork Crosshair Sigil -->
            <g class="portrait-halo-spin" opacity="0.35" stroke="#fb923c" fill="none">
              <circle cx="170" cy="156" r="114" stroke-width="1.4" stroke-dasharray="12 6"/>
              <circle cx="170" cy="156" r="88" stroke-width="1"/>
              <line x1="170" y1="26" x2="170" y2="62" stroke-width="1.5"/>
              <line x1="170" y1="250" x2="170" y2="286" stroke-width="1.5"/>
              <line x1="40" y1="156" x2="76" y2="156" stroke-width="1.5"/>
              <line x1="264" y1="156" x2="300" y2="156" stroke-width="1.5"/>
            </g>

            <!-- Hyperion Gunblade Resting Over Shoulder -->
            <g transform="rotate(-34 195 190)">
              <!-- Broadsword Blade -->
              <path d="M188 -65 L214 -25 L210 175 L188 175 Z" fill="url(#vaneSteel)" stroke="#e2e8f0" stroke-width="1.4"/>
              <line x1="198" y1="-15" x2="198" y2="155" stroke="#fb923c" stroke-width="1.6" opacity="0.85"/>
              <!-- Revolver Cylinder & Frame -->
              <rect x="180" y="168" width="38" height="42" rx="4" fill="#334155" stroke="#cbd5e1" stroke-width="1.5"/>
              <circle cx="199" cy="189" r="11" fill="#0f172a" stroke="#fb923c" stroke-width="1.3"/>
              <circle cx="199" cy="182" r="2.2" fill="#fb923c"/>
              <circle cx="205" cy="192" r="2.2" fill="#fb923c"/>
              <circle cx="193" cy="192" r="2.2" fill="#fb923c"/>
              <!-- Angled Revolver Grip -->
              <path d="M184 210 L204 210 L192 256 L172 250 Z" fill="#451a03" stroke="#d97706" stroke-width="1.3"/>
            </g>

            <!-- Mercenary Obsidian Longcoat -->
            <path d="M68 246 L170 222 L272 246 L302 420 L38 420 Z" fill="url(#vaneCoat)" stroke="#475569" stroke-width="1.5"/>

            <!-- Crimson Inner Vest & Crossed Leather Baldrics -->
            <path d="M134 232 L170 288 L206 232 L198 420 L142 420 Z" fill="#7f1d1d"/>
            <path d="M112 245 L226 392 M228 245 L114 392" stroke="#78350f" stroke-width="11"/>
            <path d="M112 245 L226 392 M228 245 L114 392" stroke="#d97706" stroke-width="1.5" stroke-dasharray="18 8"/>
            <!-- Silver Griever/Lion Buckle -->
            <polygon points="170,298 188,316 170,334 152,316" fill="url(#vaneSteel)" stroke="#fbbf24" stroke-width="1.6"/>
            <circle cx="170" cy="316" r="5" fill="#ef4444"/>

            <!-- Asymmetric Silver Lion Pauldron (Left Shoulder) -->
            <path d="M62 248 C84 222, 114 224, 132 242 L114 282 C88 274, 68 268, 52 272 Z"
                  fill="url(#vaneSteel)" stroke="#f8fafc" stroke-width="1.6"/>

            <!-- Iconic White Fur Trim Collar -->
            <path d="M92 224 C86 196, 108 178, 136 192 C146 206, 158 218, 170 222 C182 218, 194 206, 204 192 C232 178, 254 196, 248 224 C230 242, 202 252, 170 254 C138 252, 110 242, 92 224 Z"
                  fill="url(#vaneFur)" stroke="#9ca3af" stroke-width="1.2"/>

            <!-- Neck & Chiseled Face -->
            <path d="M153 184 L153 224 L170 236 L187 224 L187 184 Z" fill="#dfa98b"/>
            <!-- Pendant Chain -->
            <path d="M153 206 Q170 228 187 206" fill="none" stroke="#e2e8f0" stroke-width="1.6"/>
            <path d="M138 124 C138 156, 148 185, 170 195 C192 185, 202 156, 202 124 C202 100, 188 90, 170 90 C152 90, 138 100, 138 124 Z"
                  fill="#eec1a6" stroke="#8f634c" stroke-width="1.1"/>

            <!-- Diagonal Bridge Scar (Classic Gunblader Nod!) -->
            <path d="M158 128 L181 158" stroke="#b45c4b" stroke-width="1.7" stroke-linecap="round"/>

            <!-- Piercing Steel-Ice Eyes -->
            <path d="M147 143 Q155 139 163 144 Q155 147 147 143 Z" fill="#1e1b24"/>
            <circle cx="155" cy="143.5" r="2.6" fill="#60a5fa"/>
            <circle cx="154" cy="142.8" r="0.9" fill="#ffffff"/>

            <path d="M193 143 Q185 139 177 144 Q185 147 193 143 Z" fill="#1e1b24"/>
            <circle cx="185" cy="143.5" r="2.6" fill="#60a5fa"/>
            <circle cx="184" cy="142.8" r="0.9" fill="#ffffff"/>

            <path d="M145 135 L164 139 M195 135 L176 139" stroke="#3b2820" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M170 144 L168 161 L172 162" fill="none" stroke="#b07d64" stroke-width="1.3" stroke-linecap="round"/>
            <path d="M161 174 L179 173" fill="none" stroke="#8f5b47" stroke-width="1.6" stroke-linecap="round"/>

            <!-- Tousled Espresso-Ash Layered Hair -->
            <path d="M132 132 C122 154, 124 176, 132 194 C135 174, 138 158, 141 144 Z" fill="#2b211e"/>
            <path d="M208 132 C218 154, 216 176, 208 194 C205 174, 202 158, 199 144 Z" fill="#2b211e"/>
            <path d="M130 134 C126 96, 146 76, 172 76 C198 76, 214 96, 210 134 C202 112, 192 120, 184 142 C178 114, 168 122, 162 146 C154 118, 142 114, 130 134 Z"
                  fill="#362925" stroke="#17110f" stroke-width="1.2"/>

            <!-- Drifting Gunpowder Embers -->
            <circle cx="74" cy="118" r="2.5" fill="#fb923c" opacity="0.9"/>
            <circle cx="92" cy="166" r="1.8" fill="#fde047" opacity="0.85"/>
            <circle cx="268" cy="134" r="3" fill="#f97316" opacity="0.9"/>
            <circle cx="256" cy="296" r="2.2" fill="#fb923c" opacity="0.8"/>
            <circle cx="82" cy="332" r="2" fill="#fdba74" opacity="0.75"/>
          </svg>
        `;

      case 'nyx':
      default:
        return `
          <svg class="hero-portrait-svg" viewBox="0 0 340 420" preserveAspectRatio="xMidYMin slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Nyx Corvus — Red Arcanist">
            <defs>
              <radialGradient id="nyxBg" cx="50%" cy="36%" r="68%">
                <stop offset="0%" stop-color="#6b21a8" stop-opacity="0.68"/>
                <stop offset="52%" stop-color="#28113f" stop-opacity="0.9"/>
                <stop offset="100%" stop-color="#090514" stop-opacity="0.98"/>
              </radialGradient>
              <linearGradient id="nyxCrimson" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#e11d48"/>
                <stop offset="55%" stop-color="#881337"/>
                <stop offset="100%" stop-color="#3f081b"/>
              </linearGradient>
              <linearGradient id="nyxGold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#fef08a"/>
                <stop offset="50%" stop-color="#eab308"/>
                <stop offset="100%" stop-color="#854d0e"/>
              </linearGradient>
            </defs>

            <rect width="340" height="420" fill="url(#nyxBg)"/>

            <!-- Chrono-Arcane Eclipse Halo -->
            <g class="portrait-halo-spin" opacity="0.45" stroke="#e879f9" fill="none">
              <circle cx="170" cy="154" r="116" stroke-width="1.1"/>
              <circle cx="170" cy="154" r="98" stroke-width="0.9" stroke-dasharray="4 6"/>
              <path d="M170 38 A116 116 0 0 1 286 154" stroke="#fde047" stroke-width="2"/>
              <path d="M170 270 A116 116 0 0 1 54 154" stroke="#fde047" stroke-width="2"/>
            </g>

            <!-- Enchanted Scarlet Rapier (Left Side) -->
            <g transform="rotate(14 78 260)">
              <line x1="78" y1="88" x2="78" y2="335" stroke="#f8fafc" stroke-width="3"/>
              <line x1="78" y1="88" x2="78" y2="285" stroke="#e879f9" stroke-width="1.2"/>
              <!-- Swept Basket Hilt -->
              <path d="M58 296 C62 276, 94 276, 98 296 C90 304, 66 304, 58 296 Z" fill="none" stroke="url(#nyxGold)" stroke-width="2.5"/>
              <line x1="52" y1="296" x2="104" y2="296" stroke="url(#nyxGold)" stroke-width="2.5"/>
              <rect x="75" y="296" width="6" height="32" fill="#4c0519" stroke="url(#nyxGold)" stroke-width="1"/>
            </g>

            <!-- Levitating Chrono-Astrolabe Sphere (Right Side) -->
            <g transform="translate(268, 224)">
              <ellipse cx="0" cy="0" rx="32" ry="12" transform="rotate(-28)" fill="none" stroke="url(#nyxGold)" stroke-width="1.8"/>
              <ellipse cx="0" cy="0" rx="32" ry="12" transform="rotate(34)" fill="none" stroke="#e879f9" stroke-width="1.5"/>
              <circle cx="0" cy="0" r="9" fill="#c026d3" stroke="#fef08a" stroke-width="1.4"/>
              <circle cx="-2" cy="-2" r="3" fill="#ffffff"/>
            </g>

            <!-- Dramatic Red Mage Velvet Cloak & High Gold-Filigree Collar -->
            <path d="M114 226 L92 162 L138 194 L170 212 L202 194 L248 162 L226 226 Z"
                  fill="url(#nyxCrimson)" stroke="url(#nyxGold)" stroke-width="1.8"/>
            <path d="M74 242 L170 218 L266 242 L292 420 L48 420 Z"
                  fill="url(#nyxCrimson)" stroke="url(#nyxGold)" stroke-width="1.6"/>

            <!-- Midnight Silk Jabot & Double-Breasted Vest -->
            <path d="M132 232 L170 222 L208 232 L222 420 L118 420 Z" fill="#170d2b" stroke="url(#nyxGold)" stroke-width="1.4"/>
            <!-- Lace Cravat & Ruby Brooch -->
            <path d="M154 222 L186 222 L178 278 L170 268 L162 278 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>
            <polygon points="170,226 178,238 170,250 162,238" fill="#e11d48" stroke="url(#nyxGold)" stroke-width="1.4"/>
            <!-- Gold Vest Buttons -->
            <circle cx="144" cy="292" r="3" fill="url(#nyxGold)"/>
            <circle cx="196" cy="292" r="3" fill="url(#nyxGold)"/>
            <circle cx="142" cy="328" r="3" fill="url(#nyxGold)"/>
            <circle cx="198" cy="328" r="3" fill="url(#nyxGold)"/>

            <!-- Neck & Porcelain-Dusk Face -->
            <path d="M156 186 L156 222 L170 230 L184 222 L184 186 Z" fill="#e9cfc8"/>
            <path d="M140 128 C140 158, 150 184, 170 192 C190 184, 200 158, 200 128 C200 106, 187 96, 170 96 C153 96, 140 106, 140 128 Z"
                  fill="#f5dfd9" stroke="#9d7973" stroke-width="1"/>

            <!-- Luminous Amber-Gold Time-Mage Eyes -->
            <path d="M147 143 Q156 138 164 144 Q156 147 147 143 Z" fill="#20112b"/>
            <circle cx="156" cy="143.5" r="2.8" fill="#fbbf24"/>
            <circle cx="155" cy="142.8" r="1" fill="#ffffff"/>

            <path d="M193 143 Q184 138 176 144 Q184 147 193 143 Z" fill="#20112b"/>
            <circle cx="184" cy="143.5" r="2.8" fill="#fbbf24"/>
            <circle cx="183" cy="142.8" r="1" fill="#ffffff"/>

            <path d="M146 135 Q156 132 164 137 M194 135 Q184 132 176 137" fill="none" stroke="#3b1d54" stroke-width="1.6" stroke-linecap="round"/>
            <path d="M170 146 L168 160 L171 161" fill="none" stroke="#bfa09a" stroke-width="1.2" stroke-linecap="round"/>
            <!-- Subtle Knowingly Arched Crimson Lip -->
            <path d="M162 173 Q170 176 178 172" fill="none" stroke="#be123c" stroke-width="1.8" stroke-linecap="round"/>

            <!-- Raven-Violet Hair Curls -->
            <path d="M136 122 C122 152, 120 192, 130 232 C136 198, 139 168, 142 142 Z" fill="#2a1542" stroke="#581c87" stroke-width="1"/>
            <path d="M204 122 C218 152, 220 192, 210 232 C204 198, 201 168, 198 142 Z" fill="#2a1542" stroke="#581c87" stroke-width="1"/>
            <path d="M138 122 C146 104, 162 108, 170 124 C178 108, 194 104, 202 122 C196 102, 150 100, 138 122 Z" fill="#2a1542"/>

            <!-- Iconic Feathered Red Mage Cavalier Hat! -->
            <!-- White Plume Feather -->
            <path d="M196 86 C234 56, 268 34, 294 28 C276 54, 254 76, 218 94 Z"
                  fill="#fffdf9" stroke="#eab308" stroke-width="1.2"/>
            <!-- Hat Crown -->
            <path d="M126 98 L146 48 L198 56 L212 98 Z" fill="url(#nyxCrimson)" stroke="url(#nyxGold)" stroke-width="1.5"/>
            <!-- Swept Cavalier Brim -->
            <path d="M74 114 C112 82, 218 76, 268 102 C228 118, 134 124, 74 114 Z"
                  fill="url(#nyxCrimson)" stroke="url(#nyxGold)" stroke-width="1.8"/>
            <polygon points="172,82 180,92 172,102 164,92" fill="#facc15" stroke="#ffffff" stroke-width="1"/>

            <!-- Arcane Glyphs -->
            <circle cx="88" cy="168" r="2.5" fill="#f0abfc" opacity="0.9"/>
            <circle cx="252" cy="148" r="2.8" fill="#fde047" opacity="0.85"/>
            <circle cx="282" cy="288" r="2.2" fill="#e879f9" opacity="0.8"/>
          </svg>
        `;
    }
  }

  function getMiniAvatarSVG(charId) {
    const configs = {
      caelum: {
        bg1: '#1d4ed8', bg2: '#091538', accent: '#38bdf8', hair: '#dbeafe',
        crest: `<path d="M16 7 L22 19 L34 11 L29 29 L19 35 L9 29 L4 11 L16 19 Z" fill="none" stroke="#7dd3fc" stroke-width="1.5" opacity="0.35"/>`,
        headgear: `<path d="M12 18 L15 9 L24 16 L33 9 L36 18 L24 22 Z" fill="#1e40af" stroke="#bae6fd" stroke-width="1.2"/>`
      },
      seraphina: {
        bg1: '#6d28d9', bg2: '#17153b', accent: '#34d399', hair: '#fef08a',
        crest: `<circle cx="24" cy="24" r="17" fill="none" stroke="#fde68a" stroke-width="1.2" stroke-dasharray="3 3" opacity="0.45"/>`,
        headgear: `<path d="M22 17 L24 5 L26 17 Z" fill="#e0f2fe" stroke="#fbbf24" stroke-width="1"/>`
      },
      vane: {
        bg1: '#9a3412', bg2: '#181420', accent: '#fb923c', hair: '#362925',
        crest: `<polygon points="24,6 40,24 24,42 8,24" fill="none" stroke="#fb923c" stroke-width="1.2" opacity="0.35"/>`,
        headgear: `<path d="M19 23 L29 31" stroke="#b45c4b" stroke-width="1.5"/>`
      },
      nyx: {
        bg1: '#9f1239', bg2: '#1f0c2e', accent: '#e879f9', hair: '#3b1c59',
        crest: `<circle cx="24" cy="24" r="16" fill="none" stroke="#f0abfc" stroke-width="1.2" opacity="0.4"/>`,
        headgear: `<path d="M8 18 Q24 10 40 16 Q26 21 8 18 Z" fill="#be123c" stroke="#facc15" stroke-width="1.2"/>`
      }
    };
    const c = configs[charId] || configs.caelum;
    return `
      <svg class="mini-avatar-svg" viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
        <defs>
          <linearGradient id="mini_${charId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${c.bg1}"/>
            <stop offset="100%" stop-color="${c.bg2}"/>
          </linearGradient>
        </defs>
        <rect x="1" y="1" width="46" height="46" rx="4" fill="url(#mini_${charId})" stroke="${c.accent}" stroke-width="1.4"/>
        ${c.crest}
        <path d="M10 46 C12 36, 18 33, 24 33 C30 33, 36 36, 38 46 Z" fill="${c.bg1}" stroke="${c.accent}" stroke-width="1"/>
        <circle cx="24" cy="24" r="9.5" fill="#f3d5c0"/>
        <path d="M14 23 C14 13, 34 13, 34 23 C31 18, 27 19, 24 21 C21 19, 17 18, 14 23 Z" fill="${c.hair}"/>
        <circle cx="20.5" cy="25" r="1.4" fill="${c.accent}"/>
        <circle cx="27.5" cy="25" r="1.4" fill="${c.accent}"/>
        ${c.headgear}
      </svg>
    `;
  }

  function getItemIconSVG(iconType = 'sword', accent = '#93c5fd') {
    const icons = {
      spear: `<path d="M5 19 L15 9 M13 5 L19 5 L19 11 L15 9 Z" stroke="${accent}" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 5 L19 9" stroke="#fff" stroke-width="1.2"/>`,
      staff: `<line x1="6" y1="19" x2="16" y2="9" stroke="#eab308" stroke-width="1.8" stroke-linecap="round"/><circle cx="17" cy="7" r="3.2" stroke="${accent}" stroke-width="1.6" fill="none"/><circle cx="17" cy="7" r="1.2" fill="#fff"/>`,
      gunblade: `<path d="M6 17 L9 14 L8 19 L5 18 Z" fill="#d97706"/><path d="M9 14 L19 4 L19 7 L11 15 Z" fill="${accent}" stroke="#fff" stroke-width="0.8"/><circle cx="10.5" cy="14.5" r="2" fill="#334155" stroke="#fbbf24" stroke-width="1"/>`,
      rapier: `<line x1="6" y1="18" x2="19" y2="5" stroke="${accent}" stroke-width="1.8" stroke-linecap="round"/><path d="M6 14 C8 12, 12 16, 10 18" fill="none" stroke="#eab308" stroke-width="1.6"/><line x1="5" y1="19" x2="8" y2="16" stroke="#eab308" stroke-width="2"/>`,
      shield: `<path d="M12 3 L19 6 V11 C19 15.5 16 18.8 12 21 C8 18.8 5 15.5 5 11 V6 Z" fill="rgba(59,130,246,0.22)" stroke="${accent}" stroke-width="1.7"/><polygon points="12,7 14.5,12 12,16 9.5,12" fill="${accent}"/>`,
      focus: `<circle cx="12" cy="12" r="6.5" fill="none" stroke="${accent}" stroke-width="1.5" stroke-dasharray="3 2"/><polygon points="12,7 16,12 12,17 8,12" fill="${accent}" stroke="#fff" stroke-width="0.9"/>`,
      helm: `<path d="M6 15 C6 9, 9 5, 12 5 C15 5, 18 9, 18 15 L15 18 L12 15 L9 18 Z" fill="rgba(148,163,184,0.25)" stroke="${accent}" stroke-width="1.6"/><path d="M12 5 L12 13" stroke="#fff" stroke-width="1.2"/>`,
      circlet: `<ellipse cx="12" cy="13" rx="7.5" ry="4" fill="none" stroke="#eab308" stroke-width="1.7"/><polygon points="12,6 14.5,11 12,13.5 9.5,11" fill="${accent}" stroke="#fff" stroke-width="0.8"/>`,
      hat: `<path d="M3 15 Q12 11 21 14 Q13 18 3 15 Z" fill="${accent}" stroke="#eab308" stroke-width="1.2"/><path d="M7 14 L10 7 L16 8 L17 13 Z" fill="${accent}" stroke="#eab308" stroke-width="1.2"/>`,
      armor: `<path d="M7 5 L10 7 H14 L17 5 L20 9 L17 12 V19 H7 V12 L4 9 Z" fill="rgba(96,165,250,0.2)" stroke="${accent}" stroke-width="1.6" stroke-linejoin="round"/>`,
      robe: `<path d="M9 4 L12 7 L15 4 L19 9 L16 11 L18 20 H6 L8 11 L5 9 Z" fill="rgba(244,244,245,0.18)" stroke="${accent}" stroke-width="1.6" stroke-linejoin="round"/>`,
      coat: `<path d="M8 4 L12 8 L16 4 L19 8 L17 20 H13 L12 13 L11 20 H7 L5 8 Z" fill="rgba(148,163,184,0.2)" stroke="${accent}" stroke-width="1.6" stroke-linejoin="round"/>`,
      ring: `<circle cx="12" cy="13.5" r="5.5" fill="none" stroke="#fbbf24" stroke-width="2"/><polygon points="12,4.5 15,8 12,10 9,8" fill="${accent}" stroke="#fff" stroke-width="0.8"/>`,
      amulet: `<path d="M7 5 Q12 13 17 5" fill="none" stroke="#cbd5e1" stroke-width="1.4"/><polygon points="12,10 16,15 12,20 8,15" fill="${accent}" stroke="#fde68a" stroke-width="1.2"/>`,
      boots: `<path d="M9 5 H14 V14 L19 16 V19 H7 V15 L9 13 Z" fill="rgba(251,191,36,0.2)" stroke="${accent}" stroke-width="1.6" stroke-linejoin="round"/>`,
      potion: `<path d="M10 4 H14 M10.5 4 V8 L6.5 14.5 C5.8 16 6.8 19 9 19 H15 C17.2 19 18.2 16 17.5 14.5 L13.5 8 V4" fill="rgba(52,211,153,0.28)" stroke="${accent}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`,
      ether: `<polygon points="12,3 17,10 15,20 9,20 7,10" fill="rgba(96,165,250,0.28)" stroke="${accent}" stroke-width="1.6" stroke-linejoin="round"/>`,
      elixir: `<path d="M9 3 H15 M11 3 V7 L18 13 C19 16 17 20 12 20 C7 20 5 16 6 13 L13 7" fill="rgba(250,204,21,0.28)" stroke="#fde047" stroke-width="1.6" stroke-linecap="round"/>`,
      phoenix: `<path d="M6 19 C8 12, 13 6, 19 4 C18 10, 14 15, 6 19 Z" fill="rgba(251,146,60,0.35)" stroke="#fb923c" stroke-width="1.6"/><path d="M9 16 L15 10" stroke="#fef08a" stroke-width="1.2"/>`,
      key: `<circle cx="9" cy="12" r="4" fill="none" stroke="#fbbf24" stroke-width="1.7"/><path d="M13 12 H20 V15 M17 12 V15" stroke="#fbbf24" stroke-width="1.7" stroke-linecap="round"/>`
    };
    return `<svg class="item-icon-svg" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">${icons[iconType] || icons.ring}</svg>`;
  }

  function getElementIconSVG(element) {
    const map = {
      fire: { color: '#fb7185', glyph: `<path d="M12 3 C15 7, 18 10, 18 14 A6 6 0 0 1 6 14 C6 11, 8 9, 9.5 7 C9.5 9.5, 11 10, 12 3 Z" fill="#fb7185" stroke="#ffe4e6" stroke-width="1"/>` },
      ice: { color: '#67e8f9', glyph: `<path d="M12 3 V21 M4.5 7.5 L19.5 16.5 M19.5 7.5 L4.5 16.5" stroke="#67e8f9" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="12" r="2.5" fill="#ecfeff"/>` },
      lightning: { color: '#fde047', glyph: `<polygon points="13,2 6,13 12,13 10,22 18,10 12.5,10" fill="#fde047" stroke="#fef9c3" stroke-width="0.9"/>` },
      water: { color: '#60a5fa', glyph: `<path d="M12 3 C12 3, 18 10.5, 18 14.5 A6 6 0 0 1 6 14.5 C6 10.5, 12 3, 12 3 Z" fill="#60a5fa" stroke="#dbeafe" stroke-width="1"/>` },
      wind: { color: '#6ee7b7', glyph: `<path d="M4 9 H15 A2.5 2.5 0 1 0 12.5 6.5 M3 13 H18 A2.5 2.5 0 1 1 15.5 15.5 M6 17 H12" fill="none" stroke="#6ee7b7" stroke-width="1.8" stroke-linecap="round"/>` },
      earth: { color: '#d97706', glyph: `<polygon points="12,4 20,18 4,18" fill="#d97706" stroke="#fde68a" stroke-width="1.2"/><path d="M9 18 L12 12 L15 18" fill="#92400e"/>` },
      holy: { color: '#fef08a', glyph: `<polygon points="12,2 14.4,9.6 22,12 14.4,14.4 12,22 9.6,14.4 2,12 9.6,9.6" fill="#fef08a" stroke="#ffffff" stroke-width="1"/>` },
      dark: { color: '#c084fc', glyph: `<path d="M15.5 4.5 A7.5 7.5 0 1 0 19.5 15.5 A6 6 0 1 1 15.5 4.5 Z" fill="#c084fc" stroke="#f3e8ff" stroke-width="1"/>` }
    };
    const item = map[element] || map.holy;
    return `<svg class="elem-icon-svg" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">${item.glyph}</svg>`;
  }

  window.FFArt = {
    getHandCursorSVG,
    getCharacterPortraitSVG,
    getItemIconSVG,
    getElementIconSVG
  };
})();
