import { io, Socket } from 'socket.io-client';

class SocketService {
    private socket: Socket | null = null;

    connect() {
        if (this.socket?.connected) {
            return this.socket;
        }

        // Connect to backend Socket.IO server
        this.socket = io(import.meta.env.VITE_REST_SERVER_URL.replace('/api/', ''), {
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5
        });

        this.socket.on('connect', () => {
            // Connected to Socket.IO server
        });

        this.socket.on('disconnect', () => {
            // Disconnected from Socket.IO server
        });

        this.socket.on('connect_error', () => {
            // Socket.IO connection error
        });

        return this.socket;
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
    }

    on(event: string, callback: (data: any) => void) {
        if (this.socket) {
            this.socket.on(event, callback);
        }
    }

    off(event: string, callback?: (data: any) => void) {
        if (this.socket) {
            this.socket.off(event, callback);
        }
    }

    emit(event: string, data?: any) {
        if (this.socket) {
            this.socket.emit(event, data);
        }
    }

    getSocket(): Socket | null {
        return this.socket;
    }
}

export default new SocketService();

// Event types to match backend
export enum SocketEvents {
    VACATION_FOLLOWED = 'vacation:followed',
    VACATION_UNFOLLOWED = 'vacation:unfollowed',
    VACATION_LIKE_UPDATE = 'vacation:like-update'
}

