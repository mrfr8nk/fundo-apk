import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.fundoai.app',
  appName: 'Fundo AI',
  webDir: 'dist',
  backgroundColor: '#050B1E',
  android: { allowMixedContent: true, backgroundColor: '#050B1E', adjustMarginsForEdgeToEdge: 'force' },
  server: { androidScheme: 'https', cleartext: true },
  plugins: {
    // Route fetch() through the native HTTP stack: no browser CORS limits .
    CapacitorHttp: { enabled: true },
    StatusBar: { style: 'DARK', overlaysWebView: false, backgroundColor: '#050B1E' },
  },
}
export default config
