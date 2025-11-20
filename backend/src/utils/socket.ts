import { getIO, SocketEvents } from '../socket/socketServer';
import Follower from '../models/Follower';

/**
 * Emits a vacation like update event via Socket.IO
 * @param vacationId - Vacation ID
 * @param action - Action type ('followed' or 'unfollowed')
 */
export async function emitVacationLikeUpdate(vacationId: number, action: 'followed' | 'unfollowed'): Promise<void> {
    const followersCount = await Follower.count({ where: { vacationId } });
    const io = getIO();
    
    io.emit(SocketEvents.VACATION_LIKE_UPDATE, {
        vacationId,
        followersCount,
        action
    });
}

