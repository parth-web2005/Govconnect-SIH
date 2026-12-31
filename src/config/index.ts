/**
 * Central runtime configuration.
 *
 * The frontend talks ONLY to REST APIs. When USE_MOCK_API is true the request
 * is served by the in-browser mock backend (src/mock) which emulates the
 * Java Spring Boot contract. Set VITE_USE_MOCK_API=false to hit the real
 * Spring Boot service at VITE_API_BASE_URL.
 */
const env = import.meta.env as Record<string, string | undefined>;

export const config = {
  appName: "Sarvjan Saathi",
  hindiName: "सर्वजन साथी",
  sanskritMotto: "सर्वजन हिताय सर्वजन सुखाय",
  tagline: "सर्वजन हिताय सर्वजन सुखाय — One Citizen. One Platform. Sovereign Digital Services.",
  apiBaseUrl: env["VITE_API_BASE_URL"] ?? "http://localhost:8080/api",
  useMockApi: (env["VITE_USE_MOCK_API"] ?? "true") !== "false",
  tokenStorageKey: "sarvjan_saathi.auth",
  defaultLocale: "en",
  /** Every integration in this build is simulated. Never claim otherwise. */
  demoEnvironment: true,
} as const;

export type AppConfig = typeof config;
