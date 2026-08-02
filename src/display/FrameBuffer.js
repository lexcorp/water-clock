/**
 * Stores a grayscale image in memory using intensity values from 0 to 255.
 */
export default class FrameBuffer {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.data = new Uint8ClampedArray(width * height);
        this.version = 0;
    }

    clear() {
        this.data.fill(0);
        this.version++;
    }

    fill(value = 255) {
        this.data.fill(this.clamp(value));
        this.version++;
    }

    setPixel(x, y, value = 255) {
        if (!this.contains(x, y)) {
            return;
        }

        this.data[this.indexOf(x, y)] = this.clamp(value);
    }

    commit() {
        this.version++;
    }

    getPixel(x, y) {
        if (!this.contains(x, y)) {
            return 0;
        }

        return this.data[this.indexOf(x, y)];
    }

    contains(x, y) {
        return x >= 0 && y >= 0 && x < this.width && y < this.height;
    }

    indexOf(x, y) {
        return y * this.width + x;
    }

    clamp(value) {
        return Math.max(0, Math.min(255, Math.round(value)));
    }

    toAscii({ threshold = 20, maxWidth = this.width, maxHeight = this.height } = {}) {
        const stepX = Math.max(1, Math.ceil(this.width / maxWidth));
        const stepY = Math.max(1, Math.ceil(this.height / maxHeight));
        const rows = [];

        for (let y = 0; y < this.height; y += stepY) {
            let row = "";

            for (let x = 0; x < this.width; x += stepX) {
                row += this.getPixel(x, y) > threshold ? "#" : " ";
            }

            rows.push(row);
        }

        return rows.join("\n");
    }
}
