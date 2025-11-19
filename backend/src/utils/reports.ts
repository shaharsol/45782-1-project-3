import Vacation from '../models/Vacation';
import Follower from '../models/Follower';

/**
 * Enriches vacations with follower counts
 * @param vacations - Array of vacation instances
 * @returns Enriched vacations with followersCount
 */
export async function enrichVacationsWithFollowers(vacations: Vacation[]) {
    const followers = await Follower.findAll();
    const followersByVacation = new Map<number, number>();
    
    followers.forEach(follower => {
        const current = followersByVacation.get(follower.vacationId) || 0;
        followersByVacation.set(follower.vacationId, current + 1);
    });

    return vacations.map((vacation) => ({
        ...vacation.toJSON(),
        followersCount: followersByVacation.get(vacation.id) || 0
    }));
}

