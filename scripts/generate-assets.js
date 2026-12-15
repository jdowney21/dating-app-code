const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const OUT = path.join(__dirname, '..', 'assets');
const ILL = path.join(OUT, 'illustrations');

// ─── SVG Designs ────────────────────────────────────────────────────────────

const ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FF5E78"/>
      <stop offset="100%" stop-color="#FF9A3C"/>
    </linearGradient>
    <linearGradient id="shine" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="rgba(255,255,255,0.25)"/>
      <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
    </linearGradient>
  </defs>
  <!-- Background -->
  <rect width="1024" height="1024" rx="220" fill="url(#bg)"/>
  <rect width="1024" height="512" rx="220" fill="url(#shine)"/>
  <!-- Heart path -->
  <path d="M512 780 C512 780 200 580 200 370 C200 270 280 200 370 200 C430 200 480 230 512 270 C544 230 594 200 654 200 C744 200 824 270 824 370 C824 580 512 780 512 780Z"
        fill="white" opacity="0.95"/>
  <!-- Play triangle inside heart -->
  <polygon points="440,370 440,530 610,450" fill="#FF5E78"/>
  <!-- Small sparkles -->
  <circle cx="210" cy="200" r="18" fill="white" opacity="0.6"/>
  <circle cx="820" cy="180" r="12" fill="white" opacity="0.4"/>
  <circle cx="840" cy="820" r="15" fill="white" opacity="0.5"/>
  <circle cx="180" cy="830" r="10" fill="white" opacity="0.35"/>
</svg>`;

const SPLASH_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="1284" height="2778" viewBox="0 0 1284 2778">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF5F6"/>
      <stop offset="100%" stop-color="#FFF8F2"/>
    </linearGradient>
    <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FF5E78"/>
      <stop offset="100%" stop-color="#FF9A3C"/>
    </linearGradient>
  </defs>
  <rect width="1284" height="2778" fill="url(#bg)"/>
  <!-- Soft background blobs -->
  <circle cx="200" cy="400" r="300" fill="#FF5E78" opacity="0.06"/>
  <circle cx="1100" cy="2400" r="350" fill="#FF9A3C" opacity="0.06"/>
  <circle cx="1150" cy="600" r="200" fill="#FF5E78" opacity="0.04"/>
  <!-- Mini icon above text -->
  <g transform="translate(542,1080)">
    <rect width="200" height="200" rx="44" fill="url(#logoGrad)"/>
    <path d="M100 170 C100 170 30 125 30 72 C30 48 50 30 72 30 C86 30 98 37 100 48 C102 37 114 30 128 30 C150 30 170 48 170 72 C170 125 100 170 100 170Z" fill="white"/>
    <polygon points="82,72 82,115 122,93" fill="#FF5E78"/>
  </g>
  <!-- Flick wordmark -->
  <text x="642" y="1380" font-family="Arial Rounded MT Bold, Arial, sans-serif"
        font-size="200" font-weight="800" fill="url(#logoGrad)"
        text-anchor="middle" letter-spacing="-4">Flick</text>
  <!-- Tagline -->
  <text x="642" y="1460" font-family="Arial, sans-serif"
        font-size="58" fill="#FF9A3C" text-anchor="middle" opacity="0.85"
        letter-spacing="6">find your people</text>
  <!-- Bottom dots (loading indicator style) -->
  <circle cx="572" cy="1580" r="16" fill="#FF5E78" opacity="0.4"/>
  <circle cx="642" cy="1580" r="22" fill="#FF5E78" opacity="0.9"/>
  <circle cx="712" cy="1580" r="16" fill="#FF5E78" opacity="0.4"/>
</svg>`;

const EMPTY_MATCHES_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="500" viewBox="0 0 600 500">
  <defs>
    <linearGradient id="boxGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FF5E78"/>
      <stop offset="100%" stop-color="#FF9A3C"/>
    </linearGradient>
  </defs>
  <!-- Ground shadow -->
  <ellipse cx="300" cy="420" rx="160" ry="20" fill="#FF5E78" opacity="0.12"/>
  <!-- Mailbox post -->
  <rect x="270" y="310" width="60" height="120" rx="8" fill="#FF5E78" opacity="0.5"/>
  <!-- Mailbox body -->
  <rect x="140" y="180" width="320" height="180" rx="20" fill="url(#boxGrad)"/>
  <!-- Mailbox top dome -->
  <ellipse cx="300" cy="180" rx="160" ry="50" fill="#FF5E78"/>
  <!-- Mailbox door -->
  <rect x="170" y="220" width="180" height="100" rx="12" fill="white" opacity="0.2"/>
  <!-- Flag -->
  <rect x="440" y="160" width="12" height="100" rx="4" fill="#1A1A2E" opacity="0.3"/>
  <rect x="452" y="160" width="60" height="40" rx="6" fill="url(#boxGrad)" opacity="0.9"/>
  <!-- Heart on mailbox -->
  <path d="M300 260 C300 260 270 240 270 222 C270 212 278 205 287 205 C293 205 298 208 300 213 C302 208 307 205 313 205 C322 205 330 212 330 222 C330 240 300 260 300 260Z"
        fill="white" opacity="0.9"/>
  <!-- Floating hearts -->
  <path d="M120 120 C120 120 102 108 102 97 C102 91 107 87 112 87 C115 87 118 89 120 92 C122 89 125 87 128 87 C133 87 138 91 138 97 C138 108 120 120 120 120Z"
        fill="#FF5E78" opacity="0.4"/>
  <path d="M480 80 C480 80 465 70 465 61 C465 56 469 52 473 52 C476 52 478 54 480 56 C482 54 484 52 487 52 C491 52 495 56 495 61 C495 70 480 80 480 80Z"
        fill="#FF9A3C" opacity="0.5"/>
  <!-- Paper airplane -->
  <polygon points="520,140 440,170 470,185 490,220" fill="#FF5E78" opacity="0.35"/>
  <polygon points="520,140 470,185 510,175" fill="#FF9A3C" opacity="0.5"/>
  <!-- Sparkles -->
  <text x="80" y="220" font-size="28" opacity="0.5">✦</text>
  <text x="490" y="280" font-size="20" opacity="0.4">✦</text>
  <text x="380" y="100" font-size="16" opacity="0.35">✦</text>
