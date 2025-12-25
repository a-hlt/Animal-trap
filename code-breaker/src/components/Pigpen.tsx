import React from 'react';

interface PigpenProps {
    letter: string;
    className?: string;
    strokeWidth?: number;
}

export const Pigpen: React.FC<PigpenProps> = ({ letter, className = "", strokeWidth = 8 }) => {
    const char = letter.toUpperCase();

    // SVG Configuration
    const size = 100;
    const center = size / 2;
    const dotSize = 12; // Radius

    // Helper to render lines
    const Line = ({ x1, y1, x2, y2 }: { x1: number, y1: number, x2: number, y2: number }) => (
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" />
    );

    // Helper for Dot
    const Dot = () => (
        <circle cx={center} cy={center} r={dotSize} fill="currentColor" />
    );

    const renderGlyph = (c: string): React.ReactNode => {
        switch (c) {
            // GROUPE 1: A-I (Grid #)
            case 'A': return <><Line x1={100} y1={0} x2={100} y2={100} /><Line x1={0} y1={100} x2={100} y2={100} /></>; // Droite, Bas
            case 'B': return <><Line x1={0} y1={0} x2={0} y2={100} /><Line x1={0} y1={100} x2={100} y2={100} /><Line x1={100} y1={0} x2={100} y2={100} /></>; // Gauche, Bas, Droite
            case 'C': return <><Line x1={0} y1={0} x2={0} y2={100} /><Line x1={0} y1={100} x2={100} y2={100} /></>; // Gauche, Bas

            case 'D': return <><Line x1={0} y1={0} x2={100} y2={0} /><Line x1={100} y1={0} x2={100} y2={100} /><Line x1={0} y1={100} x2={100} y2={100} /></>; // Haut, Droite, Bas
            case 'E': return <><Line x1={0} y1={0} x2={100} y2={0} /><Line x1={0} y1={100} x2={100} y2={100} /><Line x1={0} y1={0} x2={0} y2={100} /><Line x1={100} y1={0} x2={100} y2={100} /></>; // Haut, Bas, Gauche, Droite (Box)
            case 'F': return <><Line x1={0} y1={0} x2={100} y2={0} /><Line x1={0} y1={0} x2={0} y2={100} /><Line x1={0} y1={100} x2={100} y2={100} /></>; // Haut, Gauche, Bas

            case 'G': return <><Line x1={0} y1={0} x2={100} y2={0} /><Line x1={100} y1={0} x2={100} y2={100} /></>; // Haut, Droite
            case 'H': return <><Line x1={0} y1={0} x2={0} y2={100} /><Line x1={0} y1={0} x2={100} y2={0} /><Line x1={100} y1={0} x2={100} y2={100} /></>; // Gauche, Haut, Droite
            case 'I': return <><Line x1={0} y1={0} x2={100} y2={0} /><Line x1={0} y1={0} x2={0} y2={100} /></>; // Haut, Gauche

            // GROUPE 2: J-R (Grid # + Dot)
            case 'J': return <>{renderGlyph('A')}<Dot /></>;
            case 'K': return <>{renderGlyph('B')}<Dot /></>;
            case 'L': return <>{renderGlyph('C')}<Dot /></>;
            case 'M': return <>{renderGlyph('D')}<Dot /></>;
            case 'N': return <>{renderGlyph('E')}<Dot /></>;
            case 'O': return <>{renderGlyph('F')}<Dot /></>;
            case 'P': return <>{renderGlyph('G')}<Dot /></>;
            case 'Q': return <>{renderGlyph('H')}<Dot /></>;
            case 'R': return <>{renderGlyph('I')}<Dot /></>;

            // GROUPE 3: S-V (X Shape)
            // S: "Forme en V". Lignes partant du centre vers haut-gauche et haut-droite.
            case 'S': return <><Line x1={center} y1={center} x2={0} y2={0} /><Line x1={center} y1={center} x2={100} y2={0} /></>;

            // T: "Forme en >". Lignes partant du centre vers haut-gauche et bas-gauche.
            case 'T': return <><Line x1={center} y1={center} x2={0} y2={0} /><Line x1={center} y1={center} x2={0} y2={100} /></>;

            // U: "Forme en <". Lignes partant du centre vers haut-droite et bas-droite.
            case 'U': return <><Line x1={center} y1={center} x2={100} y2={0} /><Line x1={center} y1={center} x2={100} y2={100} /></>;

            // V: "Forme en ^". Lignes partant du centre vers bas-gauche et bas-droite.
            case 'V': return <><Line x1={center} y1={center} x2={0} y2={100} /><Line x1={center} y1={center} x2={100} y2={100} /></>;

            // GROUPE 4: W-Z (X Shape + Dot)
            case 'W': return <>{renderGlyph('S')}<Dot /></>;
            case 'X': return <>{renderGlyph('T')}<Dot /></>;
            case 'Y': return <>{renderGlyph('U')}<Dot /></>;
            case 'Z': return <>{renderGlyph('V')}<Dot /></>;

            default: return null;
        }
    };

    return (
        <div className={`relative inline-block ${className}`} title={letter}>
            <svg
                viewBox="0 0 100 100"
                className="w-full h-full overflow-visible"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                {renderGlyph(char)}
            </svg>
        </div>
    );
};
