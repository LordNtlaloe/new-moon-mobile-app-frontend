// app/(admin)/users/[id].tsx
import UserDetailScreen from '@/screens/user-management/user-details-screen';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';

export default function UserDetailPage() {
    const router = useRouter();

    // You can add any page-specific logic here
    useEffect(() => {
        // Page-specific setup if needed
        return () => {
            // Cleanup if needed
        };
    }, []);

    return (
        <UserDetailScreen />
    );
}