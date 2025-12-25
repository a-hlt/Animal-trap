import React, { useEffect, useRef } from 'react';

interface LoadingScreenProps {
    onComplete: () => void;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const firefliesRef = useRef<any[]>([]);
    const mouseRef = useRef<{ x: number, y: number } | null>(null);

    // Track mouse for dispersal interaction
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            mouseRef.current = { x: e.clientX / 2, y: e.clientY / 2 }; // Scale due to low-res canvas
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d', { alpha: false });
        if (!ctx) return;

        // --- 1. CONFIGURATION ---
        const resize = () => {
            // Low res for pixel art feel (divide real size by 2)
            canvas.width = window.innerWidth / 2;
            canvas.height = window.innerHeight / 2;
        };
        resize();
        window.addEventListener('resize', resize);

        // --- 2. TEXT TARGETS GENERATION (ZHOO) ---
        // Generates target points centered roughly below the screen center
        const generateZhooTargets = (): { x: number, y: number }[] => {
            const targets: { x: number, y: number }[] = [];

            // "ZHOO" Font Definitions (Simple 5x5 grid based)
            const font: Record<string, number[][]> = {
                Z: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [3, 1], [2, 2], [1, 3], [0, 4], [1, 4], [2, 4], [3, 4], [4, 4]],
                H: [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [4, 0], [4, 1], [4, 2], [4, 3], [4, 4], [1, 2], [2, 2], [3, 2]],
                O: [[1, 0], [2, 0], [3, 0], [0, 1], [4, 1], [0, 2], [4, 2], [0, 3], [4, 3], [1, 4], [2, 4], [3, 4]]
            };

            const word = "ZHOO";
            const scale = 2; // Pixel scale
            const letterSpacing = 6 * scale;
            const wordWidth = (word.length * 5 * scale) + ((word.length - 1) * scale); // Approx width

            const startX = (canvas.width / 2) - (wordWidth / 2) - 15; // Centered
            const startY = (canvas.height / 2) + 30; // Below the main cursor/text

            let currentX = startX;

            word.split('').forEach(char => {
                const points = font[char];
                if (points) {
                    points.forEach(p => {
                        targets.push({
                            x: currentX + p[0] * scale,
                            y: startY + p[1] * scale
                        });
                    });
                }
                currentX += letterSpacing + (5 * scale); // Advance Cursor
            });

