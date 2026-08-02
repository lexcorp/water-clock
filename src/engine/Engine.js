import ClockController from "../controllers/ClockController.js";
import ImageController from "../controllers/ImageController.js";
import TextController from "../controllers/TextController.js";
import contentConfig from "../config/content.config.js";
import Display from "../display/Display.js";
import { TEXT_PRESETS } from "../display/Display.js";
import Timer from "../math/Timer.js";
import PhysicsEngine from "./PhysicsEngine.js";
import RenderEngine from "./RenderEngine.js";
import Scheduler from "./Scheduler.js";
import ValveEngine from "./ValveEngine.js";

/**
 * Coordinates the simulation engines.
 */
export default class Engine {
    constructor({ canvasId = "scene", valveCount = 80, rows = 80 } = {}) {
        this.canvas = document.getElementById(canvasId);
        this.validateCanvas();
        this.rows = rows;
        this.timer = new Timer();
        this.debug = false;
        this.lastDebugLogTime = 0;
        this.loggedFrameBufferVersion = -1;
        this.loggedFontStatus = false;
        this.animationFrameId = null;
        this.running = false;
        this.presetKeys = {
            1: "osaka",
            2: "oswald",
            3: "ibmPlex",
            4: "interTight",
        };

        this.resize();
        window.addEventListener("resize", () => this.resize());
        window.addEventListener("keydown", (event) => this.handleKeyDown(event));

        this.display = new Display(valveCount, rows);
        this.controller = this.createController(contentConfig);
        this.physicsEngine = new PhysicsEngine(5000);
        this.scheduler = new Scheduler(this.display.frameBuffer, {
            rowInterval: this.calculateRowInterval(),
        });
        this.valveEngine = new ValveEngine(
            valveCount,
            this.canvas.width,
            this.scheduler.rowInterval * 1000
        );
        this.renderEngine = new RenderEngine(this.canvas);
    }

    async start() {
        if (this.running) {
            return;
        }

        this.running = true;
        await this.controller.start();

        if (!this.running) {
            return;
        }

        this.animationFrameId = requestAnimationFrame((time) => this.loop(time));
    }

    stop() {
        this.running = false;
        this.controller.stop();

        if (this.animationFrameId !== null) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }
    }

    loop(time) {
        if (!this.running) {
            return;
        }

        const deltaTime = this.timer.tick(time);

        this.update(deltaTime, time);
        this.render();

        this.animationFrameId = requestAnimationFrame((nextTime) => this.loop(nextTime));
    }

    update(deltaTime, now) {
        this.scheduler.update(deltaTime);
        this.valveEngine.applyStates(this.scheduler.getValveStates());

        for (const valve of this.valveEngine.collectDropSources(now)) {
            this.physicsEngine.spawn(valve.x, valve.y);
        }

        this.physicsEngine.update(deltaTime, this.canvas.height);
        this.logDebug(now);
    }

    render() {
        this.renderEngine.render({
            contentMetadata: this.display.getContentMetadata(),
            debug: this.debug,
            frameBuffer: this.display.frameBuffer,
            fps: this.timer.fps,
            particlesActive: this.physicsEngine.activeCount,
            scanLine: this.scheduler.scanLine,
            sourceRow: this.scheduler.getSourceRow(),
            textStyle: this.display.getTextStyle(),
            valvesActive: this.valveEngine.activeCount,
            valves: this.valveEngine.valves,
            particles: this.physicsEngine.particles,
        });
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;

        if (this.valveEngine) {
            this.valveEngine.resize(this.canvas.width);
        }

        if (this.scheduler && this.valveEngine) {
            const rowInterval = this.calculateRowInterval();
            this.scheduler.setRowInterval(rowInterval);
            this.valveEngine.setDropInterval(rowInterval * 1000);
        }
    }

    validateCanvas() {
        if (!this.canvas) {
            throw new Error("Main render canvas was not found.");
        }
    }

    calculateRowInterval() {
        const gravity = 648;
        const valveY = 20;
        const travelDistance = Math.max(1, this.canvas.height - valveY);
        const fallTime = Math.sqrt((2 * travelDistance) / gravity);

        return fallTime / this.rows;
    }

    handleKeyDown(event) {
        if (event.key.toLowerCase() === "d") {
            this.debug = !this.debug;
            console.info(`Hydra debug ${this.debug ? "enabled" : "disabled"}.`);
            return;
        }

        if (!this.debug || !this.presetKeys[event.key]) {
            return;
        }

        this.applyTextPreset(this.presetKeys[event.key]);
    }

    async applyTextPreset(presetName) {
        this.display.setTextPreset(presetName);
        this.loggedFontStatus = false;
        if (this.controller.refresh) {
            await this.controller.refresh();
        }
        console.info("Preset tipografico:", presetName);
    }

    createController(config) {
        const mode = config.mode ?? "clock";

        if (mode === "image") {
            return new ImageController(this.display, config.image.source, config.image.options);
        }

        if (mode === "text") {
            this.applyConfiguredTextPreset(config.text?.preset);
            return new TextController(this.display, config.text?.value ?? "", config.text?.style);
        }

        this.applyConfiguredTextPreset(config.clock?.preset);
        return new ClockController(this.display);
    }

    applyConfiguredTextPreset(presetName) {
        if (!presetName) {
            return;
        }

        if (TEXT_PRESETS[presetName]) {
            this.display.setTextPreset(presetName);
        }
    }

    logDebug(now) {
        if (!this.debug || now - this.lastDebugLogTime < 500) {
            return;
        }

        if (this.loggedFrameBufferVersion !== this.display.frameBuffer.version) {
            console.info("FrameBuffer actualizado.", this.display.frameBuffer);
            console.info(this.display.frameBuffer.toAscii({ maxWidth: 80, maxHeight: 40 }));
            console.info("Contenido activo:", this.display.getContentMetadata());
            this.loggedFrameBufferVersion = this.display.frameBuffer.version;
        }

        if (!this.loggedFontStatus && document.fonts) {
            const textStyle = this.display.getTextStyle();
            console.info(
                `${textStyle.fontFamily} cargada:`,
                document.fonts.check(
                    `${textStyle.fontWeight} ${textStyle.fontSize}px "${textStyle.fontFamily}"`
                )
            );
            this.loggedFontStatus = true;
        }

        console.info("Scheduler scanLine temporal:", this.scheduler.scanLine);
        console.info("Scheduler sourceRow leida:", this.scheduler.getSourceRow());
        console.info("Valvulas activadas:", this.valveEngine.activeCount);
        this.lastDebugLogTime = now;
    }
}
