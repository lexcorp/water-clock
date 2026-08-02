/**
 * Application controller that renders an image into the engine Display.
 */
export default class ImageController {
    constructor(display, source, options = {}) {
        this.display = display;
        this.source = source;
        this.options = options;
    }

    async start() {
        await this.display.drawImage(this.source, this.options);
    }

    stop() {}
}
