
import React, { useEffect, useState } from 'react';
import { CheckCircleIcon, XCircleIcon, InformationCircleIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

// Fallback UUID generator for environments where crypto.randomUUID is not available
const generateUUID = (): string => {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }
    // Fallback using crypto.getRandomValues
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
            const r = crypto.getRandomValues(new Uint8Array(1))[0] % 16;
            const v = c === 'x' ? r : (r & 0x3) | 0x8;
            return v.toString(16);
        });
    }
    // Final fallback using Math.random
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
    });
};

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
    id: string;
    message: string;
    type: ToastType;
    duration?: number;
}

interface ToastContainerProps {
    toasts: Toast[];
    onRemove: (id: string) => void;
}

const ToastItem: React.FC<{ toast: Toast; onRemove: () => void }> = ({ toast, onRemove }) => {
    const [isExiting, setIsExiting] = useState(false);

    useEffect(() => {
        const duration = toast.duration || 3000;
        const exitTimer = setTimeout(() => {
            setIsExiting(true);
        }, duration);

        const removeTimer = setTimeout(() => {
            onRemove();
        }, duration + 300); // Wait for exit animation

        return () => {
            clearTimeout(exitTimer);
            clearTimeout(removeTimer);
        };
    }, [toast, onRemove]);

    const icons = {
        success: <CheckCircleIcon className="w-5 h-5 text-green-400" />,
        error: <XCircleIcon className="w-5 h-5 text-red-400" />,
        warning: <ExclamationTriangleIcon className="w-5 h-5 text-yellow-400" />,
        info: <InformationCircleIcon className="w-5 h-5 text-blue-400" />,
    };

    const colors = {
        success: 'border-green-500/50 bg-green-950/90',
        error: 'border-red-500/50 bg-red-950/90',
        warning: 'border-yellow-500/50 bg-yellow-950/90',
        info: 'border-blue-500/50 bg-blue-950/90',
    };

    return (
        <div
            className={`
        flex items-center gap-3 px-4 py-3 rounded-lg border backdrop-blur-xl
        shadow-2xl min-w-[300px] max-w-md
        transition-all duration-300 ease-out
        ${colors[toast.type]}
        ${isExiting
                    ? 'opacity-0 translate-x-full scale-95'
                    : 'opacity-100 translate-x-0 scale-100 animate-in slide-in-from-bottom-4'
                }
      `}
        >
            <div className="flex-shrink-0">{icons[toast.type]}</div>
            <p className="text-sm text-zinc-100 font-medium flex-1">{toast.message}</p>
            <button
                onClick={() => setIsExiting(true)}
                className="flex-shrink-0 text-zinc-400 hover:text-zinc-200 transition-colors"
            >
                <XCircleIcon className="w-4 h-4" />
            </button>
        </div>
    );
};

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onRemove }) => {
    return (
        <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
            {toasts.map((toast) => (
                <div key={toast.id} className="pointer-events-auto">
                    <ToastItem toast={toast} onRemove={() => onRemove(toast.id)} />
                </div>
            ))}
        </div>
    );
};

// Hook for managing toasts
export const useToast = () => {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const showToast = (message: string, type: ToastType = 'info', duration?: number) => {
        const id = generateUUID();
        const toast: Toast = { id, message, type, duration };
        setToasts((prev) => [...prev, toast]);
    };

    const dismissToast = (id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    };

    return { toasts, showToast, dismissToast };
};
