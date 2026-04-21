import { AppKit } from "@reown/appkit";
import { Config } from "@wagmi/core";

export interface IBalnceDataEVM {
  ethTokensSold: number;
  bscTokensSold: number;
  totalTokensSold: number;
  ethClaimable?: number;
  bscClaimable?: number;
  totalClaimable: number;
  currentStep: number;
  usdRaisedETH?: number;
  usdRaisedBSC?: number;
  totalUsdRaised?: number;
  maxTokensToBuyEVM?: number;
  buyHelprETH: number;
  buyHelperBSC: number;
  usdtBuyHelperETH: number;
  usdtBuyHelperBSC: number;
  nativeBalETH: number;
  nativeBalBSC: number;
  usdtBalBSC: number;
  usdtBalETH: number;
  usdcBalBSC: number;
  usdcBalETH: number;
  isReferalAvailable: boolean;
}

export interface IBalnceDataSOL {
  nativeBalSol: number
  usdcBalSol: number
  usdtBalSol: number
  totalTokensSoldSOL: number
  userClaimableSOL: number
  paused: boolean
  currentStep: number
  usdRaised: number
  maxTokensToBuySOL: number
  oneSol: number
  solUsdt: number
  unsoldArr: number[]
  tokenBuyLimit: number
}

export interface IReownConnectionItems {
  wagmiConfig: Config;
  walletAddressEVM?: string;
  walletAddressSOL?: string;
  appKitInstance?: AppKit;
  activeChain?: string;
}


export interface IAllDataItems extends IBalnceDataEVM, IBalnceDataSOL { }


export interface ITokenomics {
  minToken: number;
  maxToken: number; //1
  maxAmount: number;
  tokenUSDT: number;
  title: string;
  endDate: number;
}

export interface IStakeData {
  planId: number;
  userStaked: number;
  totalStaked: number;
  rewardPerRound: number;
  userPoolPercent: number;
  apy: number;
  unlockTime: number;
  userReward: number;
  userBal: number;
  isClaimEnabled: boolean;
}

export interface ITokenData {
  name: string;
  symbol: string;
  category: string;
  chainId: number;
  image: string;
  tokenBalance: number;
  tokenUsdVal: number;
  desCount: number;
  otherSymbol?: string;
  tokenPerNative?: number;
}

export interface ILanguage {
  name: string;
  native_name: string;
  value: string;
  flag: string;
}
