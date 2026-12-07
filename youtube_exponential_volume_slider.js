// ==UserScript==
// @name         YouTube Exponential Volume Slider
// @namespace    https://www.tampermonkey.net/
// @version      1.2.0
// @description  Applies an exponential volume curve to YouTube and YouTube Music.
// @author       Lukas Reinert
// @icon         https://www.youtube.com/img/favicon.ico
// @match        https://www.youtube.com/*
// @match        https://music.youtube.com/*
// @license      MIT
// @run-at       document-start
// @grant        none
// @sandbox      raw
// ==/UserScript==

(function() {
    'use strict';

    const EXPONENT = 2.5;
    const prototype = HTMLMediaElement.prototype;
    const marker = Symbol.for('youtube-volume-slider-curve-patched');

    if (prototype[marker]) return;

    const original = Object.getOwnPropertyDescriptor(prototype, 'volume');
    if (!original || !original.get || !original.set || !original.configurable) return;

    const storedSliderValues = new WeakMap();

    function readSliderValue() {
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
            return actual === 0
                ? 0
                : Math.pow(actual, 1 / EXPONENT);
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

            const sliderValue = readSliderValue() ?? inputValue;
            const appliedValue = Math.pow(sliderValue, EXPONENT);
            const result = original.set.call(this, appliedValue);

            storedSliderValues.set(this, sliderValue);

            console.log(
                `[YouTube Exponential Volume Slider] Slider: ${(sliderValue * 100).toFixed(2)}% | Media: ${(appliedValue * 100).toFixed(3)}%`
            );

            return result;
        }
    });
})();
