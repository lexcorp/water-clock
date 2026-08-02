import FrameBuffer from "./FrameBuffer.js";
import ImageRenderer from "./ImageRenderer.js";
import TextRenderer from "./TextRenderer.js";

export const DEFAULT_TEXT_STYLE = {
    fontFamily: "Roboto Condensed",
    fontWeight: 300,
    fontSize: 220,
    letterSpacing: 10,
    horizontalScale: 0.8,
    verticalScale: 1.1,
    alignment: "center",
    baseline: "middle",
    offsetX: 0,
    offsetY: 0,
};

export const TEXT_PRESETS = {
    osaka: {
        fontFamily: "Roboto Condensed",
        fontWeight: 300,
        fontSize: 220,
        letterSpacing: 10,
        horizontalScale: 0.8,
        verticalScale: 1.1,
    },
    oswald: {
        fontFamily: "Oswald",
        fontWeight: 300,
        fontSize: 215,
        letterSpacing: 9,
        horizontalScale: 0.84,
        verticalScale: 1.08,
    },
    ibmPlex: {
        fontFamily: "IBM Plex Sans Condensed",
        fontWeight: 300,
        fontSize: 215,
        letterSpacing: 8,
        horizontalScale: 0.84,
        verticalScale: 1.08,
    },
    interTight: {
        fontFamily: "Inter Tight",
        fontWeight: 300,
        fontSize: 210,
        letterSpacing: 7,
        horizontalScale: 0.86,
        verticalScale: 1.06,
    },
};

/**
 * Owns the logical display surface and its hidden drawing canvas.
 */
export default class Display {
    constructor(width, height) {
        this.frameBuffer = new FrameBuffer(width, height);
        this.canvas = document.createElement("canvas");
        this.context = this.canvas.getContext("2d");
        this.validate();
        this.textStyle = { ...DEFAULT_TEXT_STYLE, ...TEXT_PRESETS.osaka };
        this.textPreset = "osaka";
        this.contentMetadata = { type: "text" };
        this.textRenderer = new TextRenderer(this);
        this.imageRenderer = new ImageRenderer(this);
    }

    clear() {
        this.frameBuffer.clear();
        this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawText(text, styleOrFont, size, alignment) {
        this.validate();
        const style = this.resolveTextStyle(styleOrFont, size, alignment);
        const stats = this.textRenderer.drawText(text, style);
        this.contentMetadata = {
            type: "text",
            value: text,
            textStyle: this.getTextStyle(),
            minIntensity: stats.minIntensity,
            maxIntensity: stats.maxIntensity,
        };
    }

    async drawImage(source, options = {}) {
        this.validate();
        const metadata = await this.imageRenderer.drawImage(source, options);
        this.contentMetadata = { type: "image", ...metadata };
        return metadata;
    }

    setTextPreset(presetName) {
        if (!TEXT_PRESETS[presetName]) {
            throw new Error(`Unknown text preset: ${presetName}`);
        }

        this.setTextStyle(TEXT_PRESETS[presetName], presetName);
    }

    setTextStyle(style, presetName = "custom") {
        this.textPreset = presetName;
        this.textStyle = { ...DEFAULT_TEXT_STYLE, ...style };
    }

    getTextStyle() {
        return { ...this.textStyle, preset: this.textPreset };
    }

    getContentMetadata() {
        return { ...this.contentMetadata };
    }

    resolveTextStyle(styleOrFont, size, alignment) {
        if (!styleOrFont) {
            return this.getTextStyle();
        }

        if (typeof styleOrFont === "object") {
            return { ...this.getTextStyle(), ...styleOrFont };
        }

        return {
            ...this.getTextStyle(),
            fontFamily: styleOrFont,
            fontSize: size ?? this.textStyle.fontSize,
            alignment: alignment ?? this.textStyle.alignment,
        };
    }

    validate() {
        if (!this.canvas) {
            throw new Error("Display.canvas is not available.");
        }

        if (!this.context) {
            throw new Error("Display.context is not available.");
        }

        if (!this.frameBuffer) {
            throw new Error("Display.frameBuffer is not available.");
        }

        if (this.frameBuffer.width <= 0 || this.frameBuffer.height <= 0) {
            throw new Error("FrameBuffer resolution must be greater than zero.");
        }
    }
}
