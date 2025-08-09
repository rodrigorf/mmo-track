export default {
  expo: {
    name: "MMOTrack",
    slug: "mmo-track",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/images/icon.png",
    scheme: "myapp",
    userInterfaceStyle: "automatic",
    newArchEnabled: true,
    owner: "rodrigoreisf",
    splash: {
      image: "./assets/images/splash.png",
      resizeMode: "cover",
      backgroundColor: "#8B5CF6"
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.rodrigoreisf.mmotrack"
    },
    android: {
      package: "com.rodrigoreisf.mmotrack",
      versionCode: 1,
      adaptiveIcon: {
        foregroundImage: "./assets/images/icon.png",
        backgroundColor: "#ffffff"
      },
      splash: {
        image: "./assets/images/splash.png",
        resizeMode: "cover",
        backgroundColor: "#8B5CF6",
        mdpi: "./assets/images/splash.png",
        hdpi: "./assets/images/splash.png",
        xhdpi: "./assets/images/splash.png",
        xxhdpi: "./assets/images/splash.png",
        xxxhdpi: "./assets/images/splash.png"
      }
    },
    web: {
      bundler: "metro",
      output: "single",
      favicon: "./assets/images/favicon.png"
    },
    plugins: [
      "expo-router",
      "expo-font",
      "expo-web-browser",
      "expo-splash-screen"
    ],
    experiments: {
      typedRoutes: true
    },
    sdkVersion: "53.0.0",
    extra: {
      eas: {
        projectId: "3e1c6439-662f-491d-835c-77233eba7f4a"
      },
      GOOGLE_CLIENT_ID_ANDROID: "687984562433-hf2u5c6ba6svfsntb3cj7abl487so63g.apps.googleusercontent.com",
      SUPABASE_URL: 'https://xkhqfnyaoaodtxjpolsy.supabase.co',
      SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhraHFmbnlhb2FvZHR4anBvbHN5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMxNDE4MTQsImV4cCI6MjA2ODcxNzgxNH0.Cc25jfH56A-tWTfuivN5NTXXezidHuarH3JOnmbU93Y',
    },
  },
};
