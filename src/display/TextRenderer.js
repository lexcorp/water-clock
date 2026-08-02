import RasterCapture from "./RasterCapture.js";

/**
 * Draws text into a Display using a hidden Canvas 2D surface.
 */
export default class TextRenderer {
    constructor(display, supersampling = 8) {
        this.display = display;
        this.supersampling = supersampling;
        this.rasterCapture = new RasterCapture();
    }

    drawText(text, style) {
        const { canvas, context, frameBuffer } = this.display;
        const scale = this.supersampling;
        this.validate(canvas, context, frameBuffer, scale);

        canvas.width = frameBuffer.width * scale;
        canvas.height = frameBuffer.height * scale;

        context.fillStyle = "black";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.fillStyle = "white";
        this.drawStyledText(context, text, style, canvas.width, canvas.height);

        return this.captureToFrameBuffer();
    }

    captureToFrameBuffer() {
        const { canvas, context, frameBuffer } = this.display;
        return this.rasterCapture.capture({
            canvas,
            context,
            frameBuffer,
            supersampling: this.supersampling,
        });
    }

    drawStyledText(context, text, style, canvasWidth, canvasHeight) {
        const fittedStyle = this.createFittedStyle(context, text, style, canvasWidth, canvasHeight);

        context.save();
        context.translate(
            canvasWidth / 2 + fittedStyle.offsetX,
            canvasHeight / 2 + fittedStyle.offsetY
        );
        context.scale(fittedStyle.horizontalScale, fittedStyle.verticalScale);
        context.font = this.createFont(fittedStyle);
        context.textAlign = "left";
        context.textBaseline = fittedStyle.baseline;

        this.drawCharacters(context, text, fittedStyle);
        context.restore();
    }

    drawCharacters(context, text, style) {
        const characterWidths = this.measureCharacters(context, text);
        const totalWidth = this.measureTextWidth(characterWidths, style.letterSpacing);
        let cursorX = this.getStartX(totalWidth, style.alignment);

        for (let i = 0; i < text.length; i++) {
            context.fillText(text[i], cursorX, 0);
            cursorX += characterWidths[i] + style.letterSpacing;
        }
    }

    createFittedStyle(context, text, style, canvasWidth, canvasHeight) {
        const fittedStyle = { ...style };
        const maxTextWidth = canvasWidth * 0.92;
        const maxTextHeight = canvasHeight * 0.86;

        do {
            context.font = this.createFont(fittedStyle);
            const textWidth = this.measureTextWidth(
                this.measureCharacters(context, text),
                fittedStyle.letterSpacing
            );
            const scaledWidth = textWidth * fittedStyle.horizontalScale;
            const scaledHeight = fittedStyle.fontSize * fittedStyle.verticalScale;

            if (scaledWidth <= maxTextWidth && scaledHeight <= maxTextHeight) {
                return fittedStyle;
            }

            fittedStyle.fontSize -= 4;
        } while (fittedStyle.fontSize > 12);

        return fittedStyle;
    }

    createFont(style) {
        return `${style.fontWeight} ${style.fontSize}px "${style.fontFamily}", "Arial Narrow", sans-serif`;
    }

    measureCharacters(context, text) {
        const widths = [];

        for (const character of text) {
            widths.push(context.measureText(character).width);
        }

        return widths;
    }

    measureTextWidth(characterWidths, letterSpacing) {
        if (characterWidths.length === 0) {
            return 0;
        }

        const charactersWidth = characterWidths.reduce((total, width) => total + width, 0);
        return charactersWidth + letterSpacing * (characterWidths.length - 1);
    }

    getStartX(totalWidth, alignment) {
        if (alignment === "left") {
            return 0;
        }

        if (alignment === "right") {
            return -totalWidth;
        }

        return -totalWidth / 2;
    }

    validate(canvas, context, frameBuffer, scale) {
        if (!canvas || !context || !frameBuffer) {
            throw new Error("TextRenderer requires a canvas, context and FrameBuffer.");
        }

        if (!Number.isInteger(scale) || scale < 1) {
            throw new Error("Supersampling scale must be a positive integer.");
        }

        if (frameBuffer.width * scale <= 0 || frameBuffer.height * scale <= 0) {
            throw new Error("Supersampled resolution must be greater than zero.");
        }
    }
}
