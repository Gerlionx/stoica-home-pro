import heroHome from "@/assets/hero-home.jpg";
import serviceHome from "@/assets/service-home.jpg";
import serviceGarden from "@/assets/service-garden.jpg";
import serviceConnectivity from "@/assets/service-connectivity.jpg";
import alinPortrait from "@/assets/alin-portrait.jpg";
import workEthernet from "@/assets/work-ethernet.jpg";
import workMounting from "@/assets/work-mounting.jpg";
import workPergola from "@/assets/work-pergola.jpg";
import workOffice from "@/assets/work-office.jpg";
import workWifi from "@/assets/work-wifi.jpg";

export const assets = {
  heroHome,
  serviceHome,
  serviceGarden,
  serviceConnectivity,
  alinPortrait,
  workEthernet,
  workMounting,
  workPergola,
  workOffice,
  workWifi,
} as const;

export type AssetKey = keyof typeof assets;

const assetLabels: Record<AssetKey, string> = {
  heroHome: "Homepage hero (starter)",
  serviceHome: "Home service (starter)",
  serviceGarden: "Garden service (starter)",
  serviceConnectivity: "Connectivity service (starter)",
  alinPortrait: "Alin portrait (starter)",
  workEthernet: "Ethernet work (starter)",
  workMounting: "Mounting work (starter)",
  workPergola: "Pergola / outdoor (starter)",
  workOffice: "Office fit-out (starter)",
  workWifi: "Wi-Fi access point (starter)",
};

function isUrlLike(key: string): boolean {
  return key.startsWith("/uploads/") || key.startsWith("http://") || key.startsWith("https://");
}

export function isBundledAssetKey(key: string | null | undefined): boolean {
  return Boolean(key && !isUrlLike(key) && key in assets);
}

export function assetKeyLabel(key: string): string {
  if (isBundledAssetKey(key)) return assetLabels[key as AssetKey];
  return "Uploaded photo";
}

export function resolveAsset(key: string | null | undefined, fallback: AssetKey = "heroHome"): string {
  if (!key) return assets[fallback];
  if (isUrlLike(key)) return key;
  if (key in assets) {
    return assets[key as AssetKey];
  }
  return assets[fallback];
}

export function resolveAssets(keys: string[] | null | undefined): string[] {
  return (keys ?? []).map((k) => resolveAsset(k));
}
