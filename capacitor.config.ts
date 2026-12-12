// Capacitor configuration for compiling directly into an offline Android APK
// Run: npx cap add android && npm run build && npx cap sync android
export interface CapacitorConfig {
  appId: string;
  appName: string;
  webDir: string;
  server?: {
    androidScheme?: string;
    cleartext?: boolean;
  };
  android?: {
    allowMixedContent?: boolean;
    backgroundColor?: string;
  };
}

const config: CapacitorConfig = {
  appId: 'com.guesstheanimal.offline',
  appName: 'Guess The Animal',
  webDir: 'dist',
  server: {
    androidScheme: 'http',
    cleartext: true,
  },
  android: {
    allowMixedContent: true,
    backgroundColor: '#30B536',
  },
};

export default config;
