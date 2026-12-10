# 抹茶代購地圖

給朋友在京都・宇治代購抹茶用的手機網頁。網址：https://yikaifu1125.github.io/matcha-map/

## 怎麼改資料

所有店家、品項、價格、限購、營業時間、座標和行程都在 `index.html` 中間這一段：

```
<!-- ============ 資料區：要改店家、品項、價格、座標、行程，只改這一段 JSON ============ -->
<script type="application/json" id="data">
...
</script>
```

1. 在 GitHub 打開 `index.html`，按右上角鉛筆圖示（Edit）
2. 只改資料區裡引號中的文字，例如 `"price": "¥3,672"`、`"hours": "現場確認"`
3. 改座標：把 `"lat"`（緯度）和 `"lng"`（經度）換成 Google 地圖上該店的數字（在 Google 地圖長按該店位置就會顯示）
4. 按 Commit changes，約 1 分鐘後網址就會更新

注意：逗號和引號要保留，不然網頁會讀不到資料。
