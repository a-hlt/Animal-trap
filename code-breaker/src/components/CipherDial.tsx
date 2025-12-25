import React from 'react';
import { Pigpen } from './Pigpen';

interface CipherDialProps {
    id: number;
    rotation: number;
    symbols: string[]; // [Top, Right, Bottom, Left]
    onRotate: () => void;
    showScanner?: boolean;
}

export const CipherDial: React.FC<CipherDialProps> = ({ rotation, symbols, onRotate, showScanner = true }) => {
    return (
        <div className="flex flex-col items-center relative group">
            {/* Scanner Indicator - Laser Sight */}
            <div className={`absolute -top-6 left-1/2 -translate-x-1/2 flex flex-col items-center z-20 pointer-events-none transition-all duration-300 ${showScanner ? 'opacity-100' : 'opacity-0'}`}>
                <div className="w-1 h-4 bg-neon shadow-[0_0_10px_#33ff00]"></div>
                <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-neon"></div>
            </div>

            <div
                onClick={onRotate}
                className="w-40 h-40 relative flex items-center justify-center cursor-pointer transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]"
                style={{ transform: `rotate(${rotation}deg)` }}
            >
                {/* Outer Ring */}
                <div className="absolute inset-0 border-2 border-neon/50 rounded-full border-dashed animate-[spin_60s_linear_infinite]"></div>

                {/* Inner Hub - Hexagon Shape via Clip Path or just Circle */}
                <div className="w-36 h-36 bg-egg/90 border border-neon rounded-full shadow-[0_0_15px_rgba(51,255,0,0.1)] 
                        grid grid-cols-2 grid-rows-2 overflow-hidden relative backdrop-blur-sm group-hover:shadow-[0_0_30px_rgba(51,255,0,0.3)] transition-shadow">

                    {/* Center Crosshair */}
                    <div className="absolute inset-0 pointer-events-none">
                        <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-neon/20 -translate-x-1/2"></div>
                        <div className="absolute left-0 right-0 top-1/2 h-[1px] bg-neon/20 -translate-y-1/2"></div>
                        <div className="absolute top-1/2 left-1/2 w-4 h-4 border border-neon/40 -translate-x-1/2 -translate-y-1/2 rounded-full"></div>
                    </div>

                    {/* Symbols */}
                    <div className="flex items-center justify-center p-2">
                        <div style={{ transform: 'rotate(0deg)' }}><Pigpen letter={symbols[0]} className="w-8 h-8" /></div>
                    </div>
                    <div className="flex items-center justify-center p-2">
                        <div style={{ transform: 'rotate(90deg)' }}><Pigpen letter={symbols[1]} className="w-8 h-8" /></div>
                    </div>
                    <div className="flex items-center justify-center p-2">
                        <div style={{ transform: 'rotate(-90deg)' }}><Pigpen letter={symbols[3]} className="w-8 h-8" /></div>
                    </div>
                    <div className="flex items-center justify-center p-2">
                        <div style={{ transform: 'rotate(180deg)' }}><Pigpen letter={symbols[2]} className="w-8 h-8" /></div>
                    </div>
                </div>
            </div>
        </div>
    );
};