            return targets;
        };

        let ZHOO_Targets: { x: number, y: number }[] = [];

        // --- 3. INIT FIREFLIES ---
        const TARGET_COUNT = 60; // Enough points for "ZHOO"
        if (firefliesRef.current.length === 0) {
            for (let i = 0; i < 80; i++) { // Total fireflies
                firefliesRef.current.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    vx: (Math.random() - 0.5) * 0.5,
                    vy: (Math.random() - 0.5) * 0.5,
                    phase: Math.random() * Math.PI * 2,
                    state: 'WANDER', // 'WANDER' | 'CONVERGE' | 'HELD' | 'DISPERSED'
                    target: null
                });
            }
        }

        // --- 4. ANIMATION LOOP ---
        let startTime = Date.now();
        let animationFrameId: number;
        let targetsGenerated = false;
        let formationTriggered = false;

        const render = () => {
            const now = Date.now();
            const elapsed = now - startTime;
            const time = elapsed * 0.002;

            // Generate targets once dimensions are stable
            if (!targetsGenerated) {
                ZHOO_Targets = generateZhooTargets();
                targetsGenerated = true;

                // Assign targets to a subset of fireflies
                let targetIndex = 0;
                firefliesRef.current.forEach(f => {
                    if (targetIndex < ZHOO_Targets.length) {
                        f.target = ZHOO_Targets[targetIndex];
                        targetIndex++;
                    }
                });
            }

            // TRIGGER FORMATION AFTER 10 SECONDS
            if (elapsed > 15000 && !formationTriggered) {
                formationTriggered = true;
                firefliesRef.current.forEach(f => {
                    if (f.target) f.state = 'CONVERGE';
                });
            }

            // DRAWING
            ctx.fillStyle = '#000000';
            ctx.fillRect(0, 0, canvas.width, canvas.height); // Clear

            ctx.fillStyle = '#00ffcc'; // Neon Green

            firefliesRef.current.forEach(f => {
                // LOGIC
                if (f.state === 'WANDER') {
                    f.x += f.vx;
                    f.y += f.vy;
                    // Wrap
                    if (f.x < 0) f.x = canvas.width; if (f.x > canvas.width) f.x = 0;
                    if (f.y < 0) f.y = canvas.height; if (f.y > canvas.height) f.y = 0;
                }
                else if (f.state === 'CONVERGE') {
                    if (f.target) {
                        // Ease to target
                        f.x += (f.target.x - f.x) * 0.05;
                        f.y += (f.target.y - f.y) * 0.05;

                        // Check if arrived (close enough)
                        const dist = Math.sqrt(Math.pow(f.target.x - f.x, 2) + Math.pow(f.target.y - f.y, 2));
                        if (dist < 1) f.state = 'HELD';
                    }
                }
                else if (f.state === 'HELD') {
                    // Stay at target (jitter slightly)
                    if (f.target) {
                        f.x = f.target.x + Math.sin(time * 5 + f.phase) * 1;
                        f.y = f.target.y + Math.cos(time * 5 + f.phase) * 1;
                    }

                    // CHECK MOUSE INTERACTION (DISPERSE)
                    if (mouseRef.current && f.target) {
                        const dx = mouseRef.current.x - f.x;
                        const dy = mouseRef.current.y - f.y;
                        const distToMouse = Math.sqrt(dx * dx + dy * dy);

                        if (distToMouse < 30) { // Hover radius
                            // Trigger global dispersal for "natural" feel, or just local?
                            // Let's disperse this particle and set it to wander forever
                            f.state = 'WANDER';
                            // Add burst velocity away from mouse
                            f.vx = -(dx / distToMouse) * 2;
                            f.vy = -(dy / distToMouse) * 2;
                        }
                    }
                }

                // RENDER
                // Blink opacity
                ctx.globalAlpha = 0.4 + Math.sin(time + f.phase) * 0.6;
                ctx.fillRect(Math.floor(f.x), Math.floor(f.y), 1, 1);
            });
            ctx.globalAlpha = 1.0;

            animationFrameId = requestAnimationFrame(render);
        };

        render();

        return () => {
            window.removeEventListener('resize', resize);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    return (
        <div
            onClick={onComplete}
            className="fixed inset-0 w-full h-full bg-black flex flex-col items-center justify-center p-8 text-center animate-fade-in z-[100] cursor-pointer overflow-hidden"
        >
            {/* Canvas Background */}
            <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full pointer-events-none opacity-60"
                style={{ imageRendering: 'pixelated' }}
            />

            {/* Content Content - Relative to sit on top */}
            <div className="relative z-10 font-vt323 pointer-events-none"> {/* Text non-interactive to let canvas catch mouse below? No, canvas is pointer-events-none. Container has click. We track mouse globally. */}
                <h1 className="text-white text-lg md:text-xl tracking-[0.3em] mb-8 opacity-90 text-shadow-neon-sm max-w-2xl leading-relaxed">
                    "TIPS : PARFOIS LA PATIENCE ET L'OBSERVATION DÉVOILENT SEULES LES RÉPONSES"
                </h1>
                {/* Blinking Inverted Triangle Cursor */}
                <div className="text-neon animate-pulse text-2xl mt-4">
                    ▼
                </div>
            </div>

            <div className="absolute inset-0 pointer-events-none opacity-[0.05] bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay"></div>
        </div>
    );
};

export default LoadingScreen;
