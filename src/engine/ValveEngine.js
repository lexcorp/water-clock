import Valve from "../objects/Valve.js";

/**
 * Manages valve state and water-drop emission timing.
 */
export default class ValveEngine {
    constructor(totalValves, canvasWidth, dropInterval = 18) {
        this.valves = [];
        this.dropInterval = dropInterval;
        this.createValves(totalValves, canvasWidth);
    }

    createValves(totalValves, canvasWidth) {
        this.valves.length = 0;

        const margin = 50;
        const spacing = (canvasWidth - margin * 2) / (totalValves - 1);

        for (let i = 0; i < totalValves; i++) {
            this.valves.push(new Valve(margin + i * spacing, 20, this.dropInterval));
        }
    }

    resize(canvasWidth) {
        const totalValves = this.valves.length;
        this.createValves(totalValves, canvasWidth);
    }

    applyStates(states) {
        for (let i = 0; i < this.valves.length; i++) {
            this.valves[i].enabled = Boolean(states[i]);
        }
    }

    setDropInterval(interval) {
        this.dropInterval = interval;

        for (const valve of this.valves) {
            valve.interval = interval;
        }
    }

    collectDropSources(now) {
        const sources = [];

        for (const valve of this.valves) {
            if (valve.shouldDrop(now)) {
                sources.push(valve);
            }
        }

        return sources;
    }

    get activeCount() {
        let count = 0;

        for (const valve of this.valves) {
            if (valve.enabled) {
                count++;
            }
        }

        return count;
    }
}
