/**
 * Application controller that renders clock text into the engine Display.
 */
export default class ClockController {
    constructor(display) {
        this.display = display;
        this.intervalId = null;
        this.lastRenderedTime = null;
        this.active = false;
        this.startToken = 0;
    }

    /**
     * Starts real clock updates without changing Display, Scheduler or valves.
     */
    async start() {
        if (this.active || this.intervalId !== null) {
            return;
        }

        this.active = true;
        const token = ++this.startToken;
        await this.loadFont();

        if (!this.active || token !== this.startToken || this.intervalId !== null) {
            return;
        }

        this.update();
        this.intervalId = window.setInterval(() => {
            this.update();
        }, 1000);
    }

    stop() {
        this.active = false;
        this.startToken++;

        if (this.intervalId !== null) {
            window.clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    update() {
        const now = new Date();
        const formattedTime = this.formatTime(now);

        if (formattedTime === this.lastRenderedTime) {
            return;
        }

        this.lastRenderedTime = formattedTime;
        this.display.drawText(formattedTime);
    }

    formatTime(date) {
        const hours = String(date.getHours()).padStart(2, "0");
        const minutes = String(date.getMinutes()).padStart(2, "0");

        return `${hours}:${minutes}`;
    }

    async refresh() {
        await this.loadFont();
        this.lastRenderedTime = null;
        this.update();
    }

    async loadFont() {
        if (!document.fonts) {
            return;
        }

        const style = this.display.getTextStyle();
        await document.fonts.load(
            `${style.fontWeight} ${style.fontSize}px "${style.fontFamily}"`
        );
        await document.fonts.ready;
    }
}
