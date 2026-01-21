// export const BACKEND_URL = 'https://new-moon-backend-production.up.railway.app/api';

export const BACKEND_URL = 'https://mobile-app-backend-fxt3.onrender.com/api';

// constants/environment.ts
import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * Get the correct API URL based on platform and environment
 * - Web: Use localhost
 * - Android Emulator: Use 10.0.2.2 (special alias for host machine)
 * - iOS Simulator: Use localhost (works on iOS simulator)
 * - Physical Device: Use your computer's local IP address
 */
const getApiUrl = (): string => {
    // For production, use your production URL
    if (__DEV__ === false) {
        return BACKEND_URL;
    }

    // Development URLs
    if (Platform.OS === 'web') {
        return BACKEND_URL;
    }

    if (Platform.OS === 'android') {
        // Android emulator needs special IP to access host machine
        return BACKEND_URL;
    }

    if (Platform.OS === 'ios') {
        // iOS simulator can use localhost
        return BACKEND_URL;
    }

    // Fallback for physical devices - you need to set your computer's IP
    // Find your IP: Windows (ipconfig), Mac/Linux (ifconfig or ip addr)
    // Example: return 'http://192.168.1.100:5001/api';
    console.warn('⚠️ Running on physical device. Update API_URL with your computer\'s local IP address');
    return BACKEND_URL;
};

export const API_URL = getApiUrl();

// Log the API URL for debugging
console.log('📡 API URL:', API_URL);

// Helper to check if we're running on a physical device
export const isPhysicalDevice = !Constants.isDevice ? false : Platform.OS !== 'web';

// Export your computer's local network IP for easy reference
// Update this with your actual IP address when testing on physical devices
export const LOCAL_NETWORK_IP = '192.168.1.100'; // ⚠️ UPDATE THIS

// Alternative API URL for physical devices
export const getPhysicalDeviceApiUrl = () => `http://${LOCAL_NETWORK_IP}:4000/api`;