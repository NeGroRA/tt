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
    extraPerformanceMode: () => `
        body #container { background-image: none !important; }
        body ytlr-tile-header-renderer, body ytlr-tile-renderer { transition: none !important; }
        body ytlr-tile-renderer.zylon-focus ytlr-tile-header-renderer { transform: none !important; }
        body ytlr-player-actions-container::before,
        body ytlr-player-actions-container yt-button-container.zylon-focus,
        body ytlr-progress-bar div[idomkey="slider"] > div { box-shadow: none !important; }`
};

const style = document.createElement('style');
let loopedVideo = null;

function applyStyles() {
    let css = Object.keys(CSS).filter(key => configRead(key)).map(key => CSS[key]()).join('\n');
    const zoom = Number(configRead('extraZoom'));
    if (zoom > 100) css += `\nbody.WEB_PAGE_TYPE_WATCH video { transform: scale(${zoom / 100}) !important; }`;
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

function init() {
    const existingStyle = document.querySelector('style[nonce]');
    if (existingStyle) style.setAttribute('nonce', existingStyle.nonce || existingStyle.getAttribute('nonce'));
    document.head.appendChild(style);
    applyStyles();

    // YouTube can replace the video element, so the loop flag is checked regularly.
    setInterval(applyLoop, 1000);
    configChangeEmitter.addEventListener('configChange', (event) => {
        if (event.detail.key === 'extraLoop') applyLoop();
        else if (event.detail.key.startsWith('extra') || event.detail.key === 'modernThemeAccent') applyStyles();
    });
}

if (document.head && document.readyState !== 'loading') {
    init();
} else {
    document.addEventListener('DOMContentLoaded', init);
}
