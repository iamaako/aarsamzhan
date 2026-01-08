
export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000/api';

export const getAuthHeaders = () => {
    let sessionId = '';
    if (typeof window !== 'undefined') {
        sessionId = localStorage.getItem('session_id') || '';
        if (!sessionId) {
            sessionId = 'sess_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
            localStorage.setItem('session_id', sessionId);
        }
    }
    return {
        'X-Session-ID': sessionId
    };
};
