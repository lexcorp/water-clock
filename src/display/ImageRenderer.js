import RasterCapture from "./RasterCapture.js";

const DEFAULT_IMAGE_OPTIONS = {
    fit: "contain",
    alignmentX: "center",
    alignmentY: "center",
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    invert: false,
    threshold: null,
    background: "black",
    preserveAlpha: true,
};

/**
 * Draws raster images and SVGs into a Display using the hidden canvas.
 *
 * SVGs are loaded through HTMLImageElement; they must be same-origin or have
 * CORS enabled so Canvas can read pixels with getImageData().
 */
export default class ImageRenderer {
    constructor(display, supersampling = 8) {
        this.display = display;
        this.supersampling = supersampling;
        this.rasterCapture = new RasterCapture();
        this.lastMetadata = null;
    }

    async drawImage(source, options = {}) {
        const imageOptions = { ...DEFAULT_IMAGE_OPTIONS, ...options };
        this.validateOptions(imageOptions);

        const image = await this.loadImage(source);
        const { canvas, context, frameBuffer } = this.display;
        const scale = this.supersampling;

        canvas.width = frameBuffer.width * scale;
        canvas.height = frameBuffer.height * scale;

        this.prepareCanvas(context, canvas, imageOptions);

        const layout = this.getImageLayout(image, canvas, imageOptions);
        context.drawImage(image, layout.x, layout.y, layout.width, layout.height);

        const stats = this.rasterCapture.capture({
            canvas,
            context,
            frameBuffer,
            supersampling: this.supersampling,
            invert: imageOptions.invert,
            threshold: imageOptions.threshold,
            preserveAlpha: imageOptions.preserveAlpha,
        });

        this.lastMetadata = {
            source,
            originalWidth: image.naturalWidth,
            originalHeight: image.naturalHeight,
            drawnWidth: layout.width,
            drawnHeight: layout.height,
            fit: imageOptions.fit,
            scale: imageOptions.scale,
            minIntensity: stats.minIntensity,
            maxIntensity: stats.maxIntensity,
        };

        return this.lastMetadata;
    }

    async loadImage(source) {
        const image = new Image();
        image.decoding = "async";

        const loaded = new Promise((resolve, reject) => {
            image.onload = () => resolve();
            image.onerror = () => reject(new Error(`Could not load image: ${source}`));
        });

        image.src = source;
        await loaded;

        if (image.decode) {
            try {
                await image.decode();
            } catch (error) {
                if (!image.complete) {
                    throw new Error(`Could not decode image: ${source}`);
                }
            }
        }

        return image;
    }

    prepareCanvas(context, canvas, options) {
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.fillStyle = options.preserveAlpha ? "black" : options.background;
        context.fillRect(0, 0, canvas.width, canvas.height);
    }

    getImageLayout(image, canvas, options) {
        const imageWidth = image.naturalWidth;
        const imageHeight = image.naturalHeight;

        if (imageWidth <= 0 || imageHeight <= 0) {
            throw new Error("Loaded image has invalid dimensions.");
        }

        const size = this.getDrawSize(imageWidth, imageHeight, canvas, options);

        return {
            ...size,
            x: this.getAlignedOffset(canvas.width, size.width, options.alignmentX) + options.offsetX,
            y: this.getAlignedOffset(canvas.height, size.height, options.alignmentY) + options.offsetY,
        };
    }

    getDrawSize(imageWidth, imageHeight, canvas, options) {
        if (options.fit === "stretch") {
            return {
                width: canvas.width * options.scale,
                height: canvas.height * options.scale,
            };
        }

        if (options.fit === "none") {
            return {
                width: imageWidth * options.scale,
                height: imageHeight * options.scale,
            };
        }

        const scaleFactor = options.fit === "cover"
            ? Math.max(canvas.width / imageWidth, canvas.height / imageHeight)
            : Math.min(canvas.width / imageWidth, canvas.height / imageHeight);
        const finalScale = scaleFactor * options.scale;

        return {
            width: imageWidth * finalScale,
            height: imageHeight * finalScale,
        };
    }

    getAlignedOffset(availableSize, drawnSize, alignment) {
        if (alignment === "start" || alignment === "left" || alignment === "top") {
            return 0;
        }

        if (alignment === "end" || alignment === "right" || alignment === "bottom") {
            return availableSize - drawnSize;
        }

        return (availableSize - drawnSize) / 2;
    }

    validateOptions(options) {
        const fits = ["contain", "cover", "stretch", "none"];

        if (!fits.includes(options.fit)) {
            throw new Error(`Unsupported image fit mode: ${options.fit}`);
        }

        if (options.scale <= 0) {
            throw new Error("Image scale must be greater than zero.");
        }
    }
}
