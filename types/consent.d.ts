export {};
declare global {
    interface Window {
        fuegoConsent?: {
            read: () => { analytics: boolean; expiresAt: number } | null;
            allowed: () => boolean;
            save: (analytics: boolean) => boolean;
            refresh: () => void;
            start: (gtmId: string, enabled?: boolean) => void;
        };
    }
}
