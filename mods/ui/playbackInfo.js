// Optional panel with technical details of the current video and the codecs this device supports.

import { configRead } from '../config.js';
import { t } from 'i18next';

const CODEC_NAMES = { av01: 'AV1', vp9: 'VP9', vp09: 'VP9', avc1: 'H.264', opus: 'Opus', mp4a: 'AAC', 'ac-3': 'Dolby Digital', 'ec-3': 'Dolby Digital Plus' };
const SUPPORT_TESTS = [
    ['AV1', 'video/mp4; codecs="av01.0.08M.08"'],
    ['VP9', 'video/webm; codecs="vp9"'],
    ['VP9 HDR', 'video/webm; codecs="vp09.02.51.10.01.09.16.09.00"'],
    ['H.264', 'video/mp4; codecs="avc1.640028"'],
    ['Opus', 'audio/webm; codecs="opus"'],
    ['Dolby Digital Plus', 'audio/mp4; codecs="ec-3"']
];

let panel = null;
let support = null;

function getSupport() {
    if (support === null) {
        support = SUPPORT_TESTS.map(([name, type]) => {
            let supported = false;
            try {
                supported = window.MediaSource.isTypeSupported(type);
            } catch (e) { }
            return `${supported ? '✓' : '✗'} ${name}`;
        });
    }
    return support;
}

function nameCodec(codec) {
    const key = Object.keys(CODEC_NAMES).find(prefix => codec.trim().startsWith(prefix));
    return key ? CODEC_NAMES[key] : codec.trim();
}

function getLines() {
    const player = document.querySelector('.html5-video-player');
    const video = document.querySelector('video');
    let stats = {};
    try {
        stats = player.getStatsForNerds() || {};
    } catch (e) { }

    const label = key => t(`player.info.${key}`);
    const lines = [];
    if (stats.codecs) {
        const [picture, sound] = stats.codecs.split(' / ');
        lines.push(`${label('video')}: ${nameCodec(picture)}`);
        if (sound) lines.push(`${label('audio')}: ${nameCodec(sound)}`);
    }
    lines.push(`${label('quality')}: ${stats.resolution ? stats.resolution.split(' / ')[0] : `${video.videoWidth}x${video.videoHeight}`}`);
    if (stats.color) lines.push(`${label('color')}: ${/smpte2084|arib-std-b67/.test(stats.color) ? 'HDR' : 'SDR'}`);
    if (video.getVideoPlaybackQuality) {
        const quality = video.getVideoPlaybackQuality();
        lines.push(`${label('dropped')}: ${quality.droppedVideoFrames} / ${quality.totalVideoFrames}`);
    }
    if (stats.buffer_health_seconds) lines.push(`${label('buffer')}: ${stats.buffer_health_seconds}`);
    return [...lines, '', `${label('supported')}:`, ...getSupport()];
}

function update() {
    const visible = configRead('extraPlaybackInfo') && document.body && document.body.classList.contains('WEB_PAGE_TYPE_WATCH') && document.querySelector('video');
    if (!visible) {
        if (panel) panel.style.display = 'none';
        return;
    }
    if (!panel) {
        panel = document.createElement('div');
        panel.id = 'tizentube-playback-info';
        panel.style.cssText = 'position: fixed; top: 2rem; right: 2rem; z-index: 99999; padding: 1rem 1.25rem; border-radius: 1rem; background-color: rgba(20, 22, 27, 0.85); color: #f3f1ec; font-size: 1rem; line-height: 1.5; white-space: pre; pointer-events: none;';
        document.body.appendChild(panel);
    }
    panel.style.display = 'block';
    panel.textContent = getLines().join('\n');
}

setInterval(update, 1000);
