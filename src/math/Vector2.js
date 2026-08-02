/**
 * Represents a two-dimensional vector.
 */
export default class Vector2 {
    constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
    }

    set(x, y) {
        this.x = x;
        this.y = y;
    }

    addScaled(vector, scale) {
        this.x += vector.x * scale;
        this.y += vector.y * scale;
    }
}
