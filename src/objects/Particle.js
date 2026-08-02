import Vector2 from "../math/Vector2.js";

/**
 * Simulates a single water particle.
 */
export default class Particle {
    constructor() {
        this.active = false;
        this.position = new Vector2();
        this.velocity = new Vector2();
        this.acceleration = new Vector2(0, 648);
        this.radius = 2.5;
        this.life = 0;
    }

    reset(x, y) {
        this.active = true;
        this.position.set(x, y);
        this.velocity.set((Math.random() - 0.5) * 12, 0);
        this.life = 0;
    }

    update(deltaTime) {
        if (!this.active) {
            return;
        }

        this.velocity.addScaled(this.acceleration, deltaTime);
        this.position.addScaled(this.velocity, deltaTime);
        this.life += deltaTime;
    }

    deactivate() {
        this.active = false;
    }
}
