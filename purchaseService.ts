import * as InAppPurchases from "expo-in-app-purchases";
import { setPurchased } from "./profileService";

export const PRODUCT_ID = "talenzo_unlimited_299";

export async function initIAP(callback: any) {
  await InAppPurchases.connectAsync();

  await InAppPurchases.getProductsAsync([PRODUCT_ID]);

  InAppPurchases.setPurchaseListener(async ({ responseCode, results }) => {
    if (responseCode === InAppPurchases.IAPResponseCode.OK) {
      for (const purchase of results) {
        if (!purchase.acknowledged) {
          await setPurchased();

          await InAppPurchases.finishTransactionAsync(
            purchase,
            true
          );

          callback(true);
        }
      }
    }
  });
}

export async function buyProduct() {
  await InAppPurchases.purchaseItemAsync(PRODUCT_ID);
}

export async function restorePurchase() {
  const history = await InAppPurchases.getPurchaseHistoryAsync();
  if (history.results.length > 0) {
    await setPurchased();
    return true;
  }
  return false;
}
