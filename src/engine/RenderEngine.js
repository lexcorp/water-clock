/**
 * Draws the water curtain simulation to Canvas.
 */
export default class RenderEngine {
    constructor(canvas) {
        this.canvas = canvas;
        this.context = canvas.getContext("2d");
    }

    render({
        contentMetadata,
        debug = false,
        frameBuffer,
        fps = 0,
        particles,
        particlesActive = 0,
        scanLine = 0,
        sourceRow = 0,
        textStyle,
        valves,
        valvesActive = 0,
    }) {
        this.clear();
        this.drawValves(valves, debug);
        this.drawParticles(particles);
        this.context.shadowBlur = 0;

        if (debug) {
            this.drawDebugOverlay({
                contentMetadata,
                frameBuffer,
                fps,
                particlesActive,
                scanLine,
                sourceRow,
                textStyle,
                valvesActive,
            });
        }

        this.context.shadowBlur = 0;
    }

    clear() {
        this.context.fillStyle = "black";
        this.context.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawValves(valves, debug = false) {
        for (const valve of valves) {
            this.context.beginPath();
            this.context.arc(valve.x, valve.y, debug ? 5 : 4, 0, Math.PI * 2);
            this.context.fillStyle = valve.enabled ? "#8be9fd" : "#17313a";
            this.context.fill();
        }
    }

    drawParticles(particles) {
        this.context.shadowBlur = 10;
        this.context.shadowColor = "#00d9ff";
        this.context.fillStyle = "#7de8ff";

        for (const particle of particles) {
            if (!particle.active) {
                continue;
            }

            this.context.beginPath();
            this.context.arc(
                particle.position.x,
                particle.position.y,
                particle.radius,
                0,
                Math.PI * 2
            );
            this.context.fill();
        }
    }

    drawDebugOverlay({
        contentMetadata,
        frameBuffer,
        fps,
        particlesActive,
        scanLine,
        sourceRow,
        textStyle,
        valvesActive,
    }) {
        this.drawDebugPanel({
            contentMetadata,
            fps,
            particlesActive,
            scanLine,
            sourceRow,
            valvesActive,
            textStyle,
        });

        if (frameBuffer) {
            this.drawFrameBufferPreview(frameBuffer, sourceRow);
        }
    }

    drawDebugPanel({
        contentMetadata,
        fps,
        particlesActive,
        scanLine,
        sourceRow,
        valvesActive,
        textStyle,
    }) {
        const lines = [
            "DEBUG: D",
            `Contenido: ${contentMetadata?.type ?? "-"}`,
            `FPS: ${Math.round(fps)}`,
            `Particulas: ${particlesActive}`,
            `ScanLine tiempo: ${scanLine}`,
            `SourceRow leida: ${sourceRow}`,
            `Valvulas activas: ${valvesActive}`,
            `Preset: ${textStyle?.preset ?? "custom"}`,
            `Fuente: ${textStyle?.fontFamily ?? "-"}`,
            `Peso/Tamano: ${textStyle?.fontWeight ?? "-"} / ${textStyle?.fontSize ?? "-"}`,
            `LetterSpacing: ${textStyle?.letterSpacing ?? "-"}`,
            `Scale: ${textStyle?.horizontalScale ?? "-"} x ${textStyle?.verticalScale ?? "-"}`,
            "Presets: 1 Osaka, 2 Oswald, 3 IBM, 4 Inter",
        ];

        if (contentMetadata?.type === "image") {
            lines.push(
                `Imagen: ${contentMetadata.source}`,
                `Original: ${contentMetadata.originalWidth}x${contentMetadata.originalHeight}`,
                `Dibujada: ${Math.round(contentMetadata.drawnWidth)}x${Math.round(contentMetadata.drawnHeight)}`,
                `Fit/Escala: ${contentMetadata.fit} / ${contentMetadata.scale}`,
                `Intensidad: ${Math.round(contentMetadata.minIntensity)}-${Math.round(contentMetadata.maxIntensity)}`
            );
        }

        this.context.fillStyle = "rgba(0, 0, 0, 0.72)";
        this.context.fillRect(16, 16, 430, 20 + lines.length * 20);
        this.context.font = "14px monospace";
        this.context.fillStyle = "#d8fbff";

        for (let i = 0; i < lines.length; i++) {
            this.context.fillText(lines[i], 28, 40 + i * 20);
        }
    }

    /**
     * Draws each FrameBuffer intensity as an enlarged grayscale cell.
     */
    drawFrameBufferPreview(frameBuffer, sourceRow) {
        const maxPreviewWidth = Math.min(this.canvas.width - 32, 520);
        const cellSize = Math.max(2, Math.floor(maxPreviewWidth / frameBuffer.width));
        const previewWidth = frameBuffer.width * cellSize;
        const previewHeight = frameBuffer.height * cellSize;
        const originX = 16;
        const originY = this.canvas.height - previewHeight - 16;

        this.context.fillStyle = "rgba(0, 0, 0, 0.78)";
        this.context.fillRect(originX - 6, originY - 24, previewWidth + 12, previewHeight + 30);
        this.context.font = "13px monospace";
        this.context.fillStyle = "#d8fbff";
        this.context.fillText("FrameBuffer", originX, originY - 8);

        for (let y = 0; y < frameBuffer.height; y++) {
            for (let x = 0; x < frameBuffer.width; x++) {
                const intensity = frameBuffer.getPixel(x, y);

                if (intensity <= 0) {
                    continue;
                }

                this.context.fillStyle = `rgb(${intensity}, ${intensity}, ${intensity})`;
                this.context.fillRect(
                    originX + x * cellSize,
                    originY + y * cellSize,
                    cellSize,
                    cellSize
                );
            }
        }

        this.context.strokeStyle = "#ffea00";
        this.context.lineWidth = 1;
        this.context.strokeRect(
            originX,
            originY + sourceRow * cellSize,
            previewWidth,
            cellSize
        );
    }
}
