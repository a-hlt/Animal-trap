import React from 'react';

interface FluteGuideProps {
    direction: 'UP' | 'RIGHT' | 'DOWN' | 'LEFT';
}

export const FluteGuide: React.FC<FluteGuideProps> = ({ direction }) => {
    const rotationMap = {
        'UP': 'rotate-0',
        'RIGHT': 'rotate-90',
        'DOWN': 'rotate-180',
        'LEFT': '-rotate-90'
    };

    return (
        <div className={`text-[var(--arrow-color)] text-6xl mt-4 transition-all duration-500 transform ${rotationMap[direction]} drop-shadow-md`}>
            ↑
        </div>
    );
};
