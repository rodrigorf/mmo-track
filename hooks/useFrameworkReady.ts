import { useEffect, useState } from 'react';

declare global {
  interface Window {
    frameworkReady?: () => void;
  }
}

export default function useFrameworkReady() {
  console.log('useFrameworkReady called');
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // This function is called when the framework is ready.
    window.frameworkReady?.();
    setIsReady(true);
  }, []); // Empty dependency array to run once on mount

  return { isReady };
}
