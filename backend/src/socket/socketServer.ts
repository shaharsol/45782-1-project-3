import { Server as HttpServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import config from 'config';

let io: SocketIOServer;

export function initSocketServer(httpServer: HttpServer): SocketIOServer {
    io = new SocketIOServer(httpServer, {
        cors: {
            origin: '*',
            methods: ['GET', 'POST']
        }
    });

    io.on('connection', (socket) => {
        socket.on('disconnect', () => {
            // Client disconnected
        });
    });
    return io;
}

export function getIO(): SocketIOServer {
    if (!io) {
        throw new Error('Socket.IO not initialized!');
    }
    return io;
}

// Event types for type safety
export enum SocketEvents {
    VACATION_FOLLOWED = 'vacation:followed',
    VACATION_UNFOLLOWED = 'vacation:unfollowed',
    VACATION_LIKE_UPDATE = 'vacation:like-update'
}


