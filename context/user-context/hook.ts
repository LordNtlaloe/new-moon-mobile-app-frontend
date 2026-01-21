import { useContext } from 'react';
import { UserContext } from './context';
import type { UserContextType } from './types'; // Make sure you export this from your context/types file

const useUser = () => {
  const context = useContext<UserContextType | undefined>(UserContext);

  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }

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
  } = context;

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
