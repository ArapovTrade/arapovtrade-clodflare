// IEX HIST trade aggregates. Each market is fetched only when selected.
export const SPY_INTRADAY_ID='iex-spy-m5-2017-2025';
export const MARKET_INSTRUMENTS=[
 {symbol:'SPY',id:SPY_INTRADAY_ID,url:'/assets/market-history/spy-m5-2017-2025-c61d9b45668d504f.json',packedUrl:'/assets/market-history/spy-m5-2017-2025-packed-v2-c6be4e4d2e3b42e7.json',count:175682,days:2262,start:'2017-01-03',end:'2025-12-31'},
 {"symbol":"QQQ","id":"iex-qqq-m5-2022-2025","url":"/assets/market-history/qqq-m5-60159568c535b98.json","packedUrl":"/assets/market-history/qqq-m5-packed-v2-34702f22862e6d33.json","count":77874,"days":1003,"start":"2022-01-03","end":"2025-12-31"},
 {"symbol":"AAPL","id":"iex-aapl-m5-2022-2025","url":"/assets/market-history/aapl-m5-0367df980284c6d.json","packedUrl":"/assets/market-history/aapl-m5-packed-v2-2f4febcaa79aca6a.json","count":77860,"days":1003,"start":"2022-01-03","end":"2025-12-31"},
 {"symbol":"NVDA","id":"iex-nvda-m5-2024-2025","url":"/assets/market-history/nvda-m5-6f16c1529fcef63.json","packedUrl":"/assets/market-history/nvda-m5-packed-v2-5f88427c9e9c7c5e.json","count":30313,"days":392,"start":"2024-06-10","end":"2025-12-31"},
 {"symbol":"TSLA","id":"iex-tsla-m5-2022-2025","url":"/assets/market-history/tsla-m5-1dd97b2fa0064a0.json","packedUrl":"/assets/market-history/tsla-m5-packed-v2-d71326684368f091.json","count":65239,"days":841,"start":"2022-08-25","end":"2025-12-31"},
 {"symbol":"GLD","id":"iex-gld-m5-2022-2025","url":"/assets/market-history/gld-m5-828d83539ff0da9.json","packedUrl":"/assets/market-history/gld-m5-packed-v2-79adf883c13147da.json","count":73474,"days":1003,"start":"2022-01-03","end":"2025-12-31"},
 {"symbol":"USO","id":"iex-uso-m5-2022-2025","url":"/assets/market-history/uso-m5-a1405aba1856f2e.json","packedUrl":"/assets/market-history/uso-m5-packed-v2-e6a6f3afea634807.json","count":66605,"days":1003,"start":"2022-01-03","end":"2025-12-31"},
] as const;
export type MarketInstrument=typeof MARKET_INSTRUMENTS[number];
export const MARKET_CASE_IDS:readonly string[]=MARKET_INSTRUMENTS.map(x=>x.id);
export const instrumentById=(id:string)=>MARKET_INSTRUMENTS.find(x=>x.id===id);
export const instrumentBySymbol=(symbol:string)=>MARKET_INSTRUMENTS.find(x=>x.symbol===symbol);
