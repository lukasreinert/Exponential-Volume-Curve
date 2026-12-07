// ==UserScript==
// @name         Exponential Volume Curve (Youtube, Youtube Music and Disney+)
// @namespace    https://www.tampermonkey.net/
// @version      1.3.0
// @description  Applies an exponential volume curve to Youtube, Youtube Music and Disney+.
// @author       Lukas Reinert
// @match        https://www.youtube.com/*
// @match        https://music.youtube.com/*
// @match        https://www.disneyplus.com/*
// @match        https://disneyplus.com/*
// @license      MIT
// @run-at       document-start
// @grant        none
// @sandbox      raw
// ==/UserScript==


(function() {
    'use strict';


    const EXPONENT = 2.5;
    const prototype = HTMLMediaElement.prototype;
    const marker = Symbol.for('streaming-volume-curve-patched');


    if (prototype[marker]) return;


    const original = Object.getOwnPropertyDescriptor(prototype, 'volume');
    if (!original || !original.get || !original.set || !original.configurable) return;


    const storedSliderValues = new WeakMap();


    function readYouTubeSliderValue() {
        const host = location.hostname;


        if (host !== 'youtube.com' && !host.endsWith('.youtube.com')) {
            return null;
        }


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


            const youtubeValue = readYouTubeSliderValue();
            const sliderValue = youtubeValue ?? inputValue;
            const appliedValue = Math.pow(sliderValue, EXPONENT);
            const result = original.set.call(this, appliedValue);


            storedSliderValues.set(this, sliderValue);


            const source = youtubeValue === null ? 'Media request' : 'Slider';


            console.log(
                `[Exponential Volume Curve] ${source}: ${(sliderValue * 100).toFixed(2)}% | Applied: ${(appliedValue * 100).toFixed(3)}%`
            );


            return result;
        }
    });
})();