</svg>`;

const AVATAR_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
  <defs>
    <linearGradient id="avatarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFB3BE"/>
      <stop offset="100%" stop-color="#FFD4A3"/>
    </linearGradient>
    <clipPath id="circle">
      <circle cx="200" cy="200" r="200"/>
    </clipPath>
  </defs>
  <circle cx="200" cy="200" r="200" fill="url(#avatarGrad)"/>
  <!-- Head -->
  <circle cx="200" cy="155" r="72" fill="white" opacity="0.75"/>
  <!-- Body -->
  <ellipse cx="200" cy="340" rx="110" ry="80" fill="white" opacity="0.75"/>
  <!-- Tiny heart -->
  <path d="M200 175 C200 175 188 167 188 160 C188 155 192 152 196 152 C198 152 199 153 200 155 C201 153 202 152 204 152 C208 152 212 155 212 160 C212 167 200 175 200 175Z"
        fill="#FF5E78" opacity="0.6"/>
</svg>`;

const COACH_HEADER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="320" viewBox="0 0 800 320">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF0F2"/>
      <stop offset="100%" stop-color="#FFF8F0"/>
    </linearGradient>
    <linearGradient id="bubbleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FF5E78"/>
      <stop offset="100%" stop-color="#FF9A3C"/>
    </linearGradient>
  </defs>
  <rect width="800" height="320" fill="url(#bgGrad)"/>
  <!-- Soft blobs -->
  <circle cx="50" cy="50" r="120" fill="#FF5E78" opacity="0.06"/>
  <circle cx="750" cy="270" r="140" fill="#FF9A3C" opacity="0.06"/>
  <!-- Main speech bubble -->
  <rect x="260" y="60" width="280" height="160" rx="30" fill="url(#bubbleGrad)"/>
  <polygon points="340,220 310,270 380,220" fill="#FF9A3C"/>
  <!-- Icons inside bubble -->
  <!-- Heart -->
  <path d="M340 130 C340 130 318 116 318 102 C318 93 325 87 333 87 C337 87 340 90 340 90 C340 90 343 87 347 87 C355 87 362 93 362 102 C362 116 340 130 340 130Z"
        fill="white" opacity="0.95"/>
  <!-- Shield -->
  <path d="M390 88 L390 115 C390 125 400 132 400 132 C400 132 410 125 410 115 L410 88 Z"
        fill="white" opacity="0.9"/>
  <path d="M397 107 L403 113 L413 100" stroke="white" stroke-width="3" fill="none" opacity="0.5"/>
  <!-- Sparkle star -->
  <text x="430" y="125" font-size="32" fill="white" opacity="0.9">✦</text>
  <!-- Floating mini bubbles -->
  <circle cx="190" cy="120" r="36" fill="#FF5E78" opacity="0.15"/>
  <circle cx="170" cy="185" r="22" fill="#FF9A3C" opacity="0.18"/>
  <circle cx="620" cy="100" r="30" fill="#FF5E78" opacity="0.12"/>
  <circle cx="650" cy="165" r="18" fill="#FF9A3C" opacity="0.15"/>
  <!-- Sparkle dots -->
  <text x="100" y="80" font-size="22" fill="#FF5E78" opacity="0.5">✦</text>
  <text x="680" y="220" font-size="18" fill="#FF9A3C" opacity="0.4">✦</text>
  <text x="720" y="80" font-size="14" fill="#FF5E78" opacity="0.35">✦</text>
  <text x="60" y="260" font-size="16" fill="#FF9A3C" opacity="0.3">✦</text>
</svg>`;

// ─── Generate PNGs ──────────────────────────────────────────────────────────

async function generate() {
  console.log('Generating Flick assets...');

  await sharp(Buffer.from(ICON_SVG)).resize(1024, 1024).png().toFile(path.join(OUT, 'icon.png'));
  console.log('✓ icon.png');

  await sharp(Buffer.from(ICON_SVG)).resize(1024, 1024).png().toFile(path.join(OUT, 'adaptive-icon.png'));
  console.log('✓ adaptive-icon.png');

  await sharp(Buffer.from(SPLASH_SVG)).resize(1284, 2778).png().toFile(path.join(OUT, 'splash-icon.png'));
  console.log('✓ splash-icon.png');

  await sharp(Buffer.from(ICON_SVG)).resize(196, 196).png().toFile(path.join(OUT, 'favicon.png'));
  console.log('✓ favicon.png');

  await sharp(Buffer.from(EMPTY_MATCHES_SVG)).resize(600, 500).png().toFile(path.join(ILL, 'empty-matches.png'));
  console.log('✓ illustrations/empty-matches.png');

  await sharp(Buffer.from(AVATAR_SVG)).resize(400, 400).png().toFile(path.join(ILL, 'avatar-placeholder.png'));
  console.log('✓ illustrations/avatar-placeholder.png');

  await sharp(Buffer.from(COACH_HEADER_SVG)).resize(800, 320).png().toFile(path.join(ILL, 'coach-header.png'));
  console.log('✓ illustrations/coach-header.png');

  console.log('\nAll assets generated successfully!');
}

generate().catch(console.error);
