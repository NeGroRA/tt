// Modern look for the whole interface: video lists, sidebar, player, panels and search.
// Selectors rely on tag names only, because YouTube's class names are obfuscated and change often.

import { configRead, configChangeEmitter } from '../config.js';

const BACKGROUND = '#0b0c0f';
const ACCENTS = {
    coral: '255, 107, 74',
    blue: '88, 182, 255',
    lime: '185, 227, 75',
    violet: '176, 140, 255',
    pink: '255, 122, 182',
    gold: '255, 196, 77',
    mint: '94, 226, 178',
    white: '241, 241, 241'
};
const CONFIG_KEYS = ['enableModernTheme', 'enableModernThemeGlow', 'modernThemeAccent'];

const style = document.createElement('style');
let lastThumbnail = null;
let glowTimeout = null;

export function getAccent() {
    return ACCENTS[configRead('modernThemeAccent')] || ACCENTS.coral;
}

function buildCss() {
    const accent = getAccent();
    return `
    #container {
        background-color: ${BACKGROUND} !important;
        background-repeat: no-repeat;
    }

    /* The glow must never show up behind a video */
    body:not(.WEB_PAGE_TYPE_BROWSE) #container {
        background-image: none !important;
    }

    /* A faint accent glow keeps the search page from looking empty */
    body.WEB_PAGE_TYPE_SEARCH #container {
        background-image: radial-gradient(ellipse 60% 70% at 85% 0%, rgba(${accent}, 0.2), rgba(${accent}, 0)) !important;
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

    ytlr-guide-response.zylon-focus ytlr-guide-entry-renderer > div:first-child > div[class]:not([class=""]) {
        background-color: rgb(${accent}) !important;
    }

    /* The account label overlaps the search icon while the sidebar is closed */
    ytlr-guide-response:not(.zylon-focus) ytlr-guide-entry-renderer > yt-formatted-string {
        visibility: hidden !important;
    }

    /* The accent marks the focused control everywhere. YouTube already switches its text to a dark colour. */
    yt-button-container.zylon-focus,
    ytlr-button.zylon-focus,
    #container yt-keyboard-key.zylon-focus {
        background-color: rgb(${accent}) !important;
    }

    /* Panels: settings, menus, descriptions */
    ytlr-overlay-panel-renderer ytlr-compact-link-renderer {
        background-color: rgba(255, 255, 255, 0.06) !important;
    }

    yt-overlay-toast-renderer {
        background-color: #1a1d23 !important;
    }

    ytlr-overlay-panel-renderer > ytlr-animated-overlay > div:nth-of-type(2) {
        background-color: #14161b !important;
    }

    /* Player */
    ytlr-watch-default div[idomkey="shadow"] {
        background-color: rgba(0, 0, 0, 0) !important;
        background-image: linear-gradient(to bottom, rgba(6, 7, 9, 0) 0%, rgba(6, 7, 9, 0) 26%, rgba(6, 7, 9, 0.72) 58%, rgba(6, 7, 9, 0.97) 88%) !important;
    }

    /* The title sits right above the progress bar and grows upwards */
    ytlr-watch-metadata[idomkey="metadata"] {
        position: absolute !important;
        top: 26.625rem !important;
        transform: translateY(-100%);
    }

    ytlr-video-title-tray yt-formatted-string {
        font-weight: 800 !important;
        letter-spacing: -0.01em;
    }

    /* Progress bar */
    ytlr-progress-bar div[idomkey="slider"] {
        background-color: rgba(255, 255, 255, 0.22) !important;
    }

    ytlr-progress-bar div[idomkey="slider"] > div:nth-of-type(1) {
        background-color: rgba(255, 255, 255, 0.26) !important;
    }

    ytlr-progress-bar div[idomkey="slider"] > div:nth-of-type(2) {
        background-color: rgb(${accent}) !important;
        background-image: none !important;
        box-shadow: 0 0 1rem rgba(${accent}, 0.75);
    }

    ytlr-progress-bar span[idomkey="elapsedTime"],
    ytlr-progress-bar span[idomkey="duration"] {
        color: #f3f1ec !important;
        font-weight: 600 !important;
    }

    /* All buttons share one floating dock */
    ytlr-player-actions-container::before {
        content: "";
        position: absolute;
        top: -0.375rem;
        bottom: -0.375rem;
        left: -0.75rem;
        right: -0.75rem;
        border-radius: 2.5rem;
        background-color: rgba(24, 27, 34, 0.78);
        box-shadow: inset 0 0 0 0.0625rem rgba(255, 255, 255, 0.1), 0 0.75rem 2rem rgba(0, 0, 0, 0.45);
    }

    ytlr-player-actions-container > div {
        position: relative;
    }

    ytlr-player-actions-container > div:last-of-type > div,
    ytlr-player-actions-container yt-button-container:not(.zylon-focus) {
        background-color: rgba(0, 0, 0, 0) !important;
        box-shadow: none !important;
        border-color: rgba(0, 0, 0, 0) !important;
    }

    ytlr-player-actions-container yt-button-container.zylon-focus {
        box-shadow: 0 0 1.5rem rgba(${accent}, 0.55) !important;
    }

    /* Play stays the anchor of the dock even when another button is focused */
    ytlr-player-actions-container ytlr-button-renderer[idomkey="playPause"] yt-button-container:not(.zylon-focus) {
        background-color: rgba(255, 255, 255, 0.14) !important;
    }

    /* Search keyboard */
    yt-keyboard-key {
        border-radius: 0.5rem !important;
    }

    yt-keyboard-key-list yt-keyboard-key-container:not(.zylon-focus) > yt-keyboard-key:not(.zylon-focus) {
        background-color: rgba(255, 255, 255, 0.08) !important;
    }

    ytlr-search-container ytlr-text-box {
        background-color: rgba(255, 255, 255, 0.08) !important;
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
