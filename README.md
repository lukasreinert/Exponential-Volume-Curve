# Exponential Volume Curve
Applies a configurable exponential volume curve to YouTube, YouTube Music, Netflix, Prime Video and Disney+.

The curve changes how the player’s volume setting maps to the audio volume. Since perceived loudness does not change linearly with a slider, this can make quieter listening levels easier to select and adjust.

Each service has its own exponent, so you can tune the curve independently. Higher values make low slider settings quieter and shift more of the volume increase toward the upper end; a value of 1 gives a linear response. To customize a service, edit its value in SERVICE_EXPONENTS near the top of the script.

The script works in the background and does not add a settings menu.


## How to Install a User Script Manager

You’ll need a user script manager such as [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/).

A helpful guide on how to install one can be found on [Greasy Fork](https://greasyfork.org/en/help/installing-user-scripts).
That page also includes **direct links to install the appropriate browser extension** for Chrome, Firefox, Safari, Microsoft Edge, and other browsers.

I recommend installing **Tampermonkey**, but any compatible manager will work.


## Installation

### Recommended Method

Visit the script page on Greasy Fork and click **Install**:  
[https://greasyfork.org/en/scripts/555739](https://greasyfork.org/en/scripts/555739)

### Manual Installation

1. Open your user script manager (e.g., Tampermonkey).  
2. Create a new user script.  
3. Copy and paste the code from [`exponential_volume_curve.js`](https://raw.githubusercontent.com/lukasreinert/Exponential-Volume-Curve/refs/heads/main/exponential_volume_curve.js).  
4. Save the script and reload YouTube.
