import { useContext } from 'react';
import { UserContext } from './context';

const useUser = () => {
    const {
        state: {
            currentUser,
            isLoading,
            error,
            authToken,
            isInitialized,
            isAuthenticated,
        },
        actions: {
            login,
            register,
            getCurrentUser,
            getUserProfile,
            updateUserProfile,
            updateProfilePicture,
            removeProfilePicture,
            logout,
            refreshToken,
        },
    } = useContext(UserContext);

    return {
        currentUser,
        isLoading,
        error,
        authToken,
        isInitialized,
        isAuthenticated,
        login,
        register,
        getCurrentUser,
        getUserProfile,
        updateUserProfile,
        updateProfilePicture,
        removeProfilePicture,
        logout,
        refreshToken,
    };
};

export default useUser;