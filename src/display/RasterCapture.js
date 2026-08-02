/**
 * Captures a supersampled canvas into a grayscale FrameBuffer.
 */
export default class RasterCapture {
    capture({
        canvas,
        context,
        frameBuffer,
        supersampling,
        invert = false,
        threshold = null,
        preserveAlpha = true,
    }) {
        this.validate(canvas, context, frameBuffer, supersampling, threshold);

        const image = context.getImageData(0, 0, canvas.width, canvas.height);
        const stats = this.capturePixels({
            pixels: image.data,
            canvasWidth: canvas.width,
            frameBuffer,
            supersampling,
            invert,
            threshold,
            preserveAlpha,
        });

        frameBuffer.commit();
        return stats;
    }

    capturePixels({
        pixels,
        canvasWidth,
        frameBuffer,
        supersampling,
        invert,
        threshold,
        preserveAlpha,
    }) {
        frameBuffer.clear();

        let minIntensity = 255;
        let maxIntensity = 0;

        for (let y = 0; y < frameBuffer.height; y++) {
            for (let x = 0; x < frameBuffer.width; x++) {
                const blockIntensity = this.getBlockIntensity(
                    pixels,
                    canvasWidth,
                    x,
                    y,
                    supersampling,
                    preserveAlpha
                );
                const intensity = this.processIntensity(
                    blockIntensity,
                    invert,
                    threshold
                );

                minIntensity = Math.min(minIntensity, intensity);
                maxIntensity = Math.max(maxIntensity, intensity);
                frameBuffer.setPixel(x, y, intensity);
            }
        }

        return { minIntensity, maxIntensity };
    }

    getBlockIntensity(pixels, canvasWidth, logicalX, logicalY, supersampling, preserveAlpha) {
        let total = 0;

        for (let offsetY = 0; offsetY < supersampling; offsetY++) {
            for (let offsetX = 0; offsetX < supersampling; offsetX++) {
                const pixelX = logicalX * supersampling + offsetX;
                const pixelY = logicalY * supersampling + offsetY;
                const index = (pixelY * canvasWidth + pixelX) * 4;
                total += this.getPixelIntensity(pixels, index, preserveAlpha);
            }
        }

        return total / (supersampling * supersampling);
    }

    getPixelIntensity(pixels, index, preserveAlpha) {
        const red = pixels[index];
        const green = pixels[index + 1];
        const blue = pixels[index + 2];
        const alpha = preserveAlpha ? pixels[index + 3] / 255 : 1;
        const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue;

        return luminance * alpha;
    }

    processIntensity(intensity, invert, threshold) {
        const inverted = invert ? 255 - intensity : intensity;

        if (threshold === null) {
            return inverted;
        }

        return inverted >= threshold ? 255 : 0;
    }

    validate(canvas, context, frameBuffer, supersampling, threshold) {
        if (!canvas || !context || !frameBuffer) {
            throw new Error("RasterCapture requires a canvas, context and FrameBuffer.");
        }

        if (!Number.isInteger(supersampling) || supersampling < 1) {
            throw new Error("Supersampling scale must be a positive integer.");
        }

        if (threshold !== null && (threshold < 0 || threshold > 255)) {
            throw new Error("Threshold must be null or a number between 0 and 255.");
        }
    }
}
