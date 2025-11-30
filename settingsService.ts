import { db } from "./firebaseConfig";
import { doc, getDoc } from "firebase/firestore";
import { getFunctions, httpsCallable } from "firebase/functions";

export interface SystemSettings {
  adsEnabled: boolean;
  adFrequency: number;
  allowSignups: boolean;
  allowMessaging: boolean;
  allowUploads: boolean;
  killSwitch: boolean;
  maintenanceMode: boolean;
  maxTalentsFree: number;
  maxTotalTalents: number;
  riskReviewThreshold: number;
  riskInterventionThreshold: number;
  riskBanThreshold: number;
  riskDecayRate: number;
  riskDecayInterval: number;
}

export const DEFAULT_SETTINGS: SystemSettings = {
  adsEnabled: true,
  adFrequency: 1,
  allowSignups: true,
  allowMessaging: true,
  allowUploads: true,
  killSwitch: false,
  maintenanceMode: false,
  maxTalentsFree: 3,
  maxTotalTalents: 10,
  riskReviewThreshold: 60,
  riskInterventionThreshold: 75,
  riskBanThreshold: 90,
  riskDecayRate: 1,
  riskDecayInterval: 43200000,
};

const functions = getFunctions();

export async function getSystemSettings(): Promise<SystemSettings> {
  const snap = await getDoc(doc(db, "global", "systemSettings"));
  return snap.data() as SystemSettings;
}

export async function updateSystemSettings(
  settings: Partial<SystemSettings>
): Promise<{ success: boolean; message: string }> {
  const updateSettingsFn = httpsCallable<
    { settings: Partial<SystemSettings> },
    { success: boolean; message: string }
  >(functions, "updateSystemSettingsCallable");
  const result = await updateSettingsFn({ settings });
  return result.data;
}
