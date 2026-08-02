/**
 * Application controller that renders static text into the engine Display.
 */
export default class TextController {
    constructor(display, text, style) {
        this.display = display;
        this.text = text;
        this.style = style;
    }

    async start() {
        await this.loadFont();
        this.display.drawText(this.text, this.style);
    }

    stop() {}

    setText(text) {
        this.text = text;
        this.display.drawText(this.text, this.style);
    }

    async refresh() {
        await this.loadFont();
        this.display.drawText(this.text, this.style);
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
