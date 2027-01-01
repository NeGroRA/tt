// Modern look for the browse screens (home, music, subscriptions...).
// Selectors rely on tag names only, because YouTube's class names are obfuscated and change often.

import { configRead, configChangeEmitter } from '../config.js';

const BACKGROUND = '#0b0c0f';
const ACCENTS = {
    coral: '255, 107, 74',
    blue: '88, 182, 255',
    lime: '185, 227, 75'
};
const CONFIG_KEYS = ['enableModernTheme', 'enableModernThemeGlow', 'modernThemeAccent'];

const style = document.createElement('style');
let lastThumbnail = null;
let glowTimeout = null;

function buildCss() {
    const accent = ACCENTS[configRead('modernThemeAccent')] || ACCENTS.coral;
    return `
    #container {
        background-color: ${BACKGROUND} !important;
        background-repeat: no-repeat;
    }

    /* The glow must never show up behind a video */
    body:not(.WEB_PAGE_TYPE_BROWSE) #container {
        background-image: none !important;
    }

    ytlr-guide-response > div:not(:last-child) {
        background-color: ${BACKGROUND} !important;
    }

    /* Selected sidebar entry. YouTube stretches this element into the focus bar while the sidebar is open. */
    ytlr-guide-response:not(.zylon-focus) ytlr-guide-entry-renderer > div:first-child > div[class]:not([class=""]) {
        background-color: rgba(${accent}, 0.24) !important;
        border-radius: 0.75rem !important;
        transform: none !important;
        width: 3.5rem !important;
    }

    /* Focused video: slimmer ring, detached from the thumbnail */
    ytlr-tile-header-renderer {
        transition: transform 0.16s ease-out;
    }

    ytlr-tile-renderer.zylon-focus ytlr-tile-header-renderer {
        transform: scale(1.03);
    }

    ytlr-tile-renderer.zylon-focus ytlr-tile-header-renderer::after {
        border-width: 0.2rem !important;
    }

    ytlr-thumbnail-overlay-time-status-renderer > span {
        border-radius: 0.375rem !important;
    }

    ytlr-shelf-header yt-formatted-string {
        color: #f3f1ec !important;
    }

    ytlr-search-bar:not(.zylon-focus) ytlr-text-box {
        background-color: rgba(255, 255, 255, 0.08) !important;
    }
`;
}

function setGlow(rgb) {
    const container = document.getElementById('container');
    if (!container) return;
    container.style.backgroundImage = rgb
        ? `radial-gradient(ellipse 68% 74% at 78% 0%, rgba(${rgb.join(', ')}, 0.6), rgba(${rgb.join(', ')}, 0))`
        : '';
}

// Keeps the hue of the thumbnail, but at a brightness that leaves white text readable.
function normalize(r, g, b) {
    const max = Math.max(r, g, b, 1);
    const scale = Math.min(110 / max, 3);
    return [r, g, b].map(channel => Math.round(channel * scale));
}

function updateGlow() {
    if (!configRead('enableModernTheme') || !configRead('enableModernThemeGlow')) return;

    const thumbnail = document.querySelector('ytlr-tile-renderer.zylon-focus ytlr-thumbnail-details');
    const match = thumbnail && /url\(["']?([^"')]+)/.exec(thumbnail.style.backgroundImage);
    if (!match || match[1] === lastThumbnail) return;

    const url = match[1];
    lastThumbnail = url;

    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => {
        if (url !== lastThumbnail) return;
        try {
            const canvas = document.createElement('canvas');
            canvas.width = canvas.height = 1;
            const context = canvas.getContext('2d');
            context.drawImage(image, 0, 0, 1, 1);
            const pixel = context.getImageData(0, 0, 1, 1).data;
            setGlow(normalize(pixel[0], pixel[1], pixel[2]));
        } catch (e) {
            // No canvas support (or a tainted image): keep the plain background.
            setGlow(null);
        }
    };
    image.src = url;
}

function scheduleGlow() {
    // Wait until the user stops moving, so that holding an arrow key stays cheap.
    clearTimeout(glowTimeout);
    glowTimeout = setTimeout(() => {
        updateGlow();
        // Opening another page takes a moment to load its first thumbnails.
        glowTimeout = setTimeout(updateGlow, 1500);
    }, 250);
}

function applyTheme() {
    const enabled = configRead('enableModernTheme');
    style.textContent = enabled ? buildCss() : '';
    if (!enabled || !configRead('enableModernThemeGlow')) {
        lastThumbnail = null;
        setGlow(null);
    } else {
        scheduleGlow();
    }
}

function init() {
    const existingStyle = document.querySelector('style[nonce]');
    if (existingStyle) style.setAttribute('nonce', existingStyle.nonce || existingStyle.getAttribute('nonce'));
    document.head.appendChild(style);
    applyTheme();

    document.addEventListener('keyup', scheduleGlow, true);
    configChangeEmitter.addEventListener('configChange', (event) => {
        if (CONFIG_KEYS.includes(event.detail.key)) applyTheme();
    });
}

if (document.head && document.readyState !== 'loading') {
    init();
} else {
    document.addEventListener('DOMContentLoaded', init);
}
