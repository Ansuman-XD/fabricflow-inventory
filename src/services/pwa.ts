import { registerSW } from "virtual:pwa-register";

const matchesThisAppWorker = (registration: ServiceWorkerRegistration): boolean => {
  const workerUrl = registration.active?.scriptURL ?? registration.waiting?.scriptURL ?? registration.installing?.scriptURL;
  if (!workerUrl) return false;
  try {
    return new URL(workerUrl).pathname === "/sw.js";
  } catch {
    return false;
  }
};

async function removeThisAppWorker(): Promise<void> {
  if (!("serviceWorker" in navigator)) return;
  const registrations = await navigator.serviceWorker.getRegistrations();
  await Promise.all(registrations.filter(matchesThisAppWorker).map((registration) => registration.unregister()));
}

function registrationIsAllowed(): boolean {
  const hostname = window.location.hostname.toLowerCase();
  const isLovablePreview = [".lovable.app", ".gpt-eng.com", ".gptengineer.run"].some((domain) => {
    if (!hostname.endsWith(domain)) return false;
    const firstLabel = hostname.split(".")[0] ?? "";
    return /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(firstLabel);
  });
  const isDevHost = /^(?:project--.+-dev)\.(?:lovable\.app|gpt-eng\.com|gptengineer\.run)$/.test(hostname);
  const isLovableProjectDomain = hostname === "lovableproject.com" || hostname.endsWith(".lovableproject.com") || hostname === "lovableproject-dev.com" || hostname.endsWith(".lovableproject-dev.com");
  const isBetaDomain = hostname === "beta.lovable.dev" || hostname.endsWith(".beta.lovable.dev");
  const insideIframe = window.self !== window.top;
  const forcedOff = new URLSearchParams(window.location.search).has("sw") && new URLSearchParams(window.location.search).get("sw") === "off";
  const delegatedPreviewHost = hostname === "id-preview--f1cad57f-875e-4349-9ee8-37896667eead.lovable.app";
  return import.meta.env.PROD && !insideIframe && !isLovablePreview && !isDevHost && !isLovableProjectDomain && !isBetaDomain && !delegatedPreviewHost && !forcedOff;
}

export async function registerOfflineApp(): Promise<void> {
  if (!("serviceWorker" in navigator)) return;
  if (!registrationIsAllowed()) {
    await removeThisAppWorker();
    return;
  }
  const updateWorker = registerSW({ immediate: true });
  try {
    await updateWorker;
    const registration = await navigator.serviceWorker.getRegistration("/");
    if (!registration) return;
    const cache = await caches.open(`workbox-runtime-${registration.scope}`);
    const cachedPage = await cache.match(window.location.pathname);
    if (!cachedPage) await cache.add(window.location.pathname);
  } catch {
    // The app remains usable online even when this browser cannot install a cache.
  }
}