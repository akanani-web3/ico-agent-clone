export interface IDialog {
  icon: string;
  title?: string;
  desc?: string;
  confirmBtnTxt?: string;
  denyBtnTxt?: string;
  cancelBtnTxt?: string;
}

export interface IChainData {
  chainId: string;
  chainIdInt: number;
  chainName: string;
  gasFees: number;
  purchaseToken: string;
  hasStaking: boolean;
  nativeFunction: string;
  multicall: string;
  presaleAddress: string;
  usdTAddress: string;
  usdcAddress: string;
  rpcURL: string;
  backupRPC: string;
  blockExplorerURL: string;
  chainInfo: {
    method: string;
    params: [
      {
        chainId: string;
        chainName: string;
        nativeCurrency: {
          name: string;
          symbol: string;
          decimals: number;
        };
        rpcUrls: string[];
        blockExplorerUrls: string[];
      },
    ];
  };
}

export interface ICounter {
  _days: number | string;
  _hours: number | string;
  _minutes: number | string;
  _seconds: number | string;
  _diff: number | string;
}
export interface RaisedInfo {
  raisedPercent: string;
  usdRaised: number;
  userClaimable: number;
  userEthClaimable: number;
  userStaked: number;
  maxAmount: number;
}

export interface IGenericType {
  [key: string]: string | number | null | undefined
}

export interface IWertPayload {
  address: string,
  commodity: string,
  network: string,
  commodity_amount: number,
  sc_address: string,
  sc_input_data: string,
}
