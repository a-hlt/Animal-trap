import React, { useEffect, useRef } from 'react';

interface WellCutsceneProps {
    onComplete?: () => void;
}

const WellCutscene: React.FC<WellCutsceneProps> = ({ onComplete }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const bufferRef = useRef<HTMLCanvasElement | null>(null);

    // Refs pour les entités
    const grassRef = useRef<any[]>([]);
    const rabbitRef = useRef<any>(null); // Un seul lapin principal pour cette scène
    const firefliesRef = useRef<any[]>([]);
    const vinesRef = useRef<any[]>([]);
    const rootsRef = useRef<any[]>([]); // Racines dans la terre
    const sfxRef = useRef<any[]>([]); // NOUVEAU : Référence pour les bruitages visuels

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d', { alpha: false });
        if (!ctx) return;

        // --- 1. CONFIGURATION (480x270) ---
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
        const PALETTE = {
            bg: '#020205',          // Fond (Ciel noir / Abysse)
            earth: '#0c0c15',       // Terre sombre (autour du puits)
            brickShadow: '#1a1a35',
            brickHighlight: '#8a4fff',
            neon: '#00ffcc',
            neonDim: '#008866',
            wire: '#555577',
            lampOff: '#2a2a2a',
            lampOn: '#ccffff',
            rabbit: '#ffffff',
            firefly: '#ccff66'
        };

        // SOL REMONTÉ pour voir la chute
        const SURFACE_Y = 60;
        const WELL_X = W / 2 - 40; // Début du trou
        const WELL_W = 80;         // Largeur du trou
        const WELL_CENTER_X = W / 2;

        // --- 3. ALGORITHME DE DESSIN ---

        const drawRuinedBrickStructure = (ctx: CanvasRenderingContext2D, startX: number, startY: number, w: number, h: number, erosionStrength = 0.5, isWellWall = false) => {
            const BRICK_W = 6;
            const BRICK_H = 4;
            const GAP = 1;

            for (let y = 0; y < h; y += BRICK_H) {
                const rowIndex = Math.floor(y / BRICK_H);
                const offsetX = (rowIndex % 2 !== 0) ? Math.floor(BRICK_W / 2) : 0;

                for (let x = 0; x < w; x += BRICK_W) {
                    const absX = Math.floor(startX + x + offsetX);
                    const absY = Math.floor(startY + y);

                    if (x + offsetX + BRICK_W > w) continue;

                    // Érosion (Moins forte pour les murs du puits pour qu'ils soient solides)
                    const relX = Math.abs((x + offsetX) - (w / 2)) / (w / 2);
                    const relY = Math.abs(y - (h / 2)) / (h / 2);
                    const edgeFactor = Math.max(relX, relY);
                    const survivalChance = 1.0 - (Math.pow(edgeFactor, 3) * erosionStrength) - (Math.random() * 0.05);

                    if (Math.random() < survivalChance) {
                        // Logique d'éclairage pour le puits
                        // Les briques donnant sur le vide (intérieur du puits) sont éclairées
                        let isHighlight = false;
                        if (isWellWall) {
                            // Si c'est le mur de gauche, le bord droit est éclairé
                            // Si c'est le mur de droite, le bord gauche est éclairé
                            const distToWellCenter = Math.abs((startX + x) - WELL_CENTER_X);
                            // Si on est proche du bord du trou (à +/- 10px près)
                            if (distToWellCenter < WELL_W / 2 + 10 && distToWellCenter > WELL_W / 2 - 10) {
                                isHighlight = true;
                            }
                        }

                        if (isHighlight) {
                            ctx.fillStyle = PALETTE.brickHighlight;
                        } else {
                            ctx.fillStyle = PALETTE.brickShadow;
                        }
                        ctx.fillRect(absX, absY, BRICK_W - GAP, BRICK_H - GAP);
                    }
                }
            }
        };

        // --- 4. SETUP VÉGÉTATION ET RACINES ---

        // Herbe (Uniquement sur la surface)
        if (grassRef.current.length === 0) {
            for (let i = 0; i < W; i += 2) {
                // Pas d'herbe au dessus du trou
                if (i > WELL_X && i < WELL_X + WELL_W) continue;

                if (Math.random() > 0.3) {
                    grassRef.current.push({
                        x: i,
                        h: 2 + Math.random() * 5,
                        speed: 1 + Math.random()
                    });
                }
            }
        }

        // Racines dans la terre (détail souterrain)
        if (rootsRef.current.length === 0) {
            for (let i = 0; i < 40; i++) {
                const side = Math.random() > 0.5 ? 'left' : 'right';
                const xBase = side === 'left' ? Math.random() * WELL_X : (WELL_X + WELL_W) + Math.random() * (W - (WELL_X + WELL_W));
                const yBase = SURFACE_Y + 10 + Math.random() * (H - SURFACE_Y);

                rootsRef.current.push({
                    x: xBase,
                    y: yBase,
                    length: 5 + Math.random() * 15,
                    color: '#2a2a3a' // Gris racine
                });
            }
        }

        // Lianes qui pendent DANS le puits
        if (vinesRef.current.length === 0) {
            // Mur Gauche
            for (let i = 0; i < 5; i++) {
                vinesRef.current.push({ x: WELL_X + 2, y: SURFACE_Y, length: 20 + Math.random() * 100 });
            }
            // Mur Droit
            for (let i = 0; i < 5; i++) {
                vinesRef.current.push({ x: WELL_X + WELL_W - 4, y: SURFACE_Y, length: 20 + Math.random() * 100 });
            }
        }

        // --- 5. LOGIQUE LAPIN (STATE MACHINE) ---
        // States: 'spawn', 'approach', 'jump', 'fall', 'gone'
        if (!rabbitRef.current) {
            rabbitRef.current = {
                x: -20, y: SURFACE_Y, vx: 0, vy: 0,
                state: 'spawn', timer: 0, dir: 1, rot: 0
            };
        }

        const updateRabbit = () => {
            const r = rabbitRef.current;

            if (r.state === 'spawn') {
                r.timer--;
                if (r.timer <= 0) {
                    r.state = 'approach';
                    r.x = -10; // Commence à gauche
                    r.y = SURFACE_Y;
                    r.dir = 1;
                    r.rot = 0;
                }
            }
            else if (r.state === 'approach') {
                // Petits sauts vers le puits
                if (Math.floor(Date.now() / 500) % 2 === 0) {
                    // Pause
                    r.vx = 0;
                } else {
                    // Avance
                    if (r.y >= SURFACE_Y) {
                        r.vy = -1.5; // Hop
                        r.vx = 1.5;
                        // BRUITAGE "paf"
                        sfxRef.current.push({
                            text: "paf",
                            x: r.x,
                            y: r.y - 12,
                            life: 30,
                            vy: -0.5,
                            followRabbit: false
                        });
                    }
                }
                // Gravité
                r.vy += 0.2;
                r.x += r.vx;
                r.y += r.vy;
                if (r.y > SURFACE_Y) { r.y = SURFACE_Y; r.vx = 0; }

                // Si arrive au bord du puits
                if (r.x > WELL_X - 10) {
                    r.state = 'jump';
                    r.vy = -3; // Grand saut
                    r.vx = 2;
                    // BRUITAGE "HOP !"
                    sfxRef.current.push({
                        text: "HOP !",
                        x: r.x,
                        y: r.y - 15,
                        life: 50,
                        vy: -0.8,
                        followRabbit: false
                    });
                }
            }
            else if (r.state === 'jump') {
                r.vy += 0.15;
                r.x += r.vx;
                r.y += r.vy;

                // Une fois au milieu du trou, passe en chute
                if (r.x > WELL_CENTER_X - 10) {
                    r.state = 'fall';
                    r.vx = 0; // Stop horizontal movement (plus ou moins)
                    // BRUITAGE LONG "pffffiiiiouuu"
                    sfxRef.current.push({
                        text: "pffffiiiiouuu",
                        x: r.x,
                        y: r.y,
                        life: 120,
                        vy: 0, // Ne monte pas, il va suivre le lapin (logic custom dans drawSFX)
                        followRabbit: true
                    });
                }
            }
            else if (r.state === 'fall') {
                r.vy += 0.15; // Accélération gravité
                if (r.vy > 8) r.vy = 8; // Terminal velocity
                r.y += r.vy;

                // Petit mouvement erratique de gauche à droite pendant la chute
                r.x = WELL_CENTER_X - 5 + Math.sin(r.y * 0.05) * 10;

                // Rotation (panique)
                r.rot += 0.2;

                // Sortie écran
                if (r.y > H + 20) {
                    r.state = 'gone'; // Stop rendering/updating
                    if (onComplete) onComplete();
                }
            }
        };

        const drawRabbit = (ctx: CanvasRenderingContext2D, r: any) => {
            if (r.state === 'spawn') return;

            ctx.save();
            ctx.translate(Math.floor(r.x), Math.floor(r.y));
            ctx.rotate(r.rot);

            ctx.fillStyle = PALETTE.rabbit;

            if (r.state === 'fall') {
                // Sprite chute (oreilles en haut, corps étiré)
                ctx.fillRect(-3, -6, 6, 8); // Corps
                ctx.fillRect(-4, -10, 2, 4); // Oreille G
                ctx.fillRect(2, -10, 2, 4); // Oreille D
                // Yeux (panique)
                ctx.fillStyle = '#000';
                ctx.fillRect(-2, -2, 1, 1);
                ctx.fillRect(1, -2, 1, 1);
            } else {
                // Sprite normal/saut
                const dir = r.dir;
                // Corps
                ctx.fillRect(-3, -4, 6, 4);
                // Tête
                const headOffset = dir === 1 ? 2 : -2;
                ctx.fillRect(headOffset - 2, -7, 4, 4);
                // Oreilles
                ctx.fillRect(headOffset, -10, 1, 3);
                ctx.fillRect(headOffset + 2, -10, 1, 3);
            }

            ctx.restore();
        };

        // --- 6. GESTION DES BRUITAGES VISUELS (SFX) ---
        const drawSFX = (ctx: CanvasRenderingContext2D) => {
            ctx.save();
            ctx.font = "10px monospace"; // Police simple style terminal
            ctx.fillStyle = "#ffffff";
            ctx.textAlign = "center";

            sfxRef.current = sfxRef.current.filter(s => {
                s.life--;

                if (s.followRabbit && rabbitRef.current) {
                    // Le texte suit le lapin qui tombe
                    s.x = rabbitRef.current.x + 20; // Un peu à droite
                    s.y = rabbitRef.current.y - 10;
                } else {
                    // Mouvement standard (monte doucement)
                    s.y += s.vy;
                }

                // Affichage
                // On fait clignoter un peu le texte long
                if (s.life > 10) {
                    ctx.globalAlpha = 1.0;
                    ctx.fillText(s.text, Math.floor(s.x), Math.floor(s.y));
                } else {
                    ctx.globalAlpha = s.life / 10; // Fade out
                    ctx.fillText(s.text, Math.floor(s.x), Math.floor(s.y));
                }

                return s.life > 0;
            });
            ctx.restore();
        };

        // --- 7. GÉNÉRATION SCÈNE STATIQUE (SOL + MURS) ---
        const generateStaticScene = () => {
            // Ciel / Vide
            bCtx.fillStyle = PALETTE.bg;
            bCtx.fillRect(0, 0, W, H);

            // Bloc Terre Gauche
            bCtx.fillStyle = PALETTE.earth;
            bCtx.fillRect(0, SURFACE_Y, WELL_X, H - SURFACE_Y);
            // Structure brique mur gauche puits
            drawRuinedBrickStructure(bCtx, WELL_X - 30, SURFACE_Y, 30, H - SURFACE_Y, 0.2, true);

            // Bloc Terre Droite
            bCtx.fillStyle = PALETTE.earth;
            bCtx.fillRect(WELL_X + WELL_W, SURFACE_Y, W - (WELL_X + WELL_W), H - SURFACE_Y);
            // Structure brique mur droit puits
            drawRuinedBrickStructure(bCtx, WELL_X + WELL_W, SURFACE_Y, 30, H - SURFACE_Y, 0.2, true);

            // Sol Surface (Ligne)
            bCtx.fillStyle = '#111';
            bCtx.fillRect(0, SURFACE_Y, WELL_X, 4);
            bCtx.fillRect(WELL_X + WELL_W, SURFACE_Y, W, 4);

            // Racines
            bCtx.fillStyle = '#222233';
            rootsRef.current.forEach(root => {
                bCtx.fillRect(root.x, root.y, 1, root.length);
                // Petits embranchements
                if (Math.random() > 0.5) bCtx.fillRect(root.x - 1, root.y + root.length / 2, 3, 1);
            });
        };

        generateStaticScene();


        // --- 8. BOUCLE RENDER ---
        let time = 0;

        const render = () => {
            time += 0.02;

            // 1. Dessin Background Statique
            ctx.drawImage(bufferRef.current, 0, 0);

            // 2. Végétation Dynamique
            ctx.save();
            ctx.shadowBlur = 10;
            ctx.shadowColor = PALETTE.neon;
            ctx.fillStyle = PALETTE.neon;

            // Herbe Surface
            grassRef.current.forEach(g => {
                const sway = Math.sin(time * g.speed) * 2;
                ctx.fillRect(g.x + sway, SURFACE_Y - g.h, 1, g.h);
            });

            // Lianes dans le puits
            vinesRef.current.forEach(v => {
                const sway = Math.sin(time + v.length * 0.1) * 2;
                // Dessin segmenté pour effet souple
                for (let i = 0; i < v.length; i++) {
                    const dx = Math.sin(i * 0.1 + time) * 2;
                    ctx.fillRect(Math.floor(v.x + dx), Math.floor(v.y + i), 1, 1);
                }
                // Bout lumineux
                ctx.fillStyle = '#fff';
                ctx.fillRect(Math.floor(v.x + Math.sin(v.length * 0.1 + time) * 2), Math.floor(v.y + v.length), 1, 1);
                ctx.fillStyle = PALETTE.neon;
            });
            ctx.restore();

            // 3. Lapin
            updateRabbit();
            drawRabbit(ctx, rabbitRef.current);

            // 4. Bruitages Visuels
            drawSFX(ctx);

            // 5. Lucioles (Partout)
            if (firefliesRef.current.length === 0) {
                for (let i = 0; i < 20; i++) firefliesRef.current.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.2, vy: (Math.random() - 0.5) * 0.2 });
            }
            ctx.fillStyle = PALETTE.firefly;
            firefliesRef.current.forEach(f => {
                f.x += f.vx; f.y += f.vy;
                if (f.x < 0) f.x = W; if (f.x > W) f.x = 0; if (f.y < 0) f.y = H; if (f.y > H) f.y = 0;
                ctx.globalAlpha = 0.5 + Math.sin(time * 3 + f.x) * 0.5;
                ctx.fillRect(Math.floor(f.x), Math.floor(f.y), 1, 1);
            });
            ctx.globalAlpha = 1.0;

            // 6. Post-Process (Scanlines)
            ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
            for (let y = 0; y < H; y += 2) ctx.fillRect(0, y, W, 1);

            // Vignette pour assombrir le bas du puits
            const grad = ctx.createLinearGradient(0, 0, 0, H);
            grad.addColorStop(0, 'transparent');
            grad.addColorStop(0.5, 'transparent');
            grad.addColorStop(1, 'rgba(0,0,0,0.8)');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, W, H);

            requestAnimationFrame(render);
        };

        const animId = requestAnimationFrame(render);
        return () => cancelAnimationFrame(animId);
    }, [onComplete]);

    return (
        <div className="fixed inset-0 w-full h-full bg-black overflow-hidden z-[100]">
            <canvas
                ref={canvasRef}
                className="w-full h-full block object-cover"
                style={{
                    imageRendering: 'pixelated',
                    filter: 'contrast(1.15) brightness(1.1) saturate(1.1)'
                }}
            />
            <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay"></div>
        </div>
    );
};

export default WellCutscene;
