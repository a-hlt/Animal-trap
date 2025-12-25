import React from 'react';
import { Pigpen } from './Pigpen';

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export const PigpenKey: React.FC = () => {
    return (
        <div className="w-full max-w-4xl p-6 border-t-2 border-neon/30 mt-12 bg-black/40 backdrop-blur-md">
            <h3 className="text-neon/70 text-center mb-4 tracking-[0.3em] text-sm">DECRYPTION KEY REFERENCE</h3>
            <div className="flex flex-wrap justify-center gap-6">
                {ALPHABET.split('').map(char => (
                    <div key={char} className="flex flex-col items-center gap-2 group w-10">
                        <Pigpen letter={char} className="w-8 h-8 opacity-80 group-hover:opacity-100 transition-opacity" />
                        <span className="text-xs text-neon/50 group-hover:text-neon font-bold">{char}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};
