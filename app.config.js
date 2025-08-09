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
    ios: {
      supportsTablet: true
    },
    android: {
      package: "com.rodrigoreisf.mmotrack",
      versionCode: 1,
      adaptiveIcon: {
        foregroundImage: "./assets/images/icon.png",
        backgroundColor: "#ffffff"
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
      "expo-web-browser"
    ],
    experiments: {
      typedRoutes: true
    },
    sdkVersion: "53.0.0",
    extra: {
      eas: {
        projectId: "3e1c6439-662f-491d-835c-77233eba7f4a"
      },
      SUPABASE_URL: 'https://xkhqfnyaoaodtxjpolsy.supabase.co',
      SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhraHFmbnlhb2FvZHR4anBvbHN5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMxNDE4MTQsImV4cCI6MjA2ODcxNzgxNH0.Cc25jfH56A-tWTfuivN5NTXXezidHuarH3JOnmbU93Y',
    },
  },
};
