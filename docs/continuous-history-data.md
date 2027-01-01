# Continuous historical simulator

Data provided for free by IEX. By accessing or using IEX Historical Data, you agree to the [IEX Historical Data Terms of Use](https://www.iex.io/legal/hist-data-terms).

Source: IEX HIST trade records decoded by the public ClickHouse dataset, https://trillionrows.com/dataset/iex. The terms permit redistribution with attribution and specify reference data, not trading guidance.

The independent simulator uses the same source: 2,262 weekday SPY daily candles from 2017-01-03 to 2025-12-31. It starts with 100 visible candles and advances through 2,162 actual subsequent sessions, not calendar days. IEX venue volume is reported share volume, not consolidated volume. Prices are unadjusted; simulated P/L does not include ETF distributions. Two anomalous weekend reports (2018-03-24 and 2020-09-19) are excluded. The original BTC state is retained in the previous browser generation; closed journal records and realized balance migrate, but legacy open BTC positions are never repriced as SPY.

The trade builder shares this same dataset, with a rolling 45-session display, a start date selected by the learner, and one- or seven-session reveals stopping immediately at the first determinable exit. The prior synthetic plans are stored under their original keys and are never reinterpreted as historical quotes. Historical plans are independently saved by date in this browser.

## Source queries and checksums

```sql
SELECT symbol,date AS bar,argMin(price, (time,trade_id)) AS o,max(price) AS h,min(price) AS l,argMax(price,(time,trade_id)) AS c,sum(size) AS volume,count() AS trades FROM datasets.iex_trades WHERE date >= '2017-01-01' AND date < '2018-01-01' AND symbol IN ('FXE','FXY','FXB','FXA','FXC','FXF','UUP','UDN','EUO','YCS','YCL','ULE','SPY','QQQ','IWM','GLD','SLV','TLT','XLE','XLF','USO') AND toHour(toTimeZone(time,'America/New_York'))*60+toMinute(toTimeZone(time,'America/New_York')) BETWEEN 570 AND 959 AND price>0 AND size>0 GROUP BY symbol,bar ORDER BY symbol,bar FORMAT CSVWithNames
```


Input CSV SHA-256:
- daily-2017.csv: 82ffdbed2e011d0426bcafb460e66abf0c41305c9613c99d51b406b8ffe87e61
- daily-2018.csv: 27dd3fc2368939fff3d78ddf392077db067a173b347c0550c8dc7b8702930092
- daily-2019.csv: e26b64f0aac7c867ab8809ee3c6935cde9cb70dcf7e841a97b706fd653323bc8
- daily-2020.csv: 35aa2eebb12c19a275ba34439076bdf3f0f83f13b8fb9706ee88fd45b9aa43ee
- daily-2021.csv: bef6af409be31af52892e4a069600629d2226a7bc545bd683dcf72c1dff99b64
- daily-2022.csv: cc842f3e8e2b96d1f62a815ef4e544e252fc1c8de3215a58a6ba3982c1873ce2
- daily-2023.csv: 39e699535127d26db4a7acd9b65fbebf27e5ff76fdf6788d22c0998c23db24c5
- daily-2024.csv: dcef9b74b6bd5cc4643b56255c780ea51d6513a87f6bb842b3357bfee105a748
- daily-2025.csv: 1ce49b7268b3bcc5a8db9e4b0466232eee6c427e9ee192ad01439cca2c05c035

## Intraday extension (2017–2025)

SPY M5: 175,682 real five-minute candles from IEX regular US sessions (09:30–16:00 New York). All 2,262 aggregated daily OHLC and share volumes exactly match the existing D1 series. No empty bars are synthesized. M15 uses 15-minute groups and H1 uses 60-minute groups aligned to 09:30, with partial terminal session bars. The compact public JSON uses market-local minute offsets relative to 1970-01-01 as a storage representation (not UTC timestamps), prices scaled by 10,000 and exact share volumes. SHA-256 `c61d9b45668d504f0a291e2d783d57f695edb8956fd3adae1fccb5f9cf9e2051`.

The same daily query above was restricted to SPY and grouped by `formatDateTime(toStartOfInterval(time,INTERVAL 5 MINUTE),'%F %T','America/New_York')`; weekdays only. Input checksums:
- spy-m5-2017.csv: a3983c6903c1110c807663fbcbe23db5cb5619a66b8396bdae81542c79451dbe
- spy-m5-2018.csv: 84b6288c7b01724f279e7dc00963fefe6be94807b574e218b6a33656d4cedbe0
- spy-m5-2019.csv: 1a7cd42947cfd1c5150469cf1469f962e17f07d9062f0b9f2ac7c9f4ac680429
- spy-m5-2020.csv: 2bc580023f52458ed0e8c9104f229bd108dc1f894a52d46b4ba951df55eab234
- spy-m5-2021.csv: 9c2c1fd70c9dd5327f428bcb712e30d37c350998e9449f1da6a8d47185a86f8d
- spy-m5-2022.csv: d46ade2ef7f1255a136d763378e55f0c0a85355b5ae261dca5d990282f96b5fd
- spy-m5-2023.csv: cefbeb1309802c75c3ea41ef484aacff0d3de130823565eb7cdccf9af1339d86
- spy-m5-2024.csv: c49e6e2b0b8dd42a7d44b08c78d0f58fbbe115a9d33cfcb33f05ae42cb969a35
- spy-m5-2025.csv: 3a29330a87e39828f79c405feac5f2ebda1730ec3f29d6688bbeaf7ceefe692d
