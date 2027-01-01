// Small optional extras. Each one has its own switch and is off by default.

import { configRead, configChangeEmitter } from '../config.js';
import { getAccent } from './modernTheme.js';

const CSS = {
    extraFocusMode: () => `
        ytlr-section-list-renderer.zylon-focus ytlr-tile-renderer { transition: opacity 0.16s ease-out; }
        ytlr-section-list-renderer.zylon-focus ytlr-tile-renderer:not(.zylon-focus) { opacity: 0.45; }`,
    extraCalmThumbnails: () => `
        ytlr-tile-renderer:not(.zylon-focus) ytlr-thumbnail-details { filter: grayscale(1); }`,
    extraHideLogo: () => `
        ytlr-logo-entity { visibility: hidden !important; }`,
    extraThickRing: () => `
        #container ytlr-tile-renderer.zylon-focus ytlr-tile-header-renderer::after {
            border-width: 0.375rem !important;
            border-color: rgb(${getAccent()}) !important;
        }`,
    extraHidePlayerTitle: () => `
        ytlr-watch-metadata { visibility: hidden !important; }`,
    extraNightFilter: () => `
        body::after {
            content: "";
            position: fixed;
            top: 0;
            right: 0;
            bottom: 0;
            left: 0;
            z-index: 100000;
            pointer-events: none;
            background-color: rgba(255, 120, 20, 0.16);
        }`,
    extraSquareThumbs: () => `
        ytlr-tile-header-renderer div, ytlr-tile-header-renderer ytlr-thumbnail-details { border-radius: 0 !important; }
        #container ytlr-tile-renderer.zylon-focus ytlr-tile-header-renderer::after { border-radius: 0.25rem !important; }`,
    extraHideDurations: () => `
        ytlr-thumbnail-overlay-time-status-renderer { visibility: hidden !important; }`,
    extraTitlesOnly: () => `
        ytlr-tile-metadata-renderer ytlr-line { visibility: hidden !important; }`,
    extraHideShelfTitles: () => `
        ytlr-shelf-header { visibility: hidden !important; }`,
    extraHideSearchBar: () => `
        ytlr-search-bar:not(.zylon-focus) { opacity: 0 !important; }`,
    extraDimSidebar: () => `
        ytlr-guide-response:not(.zylon-focus) ytlr-guide-entry-renderer { opacity: 0.35; }`,
    extraBiggerFocus: () => `
        body ytlr-tile-renderer.zylon-focus ytlr-tile-header-renderer { transform: scale(1.055); }`,
    extraVividThumbs: () => `
        ytlr-thumbnail-details { filter: saturate(1.35) contrast(1.06); }`,
    extraAccentTitles: () => `
        #container ytlr-tile-renderer.zylon-focus ytlr-tile-metadata-renderer > div:first-child yt-formatted-string { color: rgb(${getAccent()}) !important; }`,
    extraAccentBackground: () => `
        body.WEB_PAGE_TYPE_BROWSE #container {
            background-image: radial-gradient(ellipse 68% 74% at 78% 0%, rgba(${getAccent()}, 0.3), rgba(${getAccent()}, 0)) !important;
        }`,
    extraHideToasts: () => `
        yt-toast-stage { visibility: hidden !important; }`,
    extraHideRelated: () => `
        ytlr-watch-default ytlr-pivot:not(.zylon-focus) { opacity: 0 !important; }`,
    extraThickProgress: () => `
        #container ytlr-progress-bar div[idomkey="slider"] { height: 0.75rem !important; }`,
    extraNoGradient: () => `
        #container ytlr-watch-default div[idomkey="shadow"] { background-image: none !important; }`,
    extraClearDock: () => `
        body ytlr-player-actions-container::before { background-color: rgba(24, 27, 34, 0.35); }`,
    extraHideTimes: () => `
        ytlr-progress-bar span[idomkey="elapsedTime"], ytlr-progress-bar span[idomkey="duration"] { visibility: hidden !important; }`,
    extraVividVideo: () => `
        body.WEB_PAGE_TYPE_WATCH video { filter: saturate(1.25) contrast(1.05); }`,
    extraDarkScreen: () => `
        body::before {
            content: "";
            position: fixed;
            top: 0;
            right: 0;
            bottom: 0;
            left: 0;
            z-index: 100000;
            pointer-events: none;
            background-color: rgba(0, 0, 0, 0.35);
        }`,
    extraPerformanceMode: () => `
        body #container { background-image: none !important; }
        body ytlr-tile-header-renderer, body ytlr-tile-renderer { transition: none !important; }
        body ytlr-tile-renderer.zylon-focus ytlr-tile-header-renderer { transform: none !important; }
        body ytlr-player-actions-container::before,
        body ytlr-player-actions-container yt-button-container.zylon-focus,
        body ytlr-progress-bar div[idomkey="slider"] > div { box-shadow: none !important; }`
};

const style = document.createElement('style');
const QUIET_FACTOR = 0.5;

let loopedVideo = null;
let quietVideo = null;
let normalVolume = 1;

function applyStyles() {
    let css = Object.keys(CSS).filter(key => configRead(key)).map(key => CSS[key]()).join('\n');
    const zoom = Number(configRead('extraZoom')) / 100;
    const mirror = configRead('extraMirrorVideo');
    if (zoom > 1 || mirror) css += `\nbody.WEB_PAGE_TYPE_WATCH video { transform: scale(${mirror ? -zoom : zoom}, ${zoom}) !important; }`;
    style.textContent = css;
}

function applyLoop() {
    const video = document.querySelector('video');
    if (configRead('extraLoop')) {
        if (video && !video.loop) {
            video.loop = true;
            loopedVideo = video;
        }
    } else if (loopedVideo) {
        loopedVideo.loop = false;
        loopedVideo = null;
    }
}

function applyQuietMode() {
    const video = document.querySelector('video');
    if (configRead('extraQuietMode')) {
        if (!video) return;
        if (quietVideo !== video) {
            normalVolume = video.volume;
            quietVideo = video;
        }
        const target = normalVolume * QUIET_FACTOR;
        if (Math.abs(video.volume - target) > 0.01) video.volume = target;
    } else if (quietVideo) {
        quietVideo.volume = normalVolume;
        quietVideo = null;
    }
}

function init() {
    const existingStyle = document.querySelector('style[nonce]');
    if (existingStyle) style.setAttribute('nonce', existingStyle.nonce || existingStyle.getAttribute('nonce'));
    document.head.appendChild(style);
    applyStyles();

    // YouTube can replace or reset the video element, so these are checked regularly.
    setInterval(() => {
        applyLoop();
        applyQuietMode();
    }, 1000);
    configChangeEmitter.addEventListener('configChange', (event) => {
        if (event.detail.key === 'extraLoop') applyLoop();
        else if (event.detail.key === 'extraQuietMode') applyQuietMode();
        else if (event.detail.key.startsWith('extra') || event.detail.key === 'modernThemeAccent') applyStyles();
    });
}

if (document.head && document.readyState !== 'loading') {
    init();
} else {
    document.addEventListener('DOMContentLoaded', init);
}
