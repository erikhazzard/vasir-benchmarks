(function (global) {
  'use strict';

  const Art = {
    glovedCursor(className = 'gloved-cursor') {
      const gid = 'gloveGrad_' + Math.random().toString(36).slice(2, 7);
      return `
        <svg class="${className}" viewBox="0 0 32 24" aria-hidden="true">
          <defs>
            <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#ffffff"/>
              <stop offset="65%" stop-color="#e3ecff"/>
              <stop offset="100%" stop-color="#a8bce0"/>
            </linearGradient>
          </defs>
          <path d="M2 10.5 C2 8.8 3.5 7.5 5.4 7.5 L8 7.5 L8 17.5 L5.4 17.5 C3.5 17.5 2 16.2 2 14.5 Z"
                fill="#1d356e" stroke="#ffffff" stroke-width="1.3"/>
          <path d="M7.5 8.2 L12.5 5.2 C13.6 4.6 15 5 15.6 6.1 C16 6.9 15.8 7.7 15.3 8.2 L26.5 8.2 C28.2 8.2 29.5 9.3 29.5 10.8 C29.5 12.2 28.2 13.3 26.5 13.3 L19.4 13.3 C20.4 13.7 20.8 14.7 20.4 15.6 C20 16.3 19.3 16.7 18.4 16.7 C19.2 17.2 19.4 18.2 18.8 19 C18.3 19.6 17.5 19.9 16.6 19.9 L10.2 19.9 C8.5 19.9 7.5 18.6 7.5 16.9 Z"
                fill="url(#${gid})" stroke="#091533" stroke-width="1.5" stroke-linejoin="round"/>
          <path d="M13 13.2 L19.2 13.2 M13 16.5 L18.2 16.5" stroke="#8ea7d1" stroke-width="1.1" stroke-linecap="round"/>
          <circle cx="5.2" cy="12.5" r="1.1" fill="#ffd97d"/>
        </svg>
      `;
    },

    elementIcon(el) {
      const icons = {
        fire: `<svg viewBox="0 0 24 24" class="el-svg el-fire"><path d="M12.5 2.5C12.5 2.5 18 7.4 18 13.2C18 17.4 15.1 20.8 11.7 21.3C14 19.6 14.5 16.6 12.9 14.4C12.2 16.2 10.8 17.1 9.8 17.5C10.5 15.1 9.5 13.4 8.5 12.1C7.1 14 6.5 16.3 7.4 18.6C5.6 17 5 14.7 5.4 12.1C6 8.3 9.7 5.7 12.5 2.5Z" fill="currentColor"/><path d="M12 11.5C13.8 13.4 14.4 16.2 12.5 18.5C10.4 18.1 9.6 16.4 10.2 14.4C10.8 13.2 11.5 12.3 12 11.5Z" fill="#fff2b2" opacity="0.85"/></svg>`,
        ice: `<svg viewBox="0 0 24 24" class="el-svg el-ice"><path d="M12 2V22M3.3 7L20.7 17M20.7 7L3.3 17M9.5 4.5L12 7L14.5 4.5M9.5 19.5L12 17L14.5 19.5M4.5 10.5L7.8 9.6L6.9 6.3M19.5 13.5L16.2 14.4L17.1 17.7M17.1 6.3L16.2 9.6L19.5 10.5M6.9 17.7L7.8 14.4L4.5 13.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><polygon points="12,8.5 15,12 12,15.5 9,12" fill="#e6fbff"/></svg>`,
        lightning: `<svg viewBox="0 0 24 24" class="el-svg el-lightning"><polygon points="13.8,2 4.8,13.2 11.2,13.2 9.6,22 19.2,10.2 12.8,10.2" fill="currentColor" stroke="#fff7c2" stroke-width="0.7" stroke-linejoin="round"/></svg>`,
        earth: `<svg viewBox="0 0 24 24" class="el-svg el-earth"><polygon points="12,3 20,9.5 17.2,19.5 6.8,19.5 4,9.5" fill="currentColor" opacity="0.9"/><polygon points="12,3 15.5,11 12,19.5 8.5,11" fill="#f3d29b" opacity="0.45"/><path d="M4 9.5L12 13L20 9.5" stroke="#2c1c0f" stroke-width="1.1" fill="none"/></svg>`,
        wind: `<svg viewBox="0 0 24 24" class="el-svg el-wind"><path d="M3 9.5H15.5C17.8 9.5 19.2 7.8 18.6 5.9C18.1 4.4 16.2 3.8 14.8 4.8M2.5 13.5H18.5C20.5 13.5 21.8 15 21.3 16.8C20.9 18.4 19 19.2 17.6 18.2M5 17.5H13C14.4 17.5 15.2 18.6 14.8 19.7" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>`,
        water: `<svg viewBox="0 0 24 24" class="el-svg el-water"><path d="M12 2.5C12 2.5 5.5 10.2 5.5 14.8C5.5 18.6 8.4 21.5 12 21.5C15.6 21.5 18.5 18.6 18.5 14.8C18.5 10.2 12 2.5 12 2.5Z" fill="currentColor"/><path d="M9.2 15C9.2 16.9 10.4 18.3 12 18.6" stroke="#dff6ff" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>`,
        holy: `<svg viewBox="0 0 24 24" class="el-svg el-holy"><path d="M12 2L14.2 9.4L21.5 12L14.2 14.6L12 22L9.8 14.6L2.5 12L9.8 9.4Z" fill="currentColor"/><circle cx="12" cy="12" r="3" fill="#ffffff"/></svg>`,
        shadow: `<svg viewBox="0 0 24 24" class="el-svg el-shadow"><path d="M15.8 3.6C11.1 4.1 7.5 8 7.5 12.8C7.5 17.5 11.4 21.2 16.2 21.2C17.6 21.2 18.9 20.9 20 20.3C18.4 21.3 16.5 21.9 14.4 21.9C8.8 21.9 4.3 17.4 4.3 11.9C4.3 6.8 8.2 2.6 13.2 2.1C14.1 2.4 15 2.9 15.8 3.6Z" fill="currentColor"/><circle cx="16.4" cy="9.2" r="1.8" fill="#e0b8ff"/></svg>`
      };
      return icons[el] || icons.holy;
    },

    slotIcon(slot) {
      const icons = {
        weapon: `<svg viewBox="0 0 24 24" class="slot-svg"><path d="M19.5 3.5L13 5L5.8 12.2L8.8 15.2L16 8L19.5 3.5Z" fill="currentColor" opacity="0.9"/><path d="M5.2 11.5L9.5 15.8M7.3 13.6L3.6 17.4L5.6 19.4L9.4 15.7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>`,
        offhand: `<svg viewBox="0 0 24 24" class="slot-svg"><path d="M12 3L19 6V12.2C19 16.8 15.9 19.9 12 21.5C8.1 19.9 5 16.8 5 12.2V6L12 3Z" fill="currentColor" opacity="0.22" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 6.5V17.5M8.5 11H15.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
        head: `<svg viewBox="0 0 24 24" class="slot-svg"><path d="M4.5 14C4.5 8.8 7.8 5.2 12 5.2C16.2 5.2 19.5 8.8 19.5 14L20.5 16.8H3.5L4.5 14Z" fill="currentColor" opacity="0.22" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 5.2V12.5M8 16.8L9.5 13H14.5L16 16.8" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>`,
        body: `<svg viewBox="0 0 24 24" class="slot-svg"><path d="M8.5 4.5L12 6.5L15.5 4.5L20 7.5L18.2 11.8L16.5 11.2V19.5H7.5V11.2L5.8 11.8L4 7.5L8.5 4.5Z" fill="currentColor" opacity="0.22" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 6.5V19.5" stroke="currentColor" stroke-width="1.3" opacity="0.7"/></svg>`,
        relic: `<svg viewBox="0 0 24 24" class="slot-svg"><circle cx="12" cy="13.5" r="6" fill="currentColor" opacity="0.18" stroke="currentColor" stroke-width="1.8"/><polygon points="12,3.5 15,7.2 12,9.8 9,7.2" fill="currentColor"/></svg>`
      };
      return icons[slot] || icons.relic;
    },

    crystalOrb(category, size = 18) {
      const palettes = {
        magic: ['#66ffbf', '#13b574', '#064e36'],
        summon: ['#ff8095', '#d9264d', '#5e0a22'],
        support: ['#7fd4ff', '#2475e8', '#0a2966'],
        command: ['#ffe380', '#e09516', '#613804'],
        independent: ['#d89cff', '#8e38db', '#361066']
      };
      const [light, mid, dark] = palettes[category] || palettes.magic;
      const uid = 'orb_' + category + '_' + Math.random().toString(36).slice(2, 7);
      return `
        <svg width="${size}" height="${size}" viewBox="0 0 24 24" class="crystal-orb-svg" aria-hidden="true">
          <defs>
            <radialGradient id="${uid}" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stop-color="#ffffff"/>
              <stop offset="28%" stop-color="${light}"/>
              <stop offset="68%" stop-color="${mid}"/>
              <stop offset="100%" stop-color="${dark}"/>
            </radialGradient>
          </defs>
          <circle cx="12" cy="12" r="9.5" fill="url(#${uid})" stroke="#eef6ff" stroke-width="1.1"/>
          <ellipse cx="9.2" cy="8.2" rx="2.6" ry="1.6" transform="rotate(-28 9.2 8.2)" fill="#ffffff" opacity="0.78"/>
        </svg>
      `;
    },

    statusIcon(status) {
      const map = {
        regen: { color: '#5ef2a5', label: 'REGEN', path: 'M12 4v16M4 12h16' },
        haste: { color: '#ffd966', label: 'HASTE', path: 'M4 12h9M10 7l5 5-5 5M15 7l5 5-5 5' },
        protect: { color: '#78c8ff', label: 'PROTECT', path: 'M12 3l7 3v6c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6l7-3z' },
        shell: { color: '#c49bff', label: 'SHELL', path: 'M12 3a9 9 0 1 0 9 9 9 9 0 0 0-9-9zm0 4a5 5 0 1 1-5 5' },
        poison: { color: '#c95cff', label: 'POISON', path: 'M12 3c-3.5 0-6 2.8-6 6 0 2.2 1.2 4 3 5v3h6v-3c1.8-1 3-2.8 3-5 0-3.2-2.5-6-6-6z' },
        aura: { color: '#ff9654', label: 'AURA', path: 'M12 2l2.6 6.8L22 12l-7.4 3.2L12 22l-2.6-6.8L2 12l7.4-3.2z' }
      };
      const item = map[status] || map.regen;
      return `<svg viewBox="0 0 24 24" class="status-svg" style="color:${item.color}" aria-hidden="true"><path d="${item.path}" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`;
    },

    jobEmblem(jobId) {
      const emblems = {
        spellblade: `<path d="M12 2L14 9L21 12L14 15L12 22L10 15L3 12L10 9Z" fill="currentColor" opacity="0.25"/><path d="M12 2V22M7 16H17M9 7L12 3L15 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/>`,
        paladin: `<path d="M12 3L19 6V12.5C19 16.8 15.8 19.7 12 21.3C8.2 19.7 5 16.8 5 12.5V6L12 3Z" fill="currentColor" opacity="0.22" stroke="currentColor" stroke-width="1.8"/><path d="M12 7V17M8.5 11.5H15.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
        darkknight: `<path d="M5 19L19 5M13 5H19V11M6 9C8.5 11.5 11.5 13 15 13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/><polygon points="12,13 16,17 12,21 8,17" fill="currentColor" opacity="0.45"/>`,
        oracle: `<circle cx="12" cy="12" r="7.5" fill="currentColor" opacity="0.16" stroke="currentColor" stroke-width="1.6"/><path d="M12 4.5V19.5M4.5 12H19.5M7 7L17 17M17 7L7 17" stroke="currentColor" stroke-width="1.3" opacity="0.8"/>`,
        summoner: `<path d="M12 3C7 3 4 7 4 12C4 16 7.5 20 12 20C15 20 18 18 19 15C16.5 16 14 15 13 12.5C12 10 13.5 7 16 6C14.8 4.2 13.5 3 12 3Z" fill="currentColor" opacity="0.25" stroke="currentColor" stroke-width="1.7"/><circle cx="16.5" cy="9.5" r="2.2" fill="currentColor"/>`,
        timemage: `<path d="M6 4H18M6 20H18M7.5 4L12 11.5L16.5 4M7.5 20L12 12.5L16.5 20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
        dragoon: `<path d="M12 2L16 10L12 22L8 10Z" fill="currentColor" opacity="0.25" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M4 11L9 13M20 11L15 13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
        samurai: `<path d="M4 18C9 14 14 9 19 3M15 4L20 9M6 19L9 16" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" fill="none"/><circle cx="8" cy="8" r="3" stroke="currentColor" stroke-width="1.5" fill="none"/>`,
        arcanist: `<polygon points="12,3 20,18 4,18" fill="currentColor" opacity="0.18" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="13.5" r="2.8" fill="currentColor"/>`,
        redmage: `<path d="M6 18L18 6M14 5L19 10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M5 10C7 6 12 4 15 6C11 7.5 9 10 8 14C6 13.5 4.8 11.8 5 10Z" fill="currentColor" opacity="0.45"/>`
      };
      return `<svg viewBox="0 0 24 24" class="job-emblem-svg" aria-hidden="true">${emblems[jobId] || emblems.spellblade}</svg>`;
    },

    /**
     * Bespoke illustrated RPG SVG portraits.
     * mode: 'full' (showcase portrait) | 'bust' (zoomed sidebar avatar)
     */
    portrait(heroId, mode = 'full', uid = 'p') {
      const p = `${heroId}_${mode}_${uid}`;
      const viewBox = mode === 'bust' ? '26 16 168 158' : '0 0 220 280';

      if (heroId === 'caelum') {
        return `
          <svg viewBox="${viewBox}" class="hero-portrait-svg hero-${heroId} mode-${mode}" role="img" aria-label="Caelum Vance Portrait">
            <defs>
              <linearGradient id="${p}_bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#17387a"/>
                <stop offset="55%" stop-color="#0b1d47"/>
                <stop offset="100%" stop-color="#050c24"/>
              </linearGradient>
              <radialGradient id="${p}_aura" cx="50%" cy="38%" r="54%">
                <stop offset="0%" stop-color="#6ae4ff" stop-opacity="0.42"/>
                <stop offset="55%" stop-color="#2968d9" stop-opacity="0.16"/>
                <stop offset="100%" stop-color="#050c24" stop-opacity="0"/>
              </radialGradient>
              <linearGradient id="${p}_hair" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#f7fbff"/>
                <stop offset="48%" stop-color="#c6d9f2"/>
                <stop offset="100%" stop-color="#6a83b0"/>
              </linearGradient>
              <linearGradient id="${p}_skin" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#f8decb"/>
                <stop offset="72%" stop-color="#e3bfa7"/>
                <stop offset="100%" stop-color="#be927c"/>
              </linearGradient>
              <linearGradient id="${p}_cloak" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#1f4ea8"/>
                <stop offset="52%" stop-color="#102964"/>
                <stop offset="100%" stop-color="#071230"/>
              </linearGradient>
              <linearGradient id="${p}_silver" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#f4f8ff"/>
                <stop offset="50%" stop-color="#98aec9"/>
                <stop offset="100%" stop-color="#4e6180"/>
              </linearGradient>
              <linearGradient id="${p}_gold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#fff2b5"/>
                <stop offset="55%" stop-color="#d4a448"/>
                <stop offset="100%" stop-color="#7c5416"/>
              </linearGradient>
            </defs>

            <rect width="220" height="280" fill="url(#${p}_bg)"/>
            <rect width="220" height="280" fill="url(#${p}_aura)"/>

            <!-- Astrolabe Celestial Ring Watermark -->
            <g opacity="0.28" stroke="#7fd8ff" fill="none">
              <circle cx="110" cy="112" r="76" stroke-width="1"/>
              <circle cx="110" cy="112" r="64" stroke-width="0.7" stroke-dasharray="4 5"/>
              <polygon points="110,36 121,98 182,112 121,126 110,188 99,126 38,112 99,98" stroke-width="0.9"/>
            </g>

            <!-- Runeblade diagonally behind shoulder -->
            <g transform="translate(152, 24) rotate(24)">
              <rect x="6" y="18" width="12" height="118" rx="2" fill="url(#${p}_silver)" stroke="#cfe6ff" stroke-width="0.8"/>
              <line x1="12" y1="26" x2="12" y2="122" stroke="#6ce5ff" stroke-width="1.6"/>
              <path d="M-2 18 L26 18 L20 26 L4 26 Z" fill="url(#${p}_gold)"/>
              <rect x="9" y="-8" width="6" height="26" rx="2" fill="#1e2d54" stroke="#d4a448" stroke-width="0.8"/>
              <polygon points="12,-14 16,-8 12,-2 8,-8" fill="#6ae4ff"/>
            </g>

            <!-- Back Hair Volume -->
            <path d="M62 84 C54 110 56 142 68 164 L152 164 C164 138 166 106 156 80 Z" fill="#5e749e"/>

            <!-- Shoulders, Cloak & Royal Tunic -->
            <path d="M18 280 L34 196 C46 174 74 164 110 164 C146 164 174 174 186 196 L202 280 Z" fill="url(#${p}_cloak)"/>
            <!-- Ornate Tunic V-Plastron -->
            <path d="M74 168 L110 244 L146 168 L138 280 L82 280 Z" fill="#132550" stroke="url(#${p}_gold)" stroke-width="1.6"/>
            <path d="M110 184 L110 278" stroke="url(#${p}_gold)" stroke-width="1.5" opacity="0.85"/>

            <!-- Armored Silver-Blue Pauldrons -->
            <path d="M36 192 C48 166 72 158 92 166 L80 206 C62 204 46 202 36 192 Z" fill="url(#${p}_silver)" stroke="#e4f1ff" stroke-width="1"/>
            <path d="M184 192 C172 166 148 158 128 166 L140 206 C158 204 174 202 184 192 Z" fill="url(#${p}_silver)" stroke="#e4f1ff" stroke-width="1"/>
            <path d="M44 188 C58 174 74 170 86 174" stroke="url(#${p}_gold)" stroke-width="2" fill="none"/>
            <path d="M176 188 C162 174 146 170 134 174" stroke="url(#${p}_gold)" stroke-width="2" fill="none"/>

            <!-- High Standing Collar -->
            <path d="M74 148 L88 186 L110 198 L132 186 L146 148 L136 146 L110 176 L84 146 Z" fill="#183880" stroke="url(#${p}_gold)" stroke-width="1.5"/>

            <!-- Neck & Jaw Shadow -->
            <path d="M97 136 L97 166 C97 174 123 174 123 166 L123 136 Z" fill="url(#${p}_skin)"/>
            <path d="M97 140 C104 150 116 150 123 140 L123 151 C114 157 106 157 97 151 Z" fill="#9c7260" opacity="0.45"/>

            <!-- Crystal Clasp Brooch -->
            <polygon points="110,181 119,192 110,205 101,192" fill="#46dcff" stroke="#fff3be" stroke-width="1.6"/>
            <polygon points="110,185 115,192 110,199 105,192" fill="#dffbff"/>

            <!-- Sculpted Head / Face -->
            <path d="M78 86 C78 60 142 60 142 86 C142 112 138 128 126 141 C119 148 114 151 110 151 C106 151 101 148 94 141 C82 128 78 112 78 86 Z" fill="url(#${p}_skin)"/>
            <!-- Cheek subtle shading -->
            <path d="M81 102 C82 122 93 138 110 149 C96 143 85 129 81 102 Z" fill="#c99e8a" opacity="0.32"/>

            <!-- Eyes (Sharp Cyan-Azure JRPG Gaze) -->
            <g>
              <path d="M86 105 Q95 99 103 105 Q95 109 86 105 Z" fill="#ffffff"/>
              <path d="M117 105 Q125 99 134 105 Q125 109 117 105 Z" fill="#ffffff"/>
              <circle cx="95.5" cy="105" r="3.8" fill="#1860b8"/>
              <circle cx="124.5" cy="105" r="3.8" fill="#1860b8"/>
              <circle cx="95.5" cy="105.6" r="2.1" fill="#5fe8ff"/>
              <circle cx="124.5" cy="105.6" r="2.1" fill="#5fe8ff"/>
              <circle cx="95.5" cy="104.7" r="1.1" fill="#091533"/>
              <circle cx="124.5" cy="104.7" r="1.1" fill="#091533"/>
              <circle cx="94" cy="103.5" r="1.1" fill="#ffffff"/>
              <circle cx="123" cy="103.5" r="1.1" fill="#ffffff"/>
              <!-- Upper lash & brows -->
              <path d="M85 104.5 Q95 98 104 104.2" stroke="#1b2642" stroke-width="2" fill="none" stroke-linecap="round"/>
              <path d="M116 104.2 Q125 98 135 104.5" stroke="#1b2642" stroke-width="2" fill="none" stroke-linecap="round"/>
              <path d="M85 96.5 Q95 93.5 104.5 97.5" stroke="#6278a1" stroke-width="1.7" fill="none" stroke-linecap="round"/>
              <path d="M115.5 97.5 Q125 93.5 135 96.5" stroke="#6278a1" stroke-width="1.7" fill="none" stroke-linecap="round"/>
            </g>

            <!-- Nose & Determined Mouth -->
            <path d="M110 109 L108.5 121 L111.5 122" stroke="#b68772" stroke-width="1.2" fill="none" stroke-linecap="round"/>
            <path d="M101 132 Q110 135 119 131.5" stroke="#9b6659" stroke-width="1.5" fill="none" stroke-linecap="round"/>

            <!-- Layered Silver Windswept Hair -->
            <path d="M64 114 C56 80 72 44 112 40 C150 38 168 68 158 112 C152 94 146 78 134 70 C138 86 135 98 128 104 C126 88 119 76 109 71 C111 86 105 99 95 106 C97 92 92 80 86 74 C78 86 76 102 76 118 Z"
                  fill="url(#${p}_hair)" stroke="#7b93bd" stroke-width="0.8"/>
            <!-- Flowing Front Strands & Crown Spikes -->
            <path d="M110 40 C98 28 78 36 66 56 C80 49 93 48 106 52 Z" fill="#eaf3ff"/>
            <path d="M116 42 C136 32 156 44 166 66 C152 57 140 53 125 54 Z" fill="#d8e7fa"/>
            <path d="M74 92 C66 112 68 136 78 152 C74 134 75 114 82 98 Z" fill="url(#${p}_hair)"/>
            <path d="M146 92 C154 112 152 136 142 152 C146 134 145 114 138 98 Z" fill="url(#${p}_hair)"/>

            <!-- Floating Aether Sparks -->
            <g fill="#88f0ff" opacity="0.85">
              <circle cx="44" cy="76" r="2"/>
              <circle cx="176" cy="96" r="1.8"/>
              <circle cx="54" cy="148" r="1.4"/>
              <circle cx="172" cy="158" r="2.2"/>
            </g>
          </svg>
        `;
      }

      if (heroId === 'seraphina') {
        return `
          <svg viewBox="${viewBox}" class="hero-portrait-svg hero-${heroId} mode-${mode}" role="img" aria-label="Seraphina Vale Portrait">
            <defs>
              <linearGradient id="${p}_bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#2c3369"/>
                <stop offset="55%" stop-color="#181c45"/>
                <stop offset="100%" stop-color="#0b0d24"/>
              </linearGradient>
              <radialGradient id="${p}_aura" cx="50%" cy="38%" r="55%">
                <stop offset="0%" stop-color="#ffe7a3" stop-opacity="0.45"/>
                <stop offset="55%" stop-color="#f0996e" stop-opacity="0.16"/>
                <stop offset="100%" stop-color="#0b0d24" stop-opacity="0"/>
              </radialGradient>
              <linearGradient id="${p}_robe" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#fffdf7"/>
                <stop offset="55%" stop-color="#e5e1d8"/>
                <stop offset="100%" stop-color="#aba7b5"/>
              </linearGradient>
              <linearGradient id="${p}_hair" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#fff4d6"/>
                <stop offset="52%" stop-color="#e3c083"/>
                <stop offset="100%" stop-color="#a87c45"/>
              </linearGradient>
              <linearGradient id="${p}_skin" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#fde5d6"/>
                <stop offset="72%" stop-color="#ecc7b5"/>
                <stop offset="100%" stop-color="#cca08c"/>
              </linearGradient>
              <linearGradient id="${p}_gold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#fff5c0"/>
                <stop offset="50%" stop-color="#deb04b"/>
                <stop offset="100%" stop-color="#8f6218"/>
              </linearGradient>
            </defs>

            <rect width="220" height="280" fill="url(#${p}_bg)"/>
            <rect width="220" height="280" fill="url(#${p}_aura)"/>

            <!-- Radiant Sacred Halo -->
            <g opacity="0.34" stroke="#ffe194" fill="none">
              <circle cx="110" cy="108" r="76" stroke-width="1.1"/>
              <circle cx="110" cy="108" r="66" stroke-width="0.7" stroke-dasharray="3 4"/>
              <path d="M110 24 L110 192 M26 108 L194 108 M52 50 L168 166 M168 50 L52 166" stroke-width="0.6" opacity="0.6"/>
            </g>

            <!-- Crystal Staff Finial behind left -->
            <g transform="translate(166, 36)">
              <rect x="7" y="40" width="5" height="200" fill="url(#${p}_gold)"/>
              <path d="M10 4 C22 10 22 32 10 42 C-2 32 -2 10 10 4 Z" fill="none" stroke="url(#${p}_gold)" stroke-width="3"/>
              <polygon points="10,11 16,23 10,35 4,23" fill="#92ffd1" stroke="#ffffff" stroke-width="1"/>
            </g>

            <!-- Classic White Mage Hood Outer Silhouette -->
            <path d="M44 148 C42 74 68 32 110 30 C152 32 178 74 176 148 L192 280 L28 280 Z" fill="url(#${p}_robe)" stroke="#c7c0ba" stroke-width="1"/>
            <!-- Hood Inner Shadow -->
            <path d="M56 146 C56 80 76 46 110 46 C144 46 164 80 164 146 L154 172 L66 172 Z" fill="#44385c"/>

            <!-- Classic FF White Mage Crimson & Gold Chevron Trim on Mantle -->
            <path d="M28 214 L192 214 L200 280 L20 280 Z" fill="url(#${p}_robe)"/>
            <path d="M36 206 L52 190 L68 206 L84 190 L100 206 L116 190 L132 206 L148 190 L164 206 L180 190" fill="none" stroke="#c82d44" stroke-width="5" stroke-linejoin="miter"/>
            <path d="M36 213 L184 213" stroke="url(#${p}_gold)" stroke-width="2.2"/>
            <!-- Crimson Hood Edge Trim -->
            <path d="M54 150 C52 80 74 42 110 42 C146 42 168 80 166 150" fill="none" stroke="#c82d44" stroke-width="3.5"/>
            <path d="M50 150 C48 76 72 37 110 37 C148 37 172 76 170 150" fill="none" stroke="url(#${p}_gold)" stroke-width="1.3"/>

            <!-- Flowing Golden-Pearl Hair inside Hood -->
            <path d="M68 92 C64 128 66 168 78 202 L142 202 C154 168 156 128 152 92 Z" fill="url(#${p}_hair)"/>

            <!-- Neck & Golden Necklace -->
            <path d="M99 138 L99 170 C99 176 121 176 121 170 L121 138 Z" fill="url(#${p}_skin)"/>
            <path d="M88 170 Q110 186 132 170" stroke="url(#${p}_gold)" stroke-width="2.4" fill="none"/>
            <circle cx="110" cy="180" r="5" fill="#5ff0b8" stroke="#fff4c4" stroke-width="1.6"/>

            <!-- Graceful Face -->
            <path d="M81 88 C81 62 139 62 139 88 C139 114 134 130 123 141 C117 147 113 150 110 150 C107 150 103 147 97 141 C86 130 81 114 81 88 Z" fill="url(#${p}_skin)"/>

            <!-- Serene Emerald-Gold Eyes -->
            <g>
              <path d="M88 106 Q96 100 104 106 Q96 111 88 106 Z" fill="#ffffff"/>
              <path d="M116 106 Q124 100 132 106 Q124 111 116 106 Z" fill="#ffffff"/>
              <circle cx="96" cy="106.2" r="4" fill="#1f8c66"/>
              <circle cx="124" cy="106.2" r="4" fill="#1f8c66"/>
              <circle cx="96" cy="107" r="2.2" fill="#8fffd0"/>
              <circle cx="124" cy="107" r="2.2" fill="#8fffd0"/>
              <circle cx="96" cy="105.8" r="1.2" fill="#123026"/>
              <circle cx="124" cy="105.8" r="1.2" fill="#123026"/>
              <circle cx="94.5" cy="104.3" r="1.2" fill="#ffffff"/>
              <circle cx="122.5" cy="104.3" r="1.2" fill="#ffffff"/>
              <path d="M87 105.2 Q96 99 105 105.2" stroke="#472d3d" stroke-width="1.9" fill="none" stroke-linecap="round"/>
              <path d="M115 105.2 Q124 99 133 105.2" stroke="#472d3d" stroke-width="1.9" fill="none" stroke-linecap="round"/>
              <path d="M88 97 Q96 94.5 104 97.5" stroke="#a67c46" stroke-width="1.4" fill="none" stroke-linecap="round"/>
              <path d="M116 97.5 Q124 94.5 132 97" stroke="#a67c46" stroke-width="1.4" fill="none" stroke-linecap="round"/>
            </g>

            <!-- Soft Nose & Gentle Smile -->
            <path d="M110 112 L109 120 L111 121" stroke="#cc9d8a" stroke-width="1.1" fill="none" stroke-linecap="round"/>
            <path d="M102 131 Q110 136 118 131" stroke="#c77575" stroke-width="1.6" fill="none" stroke-linecap="round"/>

            <!-- Soft Hair Bangs & Pearl Tiara -->
            <path d="M74 96 C76 62 96 52 110 52 C124 52 144 62 146 96 C138 76 126 70 116 74 C118 82 114 88 110 92 C106 88 102 82 104 74 C94 70 82 76 74 96 Z" fill="url(#${p}_hair)"/>
            <path d="M84 78 Q110 86 136 78" stroke="url(#${p}_gold)" stroke-width="2" fill="none"/>
            <polygon points="110,75 115,82 110,89 105,82" fill="#fffdf0" stroke="#deb04b" stroke-width="1.1"/>

            <!-- Luminous Motes -->
            <g fill="#ffe99c" opacity="0.88">
              <circle cx="42" cy="88" r="2"/>
              <circle cx="182" cy="70" r="1.8"/>
              <circle cx="174" cy="148" r="2.2"/>
            </g>
          </svg>
        `;
      }

      if (heroId === 'kaelen') {
        return `
          <svg viewBox="${viewBox}" class="hero-portrait-svg hero-${heroId} mode-${mode}" role="img" aria-label="Kaelen Thorne Portrait">
            <defs>
              <linearGradient id="${p}_bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#19284d"/>
                <stop offset="55%" stop-color="#0d152e"/>
                <stop offset="100%" stop-color="#050814"/>
              </linearGradient>
              <radialGradient id="${p}_aura" cx="50%" cy="40%" r="55%">
                <stop offset="0%" stop-color="#5d9eff" stop-opacity="0.35"/>
                <stop offset="58%" stop-color="#ff6b4a" stop-opacity="0.14"/>
                <stop offset="100%" stop-color="#050814" stop-opacity="0"/>
              </radialGradient>
              <linearGradient id="${p}_armor" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#4e699c"/>
                <stop offset="45%" stop-color="#223259"/>
                <stop offset="100%" stop-color="#0e162b"/>
              </linearGradient>
              <linearGradient id="${p}_hair" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#3a4c78"/>
                <stop offset="50%" stop-color="#1b2440"/>
                <stop offset="100%" stop-color="#0c1021"/>
              </linearGradient>
              <linearGradient id="${p}_skin" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#efcbb5"/>
                <stop offset="72%" stop-color="#d5ab92"/>
                <stop offset="100%" stop-color="#a87c65"/>
              </linearGradient>
            </defs>

            <rect width="220" height="280" fill="url(#${p}_bg)"/>
            <rect width="220" height="280" fill="url(#${p}_aura)"/>

            <!-- Winged Dragoon Crest Watermark -->
            <g opacity="0.25" stroke="#7cb4ff" fill="none">
              <path d="M110 26 L124 88 L110 190 L96 88 Z" stroke-width="1.2"/>
              <path d="M110 92 C76 74 44 74 24 94 C48 100 72 112 96 122" stroke-width="1.1"/>
              <path d="M110 92 C144 74 176 74 196 94 C172 100 148 112 124 122" stroke-width="1.1"/>
            </g>

            <!-- Sky Lance behind shoulder -->
            <g transform="translate(158, 18) rotate(18)">
              <rect x="8" y="48" width="6" height="210" fill="#2c3e66"/>
              <polygon points="11,-8 22,38 11,54 0,38" fill="#c7dcff" stroke="#ffffff" stroke-width="1"/>
              <polygon points="11,4 16,36 11,46 6,36" fill="#4f88ff"/>
            </g>

            <!-- Crimson Dragoon Cape / Scarf -->
            <path d="M26 210 C56 178 164 178 194 210 L204 280 L16 280 Z" fill="#6b1628"/>

            <!-- Dragonscale Breastplate & Winged Pauldrons -->
            <path d="M46 196 L84 164 L136 164 L174 196 L186 280 L34 280 Z" fill="url(#${p}_armor)" stroke="#7fa6db" stroke-width="1.2"/>
            <!-- Spiked Winged Pauldrons -->
            <path d="M18 188 L46 154 L88 166 L74 206 L34 212 Z" fill="url(#${p}_armor)" stroke="#b3d1ff" stroke-width="1.2"/>
            <path d="M202 188 L174 154 L132 166 L146 206 L186 212 Z" fill="url(#${p}_armor)" stroke="#b3d1ff" stroke-width="1.2"/>
            <path d="M30 184 L68 174 M190 184 L152 174" stroke="#e3b659" stroke-width="2"/>
            <!-- Armored Gorget -->
            <path d="M74 156 L110 190 L146 156 L140 188 L110 212 L80 188 Z" fill="#19284a" stroke="#9ec0f0" stroke-width="1.4"/>
            <polygon points="110,192 117,204 110,216 103,204" fill="#ff9e42" stroke="#ffe7a3" stroke-width="1.2"/>

            <!-- Neck -->
            <path d="M96 136 L96 168 L124 168 L124 136 Z" fill="url(#${p}_skin)"/>

            <!-- Angular Heroic Face -->
            <path d="M77 84 C77 58 143 58 143 84 L141 118 C139 131 124 148 110 152 C96 148 81 131 79 118 Z" fill="url(#${p}_skin)"/>
            <!-- Battle Scar on Cheek -->
            <path d="M123 114 L132 126" stroke="#b36b62" stroke-width="1.5" stroke-linecap="round"/>

            <!-- Piercing Amber Eyes -->
            <g>
              <path d="M85 103 L103 105 L95 108.5 L86 106.5 Z" fill="#ffffff"/>
              <path d="M135 103 L117 105 L125 108.5 L134 106.5 Z" fill="#ffffff"/>
              <circle cx="95" cy="105.4" r="3.4" fill="#e88a1e"/>
              <circle cx="125" cy="105.4" r="3.4" fill="#e88a1e"/>
              <circle cx="95" cy="105.8" r="1.9" fill="#ffd966"/>
              <circle cx="125" cy="105.8" r="1.9" fill="#ffd966"/>
              <circle cx="95" cy="105.2" r="1" fill="#1c1108"/>
              <circle cx="125" cy="105.2" r="1" fill="#1c1108"/>
              <circle cx="93.7" cy="104" r="1" fill="#ffffff"/>
              <circle cx="123.7" cy="104" r="1" fill="#ffffff"/>
              <path d="M84 102 L104 104.5 M136 102 L116 104.5" stroke="#11172b" stroke-width="2.1" stroke-linecap="round"/>
              <path d="M84 95 L104 99 M136 95 L116 99" stroke="#1f2a47" stroke-width="2" stroke-linecap="round"/>
            </g>

            <!-- Sharp Nose & Stoic Mouth -->
            <path d="M110 107 L108.5 121 L112 122" stroke="#a67962" stroke-width="1.3" fill="none"/>
            <path d="M100 133 L120 132" stroke="#8c5a4d" stroke-width="1.6" stroke-linecap="round"/>

            <!-- Jagged Raven-Indigo Hair & Dragoon Brow Circlet -->
            <path d="M62 114 C56 76 74 36 112 34 C150 34 166 72 158 114 L148 92 L138 106 L132 76 L116 98 L108 70 L94 98 L84 78 L72 108 Z"
                  fill="url(#${p}_hair)" stroke="#4c6496" stroke-width="0.9"/>
            <!-- Winged Brow Diadem -->
            <path d="M76 80 L94 70 L110 82 L126 70 L144 80 L134 86 L110 90 L86 86 Z" fill="url(#${p}_armor)" stroke="#bdd6ff" stroke-width="1.1"/>
            <polygon points="110,77 114,84 110,91 106,84" fill="#ff9e42"/>

            <!-- Embers / Sparks -->
            <g fill="#ffae66" opacity="0.85">
              <circle cx="48" cy="128" r="2"/>
              <circle cx="176" cy="116" r="1.8"/>
              <circle cx="52" cy="64" r="1.5"/>
            </g>
          </svg>
        `;
      }

      // Nyxia Solis — Classic Final Fantasy Black Mage homage!
      return `
        <svg viewBox="${viewBox}" class="hero-portrait-svg hero-nyxia mode-${mode}" role="img" aria-label="Nyxia Solis Portrait">
          <defs>
            <linearGradient id="${p}_bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#271854"/>
              <stop offset="55%" stop-color="#140c33"/>
              <stop offset="100%" stop-color="#070417"/>
            </linearGradient>
            <radialGradient id="${p}_aura" cx="50%" cy="44%" r="54%">
              <stop offset="0%" stop-color="#b975ff" stop-opacity="0.44"/>
              <stop offset="55%" stop-color="#4e26a8" stop-opacity="0.18"/>
              <stop offset="100%" stop-color="#070417" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="${p}_hat" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#3c2f87"/>
              <stop offset="55%" stop-color="#1c164d"/>
              <stop offset="100%" stop-color="#0b0824"/>
            </linearGradient>
            <linearGradient id="${p}_robe" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#2c2473"/>
              <stop offset="55%" stop-color="#171247"/>
              <stop offset="100%" stop-color="#0b0826"/>
            </linearGradient>
            <linearGradient id="${p}_gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fff4b8"/>
              <stop offset="50%" stop-color="#e3b146"/>
              <stop offset="100%" stop-color="#8a5b14"/>
            </linearGradient>
            <radialGradient id="${p}_eyeGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#ffffff"/>
              <stop offset="35%" stop-color="#ffe76e"/>
              <stop offset="75%" stop-color="#ff9d1c"/>
              <stop offset="100%" stop-color="#ff9d1c" stop-opacity="0"/>
            </radialGradient>
          </defs>

          <rect width="220" height="280" fill="url(#${p}_bg)"/>
          <rect width="220" height="280" fill="url(#${p}_aura)"/>

          <!-- Astral Eclipse & Constellation Ring -->
          <g opacity="0.34" stroke="#cfa3ff" fill="none">
            <circle cx="110" cy="126" r="76" stroke-width="1"/>
            <circle cx="110" cy="126" r="62" stroke-width="0.7" stroke-dasharray="2 5"/>
            <polygon points="110,56 168,160 52,160" stroke-width="0.8"/>
            <polygon points="110,196 168,92 52,92" stroke-width="0.8"/>
          </g>

          <!-- Arcane Robe & Star-Embroidered Mantle -->
          <path d="M24 280 L46 184 C68 164 152 164 174 184 L196 280 Z" fill="url(#${p}_robe)" stroke="#5b49b0" stroke-width="1.2"/>
          <!-- Gold Collar Ribbons & Scarf -->
          <path d="M62 174 Q110 202 158 174 L168 208 Q110 232 52 208 Z" fill="#44257d" stroke="url(#${p}_gold)" stroke-width="1.8"/>
          <path d="M110 212 L110 280" stroke="url(#${p}_gold)" stroke-width="2" stroke-dasharray="6 4"/>
          <polygon points="110,196 120,210 110,224 100,210" fill="#c77dff" stroke="#fff0b3" stroke-width="1.5"/>

          <!-- Shadowed Enigmatic Face beneath Hat Brim (Iconic FF Black Mage!) -->
          <ellipse cx="110" cy="134" rx="34" ry="38" fill="#070514" stroke="#2f2461" stroke-width="1.2"/>

          <!-- Twin Glowing Golden Eyes -->
          <g>
            <circle cx="96" cy="132" r="13" fill="url(#${p}_eyeGlow)" opacity="0.55"/>
            <circle cx="124" cy="132" r="13" fill="url(#${p}_eyeGlow)" opacity="0.55"/>
            <ellipse cx="96" cy="132" rx="5.2" ry="7" fill="#ffe66d"/>
            <ellipse cx="124" cy="132" rx="5.2" ry="7" fill="#ffe66d"/>
            <ellipse cx="95" cy="130" rx="2.1" ry="3" fill="#ffffff"/>
            <ellipse cx="123" cy="130" rx="2.1" ry="3" fill="#ffffff"/>
          </g>

          <!-- Dramatic Curved Wizard Hat -->
          <!-- Wide Brim -->
          <path d="M14 114 C46 92 174 92 206 114 C172 128 48 128 14 114 Z" fill="url(#${p}_hat)" stroke="url(#${p}_gold)" stroke-width="2"/>
          <!-- Sweeping Pointed Crown -->
          <path d="M52 106 C64 62 92 26 148 16 C172 12 184 26 176 40 C158 36 144 46 148 64 C152 80 162 94 168 106 Z"
                fill="url(#${p}_hat)" stroke="#7563c7" stroke-width="1.2"/>
          <!-- Hat Band & Golden Buckle -->
          <path d="M56 102 Q110 92 164 102 L168 112 Q110 102 52 112 Z" fill="#6f257a" stroke="url(#${p}_gold)" stroke-width="1.3"/>
          <rect x="98" y="95" width="24" height="16" rx="3" fill="none" stroke="url(#${p}_gold)" stroke-width="2.6"/>
          <rect x="105" y="99" width="10" height="8" rx="1.5" fill="#9c6eff"/>

          <!-- Floating Arcane Starlight Runes -->
          <g fill="#ffe899" opacity="0.92">
            <path d="M40 72 L43 79 L50 82 L43 85 L40 92 L37 85 L30 82 L37 79 Z"/>
            <path d="M180 144 L182 149 L187 151 L182 153 L180 158 L178 153 L173 151 L178 149 Z"/>
            <circle cx="174" cy="74" r="2.2" fill="#d39eff"/>
            <circle cx="48" cy="158" r="2" fill="#d39eff"/>
          </g>
        </svg>
      `;
    }
  };

  global.AetherUI = global.AetherUI || {};
  global.AetherUI.Art = Art;
})(window);
