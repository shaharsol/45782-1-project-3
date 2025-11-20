export interface Vacation {
    id: number;
    destination: string;
    description: string;
    startDate: string;
    endDate: string;
    price: number;
    imageFileName: string | null;
    followersCount?: number;
    isFollowing?: number;
    createdAt: string;
    updatedAt: string;
}

export interface VacationDraft {
    destination: string;
    description: string;
    startDate: string;
    endDate: string;
    price: number;
    imageFileName?: string | null;
}

