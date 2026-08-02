/**
 * Represents a water valve at the top of the curtain.
 */
export default class Valve {
    constructor(x, y = 20, interval = 18) {
        this.x = x;
        this.y = y;
        this.enabled = true;
        this.interval = interval;
        this.lastDrop = 0;
    }

    shouldDrop(now) {
        if (!this.enabled) {
            return false;
        }

        if (now - this.lastDrop >= this.interval) {
            this.lastDrop = now;
            return true;
        }

        return false;
    }
}
