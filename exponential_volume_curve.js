// ==UserScript==
// @name         Exponential Volume Curve for Streaming Services
// @namespace    https://www.tampermonkey.net/
// @version      1.4.1
// @description  Applies a configurable exponential volume curve to YouTube, YouTube Music, Netflix, Prime Video and Disney+.
// @author       Lukas Reinert
// @match        https://www.youtube.com/*
// @match        https://music.youtube.com/*
// @match        https://www.netflix.com/*
// @match        https://www.amazon.de/gp/video/*
// @match        https://www.primevideo.com/*
// @match        https://www.disneyplus.com/*
// @license      MIT
// @run-at       document-start
// @grant        none
// @sandbox      raw
// ==/UserScript==

(function() {
    'use strict';

    const SERVICE_EXPONENTS = {
        youtube: 2.5,
        youtubeMusic: 1.4,
        netflix: 1.3,
        primeVideo: 2.5,
        disneyPlus: 2.5,
        default: 2.5
    };

    function getService() {
        const host = location.hostname;

        if (host === 'music.youtube.com') {
            return 'youtubeMusic';
        }

        if (host === 'youtube.com' || host.endsWith('.youtube.com')) {
            return 'youtube';
        }

        if (host === 'netflix.com' || host.endsWith('.netflix.com')) {
            return 'netflix';
        }

        if (
            host === 'primevideo.com' ||
            host.endsWith('.primevideo.com') ||
            host === 'amazon.de' ||
            host.endsWith('.amazon.de')
        ) {
            return 'primeVideo';
        }

        if (host === 'disneyplus.com' || host.endsWith('.disneyplus.com')) {
            return 'disneyPlus';
        }

        return 'default';
    }

    const service = getService();
    const exponent = SERVICE_EXPONENTS[service] ?? SERVICE_EXPONENTS.default;
    const prototype = HTMLMediaElement.prototype;
    const marker = Symbol.for('streaming-volume-curve-patched');

    if (prototype[marker]) return;

    const original = Object.getOwnPropertyDescriptor(prototype, 'volume');
    if (!original || !original.get || !original.set || !original.configurable) return;

    const storedSliderValues = new WeakMap();

    function readYouTubeSliderValue() {
        if (service !== 'youtube') return null;

        const player = document.getElementById('movie_player');
        if (!player || typeof player.getVolume !== 'function') return null;

        const percent = Number(player.getVolume());

        return Number.isFinite(percent) && percent >= 0 && percent <= 100
            ? percent / 100
            : null;
    }

    Object.defineProperty(prototype, marker, { value: true });

    Object.defineProperty(prototype, 'volume', {
        configurable: original.configurable,
        enumerable: original.enumerable,

        get() {
            const storedValue = storedSliderValues.get(this);

            if (storedValue !== undefined) return storedValue;

            const actual = original.get.call(this);
            return actual === 0 ? 0 : Math.pow(actual, 1 / exponent);
        },

        set(value) {
            let inputValue;

            try {
                inputValue = Number(value);
            } catch {
                return original.set.call(this, value);
            }

            if (!Number.isFinite(inputValue) || inputValue < 0 || inputValue > 1) {
                return original.set.call(this, value);
            }

            const youtubeValue = readYouTubeSliderValue();
            const sliderValue = youtubeValue ?? inputValue;
            const appliedValue = Math.pow(sliderValue, exponent);
            const result = original.set.call(this, appliedValue);

            storedSliderValues.set(this, sliderValue);

            const source = youtubeValue === null ? 'Media request' : 'Slider';

            console.debug(
                `[Exponential Volume Curve] ${service} | Exponent: ${exponent} | ${source}: ${(sliderValue * 100).toFixed(2)}% | Applied: ${(appliedValue * 100).toFixed(3)}%`
            );

            return result;
        }
    });
})();
