import Particle from "../objects/Particle.js";

/**
 * Updates water particles using an object pool.
 */
export default class PhysicsEngine {
    constructor(maxParticles = 5000) {
        this.particles = [];

        for (let i = 0; i < maxParticles; i++) {
            this.particles.push(new Particle());
        }
    }

    spawn(x, y) {
        const particle = this.getAvailableParticle();

        if (particle) {
            particle.reset(x, y);
        }
    }

    update(deltaTime, boundsHeight) {
        for (const particle of this.particles) {
            if (!particle.active) {
                continue;
            }

            particle.update(deltaTime);

            if (particle.position.y > boundsHeight) {
                particle.deactivate();
            }
        }
    }

    getAvailableParticle() {
        for (const particle of this.particles) {
            if (!particle.active) {
                return particle;
            }
        }

        return null;
    }

    get activeCount() {
        let count = 0;

        for (const particle of this.particles) {
            if (particle.active) {
                count++;
            }
        }

        return count;
    }
}
