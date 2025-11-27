import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface RightDrawerProps {
    open: boolean;
    onClose: () => void;
    children: React.ReactNode;
    anchorRef: React.RefObject<HTMLElement | null>;
    width?: number;
}

export const RightDrawer: React.FC<RightDrawerProps> = ({
    open,
    onClose,
    children,
    anchorRef,
    width = 280,
}) => {
    const drawerRef = useRef<HTMLDivElement>(null);
    const [position, setPosition] = useState({ top: 0, left: 0, height: 0 });
    const [visible, setVisible] = useState(false);
    const [animating, setAnimating] = useState(false);

    useEffect(() => {
        const updatePosition = () => {
            if (anchorRef.current) {
                const rect = anchorRef.current.getBoundingClientRect();
                setPosition({
                    top: rect.top + window.scrollY,
                    left: rect.right + window.scrollX,
                    height: rect.height,
                });
            }
        };

        updatePosition();

        window.addEventListener('resize', updatePosition);
        window.addEventListener('scroll', updatePosition, true);

        return () => {
            window.removeEventListener('resize', updatePosition);
            window.removeEventListener('scroll', updatePosition, true);
        };
    }, [anchorRef]);

    useEffect(() => {
        if (open) {
            setVisible(true);
            requestAnimationFrame(() => setAnimating(true));
        } else {
            setAnimating(false);
        }
    }, [open]);

    const handleTransitionEnd = () => {
        if (!open) {
            setVisible(false);
        }
    };

    const drawerStyle: React.CSSProperties = {
        position: 'absolute',
        top: position.top - 10,
        left: position.left + 20,
        height: "60dvh",
        width,
        transform: animating ? 'translateX(0)' : `translateX(-100%)`,
        transition: 'transform 0.4s ease-in-out',
        zIndex: 9999,
        visibility: visible ? 'visible' : 'hidden',
    };

    return createPortal(
        <div
            ref={drawerRef}
            style={drawerStyle}
            onTransitionEnd={handleTransitionEnd}
            className={`
                rounded-md overflow-y-auto shadow-lg border-l
                bg-white text-black border-gray-200
                dark:bg-gray-900 dark:text-white dark:border-gray-700
            `}
        >
            <div className="flex justify-between items-center px-4 py-2 border-b border-gray-200 dark:border-gray-700">
                <h4 className="font-semibold">Parameters</h4>
                <button
                    onClick={onClose}
                    className="text-xl hover:text-red-500 dark:hover:text-red-400"
                    aria-label="Close drawer"
                >
                    &times;
                </button>
            </div>
            <div className="p-4">{children}</div>
        </div>,
        document.body
    );
};
