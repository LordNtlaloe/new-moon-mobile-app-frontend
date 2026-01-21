// context/user-management-context/types.ts
export enum Role {
    ADMIN = "ADMIN",
    TRAINER = "TRAINER",
    CLIENT = "CLIENT"
}

export interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: Role;
    isVerified: boolean;
    createdAt: Date;
    updatedAt?: Date;
    phone?: string;
    department?: string;
    isActive?: boolean;
    trainerName?: string;
    profilePicture?: string;
}

export interface UserWithDetails extends User {
    clientProfile?: {
        phone?: string;
        assignedTrainer?: {
            firstName: string;
            lastName: string;
        };
    };
    staffProfile?: {
        department: string;
        isActive: boolean;
    };
    refreshTokens?: Array<{
        id: string;
        createdAt: Date;
        expiresAt: Date;
        revoked: boolean;
    }>;
}

export interface UserStats {
    totalUsers: number;
    byRole: {
        clients: number;
        trainers: number;
        admins: number;
    };
    verifiedUsers: number;
    unverifiedUsers: number;
    recentUsers: number;
}

export interface UserFilters {
    role?: Role;
    isVerified?: boolean;
    search?: string;
    page?: number;
    limit?: number;
    sortBy?: 'createdAt' | 'firstName' | 'email';
    sortOrder?: 'asc' | 'desc';
}

export interface BulkActionRequest {
    userIds: string[];
    action: 'delete' | 'verify' | 'unverify' | 'revoke_tokens';
}

export interface ApiResponse<T> {
    success: boolean;
    payload: T;
    error?: {
        message: string;
        status: number;
        code: number;
    };
}