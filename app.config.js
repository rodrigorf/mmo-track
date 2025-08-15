export default {
  expo: {
    name: "MMOTrack",
    slug: "mmo-track",
    version: "1.0.9",
    orientation: "portrait",
    icon: "./assets/images/icon.png",
    scheme: "mmotrack",
    userInterfaceStyle: "automatic",
    newArchEnabled: true,
    owner: "rodrigoreisf",
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.rodrigoreisf.mmotrack"
    },
    android: {
      package: "com.rodrigoreisf.mmotrack",
      versionCode: 10,
      splash: {
        image: "./assets/images/icon.png",
        backgroundColor: "#1a1a2e",
        resizeMode: "contain"
      },
      permissions: [
        "android.permission.INTERNET",
        "android.permission.ACCESS_NETWORK_STATE",
        "android.permission.SYSTEM_ALERT_WINDOW"
      ],
      blockedPermissions: [
        "android.permission.CAMERA",
        "android.permission.RECORD_AUDIO",
        "android.permission.READ_EXTERNAL_STORAGE",
        "android.permission.WRITE_EXTERNAL_STORAGE",
        "android.permission.ACCESS_FINE_LOCATION",
        "android.permission.ACCESS_COARSE_LOCATION"
      ],
      adaptiveIcon: {
        foregroundImage: "./assets/images/icon.png",
        backgroundColor: "#ffffff"
      },
      intentFilters: [
        {
          action: "VIEW",
          autoVerify: true,
          data: [
            {
              scheme: "mmotrack"
            }
          ],
          category: ["BROWSABLE", "DEFAULT"]
        }
      ]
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
      // Environment variables are automatically loaded by Expo
      // No need to manually reference them here anymore
    },
  },
};
