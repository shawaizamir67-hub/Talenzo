import { AdMobRewarded, AdMobInterstitial } from 'expo-ads-admob';
import { rewardedID, interstitialID } from './adsConfig';

export async function loadAndShowRewardedAd(): Promise<boolean> {
  try {
    await AdMobRewarded.setAdUnitID(rewardedID);
    await AdMobRewarded.requestAdAsync();
    await AdMobRewarded.showAdAsync();
    return true;
  } catch (error) {
    console.log('Rewarded ad error:', error);
    return false;
  }
}

export async function loadAndShowInterstitialAd() {
  try {
    await AdMobInterstitial.setAdUnitID(interstitialID);
    await AdMobInterstitial.requestAdAsync();
    await AdMobInterstitial.showAdAsync();
  } catch (error) {
    console.log('Interstitial ad error:', error);
  }
}
