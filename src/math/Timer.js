/**
 * Tracks elapsed time between animation frames.
 */
export default class Timer {
    constructor() {
        this.lastTime = 0;
        this.fps = 0;
    }

    tick(time) {
        const deltaTime = this.lastTime === 0 ? 0 : (time - this.lastTime) / 1000;
        this.lastTime = time;
        this.fps = deltaTime > 0 ? 1 / deltaTime : 0;

        return Math.min(deltaTime, 0.05);
    }
}
