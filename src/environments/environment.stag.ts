export const environment = {
  production: true,
  server: 'aws', // This will be overwritten by the script during build time
  sol: {
    chainIdInt: 101,
    usdcTokenAddress: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
    usdtTokenAddress: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
    presaleAddress: '0x000000000000000000000000',
    SolRpcUrl: 'https://api.devnet.solana.com',
    SolBackupRpcUrl: 'https://api.devnet.solana.com',
    otherAccountUsdc: '0x000000000000000000000000', // USDC TOKEN ACCOUNT ADDRESS - USER LEVEL
    otherAccountUsdt: '0x000000000000000000000000', // USDT TOKEN ACCOUNT ADDRESS - USER LEVEL
    otherAccountSol: '0x000000000000000000000000', // WALLET ADDRESS
    chainlinkFeed: 'CH31Xns5z3M1cTAbKW34jcxPPciazARpijcHj9rxtemt', // USED TO FETCH SOL CURRENT PRIZE, THIS VARIOUS ACCORDING TO TOKEN
    chainlinkProgram: '7UVimffxr9ow1uXYxsr4LHAcV58mLzhmwaeKvJ1pjLiE', // USED FOR CHAIN LINK FEED, REMAINS SAME FOR ALL TOKENS
    gasFees: 0.0001,
    blockExplorerURL: 'https://solscan.io/tx/',
  },
  eth: {
    chainId: '0x1', //hexadecimal for metamask
    chainIdInt: 1,
    chainName: 'Ethereum Mainnet',
    gasFees: 0.005,
    purchaseToken: 'ETH',
    hasStaking: true,
    nativeFunction: 'buyWithEth',
    presaleAddress: '0x000000000000000000000000',
    multicall: '0xca11bde05977b3631167028862be2a173976ca11',
    usdTAddress: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
    usdcAddress: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
    rpcURL: '',
    backupRPC: '',
    blockExplorerURL: 'https://etherscan.io/tx/',
    chainInfo: {
      method: 'wallet_addEthereumChain',
      params: [
        {
          chainId: '0x1',
          chainName: 'Ethereum Mainnet',
          nativeCurrency: {
            name: 'ETH',
            symbol: 'ETH',
            decimals: 18,
          },
          rpcUrls: ['https://rpc.ankr.com/eth'],
          blockExplorerUrls: ['https://etherscan.io/'],
        },
      ],
    },
  },

  bsc: {
    chainId: '0x38', //hexadecimal for metamask
    chainIdInt: 56,
    chainName: 'BSC Mainnet',
    gasFees: 0.0025,
    purchaseToken: 'BNB',
    hasStaking: false,
    nativeFunction: 'buyWithBNB',
    multicall: '0xca11bde05977b3631167028862be2a173976ca11',
    presaleAddress: '0x000000000000000000000000',
    usdTAddress: '0x55d398326f99059fF775485246999027B3197955',
    usdcAddress: '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d',
    rpcURL: '',
    backupRPC: '',
    blockExplorerURL: 'https://bscscan.com/tx/',
    chainInfo: {
      method: 'wallet_addEthereumChain',
      params: [
        {
          chainId: '0x38',
          chainName: 'BSC Mainnet',
          nativeCurrency: {
            name: 'BNB',
            symbol: 'BNB',
            decimals: 18,
          },
          rpcUrls: ['https://bsc-dataseed.binance.org'],
          blockExplorerUrls: ['https://bscscan.com/'],
        },
      ],
    },
  },

  minToken: 10,
  stakingAddress: '0x000000000000000000000000',
  apyCalcConst: 0,
  stakeUnlockTime: 0, // add 7 days epoch time in milliseconds with the claim activation time
  robots: 'noindex, follow',
  tokenName: '$TALC',
  iidDashFx: 0,
  urlDashFx_aws: '',
  urlDashFx_firebase: '',
  urlDashFx_cloudfront: '',
  wertOrigin: 'https://widget.wert.io', // mainnet
  partnerId: '', // mainnet
  wertUrl: '', // mainnet
  referUrl: '',
  bwUniversalLink: 'https://best-wallet-staging.web.app',
  bwDeepLink: 'bw-staging://app/connect?',
  bwApiUrl: 'https://d2ivrix20u5dz0.cloudfront.net/webhook-service-api/presale',
  showBestWallet: false,
  domain: 'https://ico-boilerplate.dev', // replace with live site URL [NO SLASH IN THE END]
  sseUrl: '',
  notificationTimeout: 7000,
  presaleName: 'ICO-Boilerplate',
  presale_singular_link: '',
  post_presale_singular_link: '',
  wertOnRampUrl: '', //will change according to the presales.
  twitterId: '', // twitter handler id. i.e. '@abc_TWIT',
  reownProductId: '',
  isVwoEnabled: false,
  isClaimEnabled: false, // need to set it true when claim is live,
  solGasAddress: 'hPYrKQ3jxdr8VRqFAf6va5pU67RFStsbn7i6yviFWD6', // SOL GAS WALLET ADDRESS
  wertSigner: 'CYdZAb4i2oaz5CiAvwenMyUVm2DJdd2cWKsekKxxXCQX',
  crmPixelUrl: 'https://d1zf7cen38fcax.cloudfront.net/',
  crmPixelApiKey: '9JIT77Nabj4qvk2aFqvgk1JFmr7GrKUg4wybMLza', //add api key here, will be provided by the crm team, this is a placeholder testing key
  slug: 'Boilerplate',
  pixelEnv: 'staging',
  crmPixelEventsApiUrl: 'https://d4pkym2fwup68.cloudfront.net/events',
  gasAddress: '0x0000000000000000000000000000000000000001',
};
