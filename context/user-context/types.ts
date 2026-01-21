export type UserContextType = {
  state: {
    currentUser: User | null;
    isLoading: boolean;
    error: string | null;
    authToken: string | null;
    isInitialized: boolean;
    isAuthenticated: boolean;
  };
  actions: {
    login: (data: LoginData) => Promise<User>;
    register: (data: RegisterData) => Promise<User>;
    getCurrentUser: () => Promise<User | null>;
    getUserProfile: () => Promise<User | null>;
    updateUserProfile: (data: UpdateProfileData) => Promise<User>;
    updateProfilePicture: (avatar: string) => Promise<{ avatar: string }>;
    removeProfilePicture: () => Promise<{ avatar: string | null }>;
    logout: () => Promise<void>;
    refreshToken: () => Promise<string | null>;
  };
};

export interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    phone?: string;
    avatar?: string | null;
    createdAt?: string;
    updatedAt?: string;
}

export interface LoginData {
    email: string;
    password: string;
}

export interface RegisterData {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: string;
    phone?: string;
}

export interface UpdateProfileData {
    firstName: string;
    lastName: string;
    phone?: string;
    dateOfBirth?: string | null;
    gender?: string | null;
}

export interface Context {
    state: {
        currentUser: User | null;
        isLoading: boolean;
        error: string | null;
        authToken: string | null;
        isInitialized: boolean;
        isAuthenticated: boolean;
    };
    actions: {
        login: (loginData: LoginData) => Promise<User>;
        register: (registerData: RegisterData) => Promise<User>;
        getCurrentUser: () => Promise<User | null>;
        logout: () => Promise<void>;
        refreshToken: () => Promise<string | null>;
        getUserProfile: () => Promise<User | null>;
        updateUserProfile: (userData: UpdateProfileData) => Promise<User>;
        updateProfilePicture: (avatar: string) => Promise<{ avatar: string }>;
        removeProfilePicture: () => Promise<{ avatar: string | null }>;
    };
}