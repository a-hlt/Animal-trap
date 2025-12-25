import React, { useEffect, useRef } from 'react';

interface NeoRetroSceneProps {
    theme: 'dark' | 'light';
    active: boolean;
}

const NeoRetroScene: React.FC<NeoRetroSceneProps> = ({ theme, active }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const bufferRef = useRef<HTMLCanvasElement | null>(null);
    const animationFrameRef = useRef<number | null>(null);
    const activeRef = useRef(active);

    useEffect(() => {
        activeRef.current = active;
        if (active) {
            // Restart loop if it was paused
            const canvas = canvasRef.current;
            if (canvas) {
                // Trigger re-render if necessary or let the main effect handle it?
                // The main effect handles the loop start. 
                // We just need to make sure activeRef used in render is fresh.
            }
        }
    }, [active]);

    // References for animations
    const grassRef = useRef<any[]>([]);
    const rabbitsRef = useRef<any[]>([]);
    const bubblesRef = useRef<any[]>([]);
    const firefliesRef = useRef<any[]>([]);
    const vinesRef = useRef<any[]>([]);
    const stalksRef = useRef<any[]>([]);

    // INTERACTION REFS
    const lampStatesRef = useRef<boolean[]>([false, false, false, false]); // [x=60, x=140, x=230, x=300]
    const showSecretRef = useRef<boolean>(false);
    const secretText = "Ces cages de traits et de points enferment des lettres mensongères. Libère-les, mais souviens-toi : la vraie réponse attend toujours trois pas en arrière";

    // MOUSE HANDLER
    const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const rect = canvas.getBoundingClientRect();
        const scaleX = 480 / rect.width;
        const scaleY = 270 / rect.height;
        const clickX = (e.clientX - rect.left) * scaleX;
        const clickY = (e.clientY - rect.top) * scaleY;

        // LAMPS POSITIONS (Hardcoded based on draw calls + offsets)
        // Indices matching the draw order/logic
        // 0: x=60, y=80
        // 1: x=140, y=90
        // 2: x=230, y=180
        // 3: x=300, y=70
        const lamps = [
            { id: 0, x: 60, y: 80 },
            { id: 1, x: 140, y: 90 },
            { id: 2, x: 230, y: 180 },
            { id: 3, x: 300, y: 70 }
        ];

        // Check Lamps Click
        let lampClicked = false;
        lamps.forEach((lamp, index) => {
            const dist = Math.sqrt((clickX - lamp.x) ** 2 + (clickY - lamp.y) ** 2);
            if (dist < 20) {
                lampStatesRef.current[index] = !lampStatesRef.current[index];
                lampClicked = true;
            }
        });

        if (lampClicked) return;

        // Check Rabbit Click
        if (lampStatesRef.current[1] && lampStatesRef.current[2]) {
            rabbitsRef.current.forEach(rabbit => {
                const dist = Math.sqrt((clickX - rabbit.x) ** 2 + (clickY - rabbit.y) ** 2);
                if (dist < 30) {
                    showSecretRef.current = !showSecretRef.current;
                }
            });
        }
    };

    // EFFECT 1: INITIALIZATION & STATIC SCENE (Run ONLY ONCE on mount + Theme update)
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d', { alpha: false });
        if (!ctx) return;

        // --- 1. STRICT RESOLUTION 480x270 ---
        const W = 480;
        const H = 270;

        canvas.width = W;
        canvas.height = H;

        if (!bufferRef.current) {
            bufferRef.current = document.createElement('canvas');
            bufferRef.current.width = W;
            bufferRef.current.height = H;
        }
        const bCtx = bufferRef.current.getContext('2d', { alpha: true });
        if (!bCtx) return;

        ctx.imageSmoothingEnabled = false;
        bCtx.imageSmoothingEnabled = false;

        // --- 2. PALETTE ---
        const PALETTES = {
            dark: {
                bg: '#020205',
                brickShadow: '#1a1a35',
                brickHighlight: '#8a4fff',
                neon: '#00ffcc',
                neonDim: '#008866',
                wire: '#555577',
                lampOff: '#2a2a2a',
                lampOn: '#ccffff',
                rabbit: '#ffffff',
                firefly: '#ccff66'
            },
            light: {
                bg: '#f0f4f8',
                brickShadow: '#cbd5e1',
                brickHighlight: '#ffffff',
                neon: '#334155',
                neonDim: '#94a3b8',
                wire: '#94a3b8',
                lampOff: '#e2e8f0',
                lampOn: '#0ea5e9',
                rabbit: '#0f172a',
                firefly: '#f59e0b'
            }
        };

        const PALETTE = PALETTES[theme];
        const FLOOR_Y = H * 0.85;

        // --- 3. ALGORITHME DE DESSIN STRUCTUREL ---
        const drawRuinedBrickStructure = (ctx: CanvasRenderingContext2D, startX: number, startY: number, w: number, h: number, erosionStrength = 0.5) => {
            const BRICK_W = 6;
            const BRICK_H = 4;
            const GAP = 1;

            for (let y = 0; y < h; y += BRICK_H) {
                const rowIndex = Math.floor(y / BRICK_H);
                const offsetX = (rowIndex % 2 !== 0) ? Math.floor(BRICK_W / 2) : 0;
                let firstBrickInRowDrawn = false;

                for (let x = 0; x < w; x += BRICK_W) {
                    const absX = Math.floor(startX + x + offsetX);
                    const absY = Math.floor(startY + y);
                    if (x + offsetX + BRICK_W > w) continue;

                    const relX = Math.abs((x + offsetX) - (w / 2)) / (w / 2);
                    const relY = Math.abs(y - (h / 2)) / (h / 2);
                    const edgeFactor = Math.max(relX, relY);
                    const survivalChance = 1.0 - (Math.pow(edgeFactor, 3) * erosionStrength) - (Math.random() * 0.1);

                    if (Math.random() < survivalChance) {
                        if (!firstBrickInRowDrawn) {
                            ctx.fillStyle = PALETTE.brickHighlight;
                            firstBrickInRowDrawn = true;
                        } else {
                            ctx.fillStyle = PALETTE.brickShadow;
                        }
                        ctx.fillRect(absX, absY, BRICK_W - GAP, BRICK_H - GAP);
                    }
                }
            }
        };

        const drawLadder = (ctx: CanvasRenderingContext2D, x: number, topY: number, bottomY: number) => {
            ctx.fillStyle = PALETTE.wire;
            ctx.fillRect(x, topY, 2, bottomY - topY);
            ctx.fillRect(x + 10, topY, 2, bottomY - topY);
            for (let y = topY; y < bottomY; y += 10) {
                if (Math.random() > 0.1) ctx.fillRect(x, y, 12, 2);
            }
        };

        // --- GENERATION SCÈNE STATIQUE ---
        // Clear buffer first
        bCtx.clearRect(0, 0, W, H);

        bCtx.fillStyle = PALETTE.bg;
        bCtx.fillRect(0, 0, W, H);
        // Structures
        drawRuinedBrickStructure(bCtx, 10, 30, 40, FLOOR_Y - 30, 0.4);
        drawRuinedBrickStructure(bCtx, 45, FLOOR_Y - 40, 30, 40, 0.8);
        drawLadder(bCtx, 25, 30, FLOOR_Y);

        drawRuinedBrickStructure(bCtx, 100, 20, 24, FLOOR_Y - 20, 1.2);
        drawRuinedBrickStructure(bCtx, 180, 60, 100, 100, 1.5);
        drawRuinedBrickStructure(bCtx, 190, 160, 12, 30, 2.0);
        drawRuinedBrickStructure(bCtx, 240, 160, 12, 50, 2.0);

        drawRuinedBrickStructure(bCtx, 340, FLOOR_Y - 60, 60, 60, 0.8);
        drawRuinedBrickStructure(bCtx, 380, FLOOR_Y - 100, 60, 100, 0.8);
        drawRuinedBrickStructure(bCtx, 420, 0, 60, FLOOR_Y, 0.5);

        for (let x = 0; x < W; x += 40) { if (Math.random() > 0.4) { const h = 20 + Math.random() * 50; const w = 12 + Math.random() * 12; drawRuinedBrickStructure(bCtx, x, 0, w, h, 2.5); } }
        drawRuinedBrickStructure(bCtx, 0, FLOOR_Y, W, 20, 0.0);

        // Initial population of refs (only if empty)
        if (grassRef.current.length === 0) {
            for (let i = 0; i < W; i += 2) {
                if (Math.random() > 0.3) {
                    grassRef.current.push({ x: i, h: 2 + Math.random() * 5, speed: 1 + Math.random() });
                }
            }
        }
        if (stalksRef.current.length === 0) {
            const stalkSpots = [15, 20, 25, 80, 85, 140, 142, 145, 320, 325, 330, 450, 455, 460];
            stalkSpots.forEach(xBase => {
                stalksRef.current.push({ x: xBase + (Math.random() - 0.5) * 5, y: FLOOR_Y, h: 10 + Math.random() * 15, hasBulb: Math.random() > 0.3, offset: Math.random() * Math.PI * 2 });
            });
            stalksRef.current.push({ x: 50, y: FLOOR_Y - 40, h: 8, hasBulb: true, offset: 0 });
            stalksRef.current.push({ x: 350, y: FLOOR_Y - 60, h: 10, hasBulb: true, offset: 1 });
            stalksRef.current.push({ x: 390, y: FLOOR_Y - 100, h: 8, hasBulb: false, offset: 2 });
        }
        if (vinesRef.current.length === 0) {
            for (let i = 0; i < 10; i++) { vinesRef.current.push({ x: 20 + Math.random() * 440, y: 0, length: 30 + Math.random() * 60, offset: Math.random() * Math.PI }); }
            const blockX = 180; const blockW = 100;
            for (let i = 0; i < 6; i++) { vinesRef.current.push({ x: blockX + Math.random() * blockW, y: 160, length: 15 + Math.random() * 35, offset: Math.random() * Math.PI }); }
        }
        if (rabbitsRef.current.length === 0) {
            rabbitsRef.current = [
                { x: 60, y: FLOOR_Y, vx: 0, vy: 0, state: 'sleeping', timer: 0, dir: 1 },
                { x: 400, y: FLOOR_Y, vx: 0, vy: 0, state: 'idle', timer: 20, dir: -1 }
            ];
        }
        if (firefliesRef.current.length === 0) { for (let i = 0; i < 25; i++) firefliesRef.current.push({ x: Math.random() * W, y: Math.random() * (FLOOR_Y - 20), vx: (Math.random() - 0.5) * 0.15, vy: (Math.random() - 0.5) * 0.15, phase: Math.random() * Math.PI * 2 }); }

    }, [theme]); // RE-RUN ONLY IF THEME CHANGES

    // EFFECT 2: ANIMATION LOOP (Controlled by 'active' prop)
    useEffect(() => {
        if (!active) {
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
                animationFrameRef.current = null;
            }
            return;
        }

        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d', { alpha: false });
        if (!ctx) return;

        // --- PALETTE RE-DEF (Lightweight) ---
        const PALETTES = {
            dark: { bg: '#020205', neon: '#00ffcc', neonDim: '#008866', wire: '#555577', lampOff: '#2a2a2a', lampOn: '#ccffff', rabbit: '#ffffff', firefly: '#ccff66' },
            light: { bg: '#f0f4f8', neon: '#334155', neonDim: '#94a3b8', wire: '#94a3b8', lampOff: '#e2e8f0', lampOn: '#0ea5e9', rabbit: '#0f172a', firefly: '#f59e0b' }
        };
        const PALETTE = PALETTES[theme];
        const W = 480;
        const H = 270;
        const FLOOR_Y = H * 0.85;

        // Helper: Draw Text Bubble
        const drawBubble = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number) => {
            const padding = 10;
            const lineHeight = 12;
            const maxWidth = 200;

            // Simple word wrap
            const words = text.split(' ');
            let line = '';
            const lines = [];

            ctx.font = '10px monospace'; // Fallback

            for (let n = 0; n < words.length; n++) {
                const testLine = line + words[n] + ' ';
                const metrics = ctx.measureText(testLine);
                const testWidth = metrics.width;
                if (testWidth > maxWidth && n > 0) {
                    lines.push(line);
                    line = words[n] + ' ';
                } else {
                    line = testLine;
                }
            }
            lines.push(line);

            const bubbleW = maxWidth + padding * 2;
            const bubbleH = lines.length * lineHeight + padding * 2;
            const bx = Math.min(Math.max(x - bubbleW / 2, 10), W - bubbleW - 10);
            const by = Math.max(y - bubbleH - 20, 10);

            // Draw Box
            ctx.fillStyle = theme === 'dark' ? 'rgba(0,0,0,0.9)' : 'rgba(255,255,255,0.9)';
            ctx.strokeStyle = PALETTE.neon;
            ctx.lineWidth = 1;
            ctx.fillRect(bx, by, bubbleW, bubbleH);
            ctx.strokeRect(bx, by, bubbleW, bubbleH);

            // Draw Text
            ctx.fillStyle = theme === 'dark' ? '#fff' : '#000';
            ctx.textBaseline = 'top';
            ctx.font = '10px "Courier New", monospace'; // Pixel-ish font look

            lines.forEach((l, i) => {
                ctx.fillText(l.trim(), bx + padding, by + padding + (i * lineHeight));
            });

            // Tail
            ctx.beginPath();
            ctx.moveTo(bx + bubbleW / 2, by + bubbleH);
            ctx.lineTo(bx + bubbleW / 2 + 5, by + bubbleH + 5);
            ctx.lineTo(bx + bubbleW / 2 + 10, by + bubbleH);
            ctx.fill();
            ctx.stroke();
        };

        const drawFlickeringWire = (ctx: CanvasRenderingContext2D, x: number, length: number, time: number, index: number, lampIndex: number) => {
            const sway = Math.sin(time + index) * 2;
            const endX = x + sway;
            ctx.strokeStyle = PALETTE.wire;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.quadraticCurveTo(x, length / 2, endX, length);
            ctx.stroke();

            const isActive = lampStatesRef.current[lampIndex];

            const basePulse = Math.sin(time * 3 + index) * 0.3 + 0.7;
            const glitch = Math.random() > 0.96 ? 0.1 : 1.0;
            const intensity = isActive ? 0.9 + Math.random() * 0.1 : basePulse * glitch * 0.2;

            ctx.save();
            if (intensity > 0.3 || isActive) {
                // HALO EFFECT
                ctx.shadowBlur = isActive ? 20 : 10 * intensity;
                ctx.shadowColor = isActive ? PALETTE.neon : PALETTE.neon;
                ctx.fillStyle = theme === 'dark' ? `rgba(200, 255, 255, ${isActive ? 1 : intensity})` : PALETTE.lampOn;
            } else {
                ctx.shadowBlur = 0;
                ctx.fillStyle = PALETTE.lampOff;
            }

            // Draw Bulb
            ctx.beginPath();
            ctx.arc(endX, length + 4, isActive ? 5 : 3, 0, Math.PI * 2);
            ctx.fill();

            // Extra Glow Ring if active
            if (isActive) {
                ctx.strokeStyle = PALETTE.neon;
                ctx.lineWidth = 1;
                ctx.globalAlpha = 0.5;
                ctx.beginPath();
                ctx.arc(endX, length + 4, 8 + Math.sin(time * 10) * 2, 0, Math.PI * 2);
                ctx.stroke();
                ctx.globalAlpha = 1.0;
            }

            ctx.restore();
        };

        const updateAndDrawRabbit = (ctx: CanvasRenderingContext2D, rabbit: any) => {
            const rx = Math.floor(rabbit.x);
            const ry = Math.floor(rabbit.y);

            if (rabbit.state === 'sleeping') {
                // Logic for sleeping (Zzzz particles)
                rabbit.timer++;
                if (rabbit.timer > 60) {
                    if (Math.random() > 0.5) {
                        // Spawn Z
                        // reuse bubble logic or quick draw? Let's just draw transient Zs here? 
                        // Better to add to a separate particle list if we want them to persist. 
                        // For simplicity, let's use the rabbit object to store active Zs?
                        if (!rabbit.zs) rabbit.zs = [];
                        rabbit.zs.push({ x: rx + 5, y: ry - 10, vy: -0.2, life: 0, char: Math.random() > 0.5 ? 'z' : 'Z' });
                    }
                    rabbit.timer = 0;
                }

                // Update Zs
                if (rabbit.zs) {
                    ctx.fillStyle = theme === 'dark' ? '#fff' : '#000';
                    ctx.font = '8px monospace';
                    rabbit.zs = rabbit.zs.filter((z: any) => {
                        z.y += z.vy;
                        z.x += Math.sin(z.life * 0.1) * 0.2;
                        z.life++;
                        ctx.globalAlpha = Math.max(0, 1 - z.life / 100);
                        ctx.fillText(z.char, z.x, z.y);
                        ctx.globalAlpha = 1.0;
                        return z.life < 100;
                    });
                }

                // Draw Sleeping Rabbit (Lying down)
                ctx.fillStyle = PALETTE.rabbit;
                // Body (wider, lower)
                ctx.fillRect(rx, ry - 3, 8, 3);
                // Head (resting)
                ctx.fillRect(rx + 6, ry - 5, 3, 3);
                // Ears (back)
                ctx.fillRect(rx + 5, ry - 6, 2, 1);

                return;
            }

            if (rabbit.state === 'jumping') {
                rabbit.x += rabbit.vx; rabbit.y += rabbit.vy; rabbit.vy += 0.2;
                if (rabbit.y >= FLOOR_Y) { rabbit.y = FLOOR_Y; rabbit.vx = 0; rabbit.vy = 0; rabbit.state = 'idle'; rabbit.timer = 50 + Math.random() * 100; }
            } else {
                rabbit.timer--;
                if (rabbit.timer <= 0) {
                    rabbit.state = 'jumping'; rabbit.vy = -2 - Math.random() * 2;
                    rabbit.dir = (rabbit.x < 20) ? 1 : (rabbit.x > 460) ? -1 : Math.random() > 0.5 ? 1 : -1;
                    rabbit.vx = rabbit.dir * (0.5 + Math.random());
                }
            }
            ctx.fillStyle = PALETTE.rabbit;
            ctx.fillRect(rx, ry - 4, 6, 4);
            const headOffset = rabbit.dir === 1 ? 4 : -2;
            ctx.fillRect(rx + headOffset, ry - 7, 4, 4);
            ctx.fillRect(rx + headOffset + 1, ry - 10, 1, 3);
            if (rabbit.state === 'idle' && Math.floor(Date.now() / 200) % 2 === 0) ctx.fillRect(rx + headOffset + 3, ry - 9, 1, 2);
            else ctx.fillRect(rx + headOffset + 3, ry - 10, 1, 3);
        };

        const spawnBubble = () => { if (Math.random() > 0.985) bubblesRef.current.push({ x: Math.random() * W, y: FLOOR_Y + Math.random() * 5, speed: 0.1 + Math.random() * 0.15, life: 0, maxLife: 250, wobble: Math.random() * Math.PI * 2, state: 'rising' }); };
        const updateAndDrawBubbles = (ctx: CanvasRenderingContext2D, time: number) => {
            bubblesRef.current = bubblesRef.current.filter(b => {
                if (b.state === 'rising') {
                    b.y -= b.speed; b.life++;
                    const bx = Math.floor(b.x + Math.sin(time * 1.5 + b.wobble) * 2); const by = Math.floor(b.y);
                    ctx.fillStyle = theme === 'dark' ? 'rgba(200, 255, 255, 0.25)' : 'rgba(0,0,0,0.1)';
                    ctx.fillRect(bx, by, 4, 4); ctx.clearRect(bx + 1, by + 1, 2, 2);
                    ctx.fillStyle = theme === 'dark' ? '#ffffff' : '#000000';
                    ctx.fillRect(bx + 1, by, 1, 1);
                    if (b.life > b.maxLife || Math.random() > 0.998) { b.state = 'popping'; b.life = 0; }
                    return true;
                } else if (b.state === 'popping') {
                    b.life++; const bx = Math.floor(b.x + Math.sin(time * 1.5 + b.wobble) * 2); const by = Math.floor(b.y);
                    ctx.fillStyle = PALETTE.lampOn;
                    if (b.life < 8) { const o = Math.floor(b.life / 2) + 1; ctx.fillRect(bx - o, by - o, 1, 1); ctx.fillRect(bx + o + 2, by - o, 1, 1); ctx.fillRect(bx - o, by + o + 2, 1, 1); ctx.fillRect(bx + o + 2, by + o + 2, 1, 1); return true; }
                    return false;
                } return false;
            });
        };

        const updateAndDrawFireflies = (ctx: CanvasRenderingContext2D, time: number) => {
            ctx.fillStyle = PALETTE.firefly;
            firefliesRef.current.forEach(f => {
                f.x += f.vx; f.y += f.vy; if (f.x < 0) f.x = W; if (f.x > W) f.x = 0; if (f.y < 0) f.y = FLOOR_Y; if (f.y > FLOOR_Y) f.y = 0;
                ctx.globalAlpha = Math.max(0, 0.4 + Math.sin(time * 1.5 + f.phase) * 0.4); ctx.fillRect(Math.floor(f.x), Math.floor(f.y), 1, 1);
            });
            ctx.globalAlpha = 1.0;
        };

        // --- RENDER LOOP ---
        let time = 0;
        time = Math.random() * 100;

        if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);

        const render = () => {
            if (!activeRef.current) return;
            time += 0.02;

            ctx.fillStyle = PALETTE.bg;
            ctx.fillRect(0, 0, W, H);
            // Ensure buffer is ready
            if (bufferRef.current) ctx.drawImage(bufferRef.current, 0, 0);

            updateAndDrawFireflies(ctx, time);

            // Wires with Interaction Logic
            drawFlickeringWire(ctx, 140, 90, time, 1, 1);
            drawFlickeringWire(ctx, 230, 180, time, 2, 2);
            drawFlickeringWire(ctx, 300, 70, time, 3, 3);
            drawFlickeringWire(ctx, 60, 80, time, 4, 0);

            // Entities
            rabbitsRef.current.forEach(rabbit => updateAndDrawRabbit(ctx, rabbit));
            spawnBubble();
            updateAndDrawBubbles(ctx, time);

            // SECRET MESSAGE RENDER
            if (showSecretRef.current && lampStatesRef.current[1] && lampStatesRef.current[2]) {
                const rabbit = rabbitsRef.current[0];
                if (rabbit) {
                    drawBubble(ctx, secretText, rabbit.x, rabbit.y);
                }
            } else {
                if (showSecretRef.current && (!lampStatesRef.current[1] || !lampStatesRef.current[2])) {
                    showSecretRef.current = false;
                }
            }

            // --- RENDU VÉGÉTATION ALIEN (GLOW) ---
            ctx.save();
            ctx.shadowBlur = 0; // Disable shadow for vegetation body for perf, or keep low
            // Batch Vines
            ctx.fillStyle = PALETTE.neon;
            ctx.beginPath();
            vinesRef.current.forEach(v => {
                const swayBase = Math.sin(time * 0.5 + v.offset) * 2;
                for (let i = 0; i < v.length; i++) {
                    const twist = Math.sin(i * 0.2 + v.x) * 2;
                    const sway = swayBase * (i / v.length);
                    const curX = Math.floor(v.x + twist + sway);
                    const curY = Math.floor(v.y + i);
                    ctx.rect(curX, curY, 1, 1);
                    if ((i * 7 + v.x) % 11 < 1) {
                        const dir = (i % 2 === 0) ? 1 : -1;
                        ctx.rect(curX + dir, curY, 1, 1);
                    }
                }
            });
            ctx.fill();

            // Vine Tips (separate fill for color)
            ctx.beginPath();
            ctx.fillStyle = theme === 'dark' ? '#ffffff' : PALETTE.lampOn;
            vinesRef.current.forEach(v => {
                const swayBase = Math.sin(time * 0.5 + v.offset) * 2;
                const tipTwist = Math.sin(v.length * 0.2 + v.x) * 2;
                const tipSway = swayBase;
                const tipX = Math.floor(v.x + tipTwist + tipSway);
                ctx.rect(tipX, Math.floor(v.y + v.length), 1, 1);
            });
            ctx.fill();

            // Stalks
            ctx.beginPath();
            ctx.strokeStyle = PALETTE.neonDim;
            ctx.lineWidth = 1;
            /* Stalks need stroke */
            stalksRef.current.forEach(s => {
                const sway = Math.sin(time + s.offset) * 1.5;
                const tipX = Math.floor(s.x + sway);
                ctx.moveTo(s.x, s.y);
                ctx.lineTo(tipX, s.y - s.h);
            });
            ctx.stroke();

            // Stalk Bulbs
            ctx.beginPath();
            ctx.fillStyle = PALETTE.neon;
            stalksRef.current.forEach(s => {
                if (s.hasBulb) {
                    const sway = Math.sin(time + s.offset) * 1.5;
                    const tipX = Math.floor(s.x + sway);
                    ctx.rect(tipX - 1, Math.floor(s.y - s.h - 1), 3, 2);
                }
            });
            ctx.fill();

            // Stalk Highlights
            ctx.beginPath();
            ctx.fillStyle = theme === 'dark' ? '#ffffff' : PALETTE.brickHighlight;
            stalksRef.current.forEach(s => {
                if (s.hasBulb) {
                    const sway = Math.sin(time + s.offset) * 1.5;
                    const tipX = Math.floor(s.x + sway);
                    ctx.rect(tipX, Math.floor(s.y - s.h), 1, 1);
                }
            });
            ctx.fill();

            // Grass
            ctx.beginPath();
            ctx.fillStyle = PALETTE.neon;
            grassRef.current.forEach(g => {
                const sway = Math.sin(time * g.speed) * 1;
                ctx.rect(Math.floor(g.x + sway), Math.floor(FLOOR_Y - g.h), 1, g.h);
            });
            ctx.fill();
            ctx.restore();

            // --- REFLET EAU (Optimized) ---
            const waterTop = FLOOR_Y + 4;
            ctx.fillStyle = PALETTE.bg;
            ctx.fillRect(0, waterTop, W, H - waterTop);

            // Batch water slices slightly? No, drawImage can't be batched easily.
            // Reduce frequency: draw every 2nd line, scale up? 
            // Or just keep it but check bounds.
            for (let y = waterTop; y < H; y++) {
                const depth = y - waterTop;
                // Only render reflection for close depth to save fillrate? 
                // Or step?
                if (depth % 2 !== 0) continue; // Skip every other line

                const sourceY = (FLOOR_Y + 4) - depth;
                if (sourceY > 0) {
                    const wave = Math.sin(depth * 0.1 + time * 2) * (depth * 0.05);
                    ctx.globalAlpha = Math.max(0.1, 0.6 - (depth / 150));
                    // Draw 2px high slice to fill gap
                    ctx.drawImage(canvas, 0, sourceY, W, 1, wave, y, W, 2);
                }
            }
            ctx.globalAlpha = 1.0;

            // Scanlines (Batched)
            ctx.beginPath();
            ctx.fillStyle = theme === 'dark' ? "rgba(0, 0, 0, 0.3)" : "rgba(255, 255, 255, 0.1)";
            for (let y = 0; y < H; y += 2) {
                ctx.rect(0, y, W, 1);
            }
            ctx.fill();

            animationFrameRef.current = requestAnimationFrame(render);
        };

        animationFrameRef.current = requestAnimationFrame(render);

        return () => {
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        };
    }, [theme, active]);

    return (
        <div className="fixed inset-0 flex items-center justify-center w-full h-full bg-black overflow-hidden z-0">
            <div className="relative w-full h-full">
                <canvas
                    ref={canvasRef}
                    onClick={handleCanvasClick}
                    className="w-full h-full block object-cover cursor-crosshair"
                    style={{
                        imageRendering: 'pixelated',
                        filter: 'contrast(1.15) brightness(1.1) saturate(1.1)'
                    }}
                />
                <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay"></div>
            </div>
        </div>
    );
};

export default NeoRetroScene;
