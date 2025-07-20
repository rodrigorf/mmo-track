import React from 'react';
import { useRouter } from 'expo-router';
import SplashScreen from '@/components/SplashScreen';

export default function SplashRoute() {
  const router = useRouter();

  const handleSplashFinish = () => {
    router.replace('/');
  };

  return <SplashScreen onFinish={handleSplashFinish} />;
}