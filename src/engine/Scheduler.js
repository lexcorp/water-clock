/**
 * Converts a FrameBuffer scanline into valve states.
 */
export default class Scheduler {
    constructor(frameBuffer, { threshold = 20, rowInterval = 0.07 } = {}) {
        this.frameBuffer = frameBuffer;
        this.scanLine = 0;
        this.threshold = threshold;
        this.rowInterval = rowInterval;
        this.elapsed = 0;
    }

    /**
     * Advances the temporal read head of the curtain.
     *
     * Each FrameBuffer row is a time slice. The scheduler exposes one row at a
     * time to the valves; gravity turns those sequential emissions into the
     * vertical image seen in the falling water.
     */
    update(deltaTime) {
        this.elapsed += deltaTime;

        while (this.elapsed >= this.rowInterval) {
            this.elapsed -= this.rowInterval;
            this.advanceScanLine();
        }
    }

    /**
     * Reads the FrameBuffer from bottom to top.
     *
     * The first emitted drops fall farther before the whole image is visible,
     * so the bottom visual row must be emitted first while gravity stays normal.
     */
    getValveStates() {
        const sourceRow = this.getSourceRow();
        const states = [];

        for (let x = 0; x < this.frameBuffer.width; x++) {
            const intensity = this.frameBuffer.getPixel(x, sourceRow);
            states.push(intensity > this.threshold);
        }

        return states;
    }

    getSourceRow() {
        return this.frameBuffer.height - 1 - this.scanLine;
    }

    advanceScanLine() {
        this.scanLine++;

        if (this.scanLine >= this.frameBuffer.height) {
            this.scanLine = 0;
        }
    }

    setRowInterval(rowInterval) {
        this.rowInterval = Math.max(0.001, rowInterval);
        this.elapsed = Math.min(this.elapsed, this.rowInterval);
    }
}
