/**
 * usd_gold_rmb_sge.js
 * Surge 脚本：每日监测美元汇率 + 上海黄金现货人民币价
 * 目标提醒 + 自动 $done()
 * 使用免费公开 API
 * 日期：2026-03-13
 */

// 目标提醒阈值
const TARGET_USD = 6.90;
const TARGET_GOLD_RMB = 1000; // 黄金价阈值（RMB/克）

// USD/CNY 汇率 API（稳定国内可访问）
const USD_API = "https://www.floatrates.com/daily/usd.json";

// 黄金实时报价（人民币/克）, 包含上海黄金现货
const GOLD_API = "https://api.freejk.com/shuju/jinjia/";

// 获取美元兑人民币
async function fetchUSD_CNY() {
    let resp = await $httpClient.get(USD_API);
    if (!resp || !resp.body) throw new Error("USD API 无返回");
    let data = JSON.parse(resp.body);
    if (!data || !data.cny || !data.cny.rate) throw new Error("USD 数据解析失败");
    return data.cny.rate;
}

// 获取黄金人民币价
async function fetchGold_RMB() {
    let resp = await $httpClient.get(GOLD_API);
    if (!resp || !resp.body) throw new Error("黄金 API 无返回");
    let json = JSON.parse(resp.body);
    if (!json || !json.data || typeof json.data.price !== "number") {
        throw new Error("黄金数据解析失败");
    }
    return json.data.price;
}

(async () => {
    try {
        let usdRate = await fetchUSD_CNY();
        let goldPrice = await fetchGold_RMB();

        let message = `💵 USD/CNY ≈ ${usdRate.toFixed(4)}\n🏆 黄金价 ≈ ${goldPrice.toFixed(2)} RMB/克`;

        // 常规推送
        $notification.post("每日汇率 & 黄金价", "", message);

        // 美元目标提醒
        if (usdRate >= TARGET_USD) {
            $notification.post("💵 美元提醒", "", `USD/CNY ≥ ${TARGET_USD}（当前：${usdRate.toFixed(4)}）`);
        }

        // 黄金价目标提醒
        if (goldPrice >= TARGET_GOLD_RMB) {
            $notification.post("🏆 黄金提醒", "", `黄金价 ≥ ${TARGET_GOLD_RMB} RMB/克（当前：${goldPrice.toFixed(2)}）`);
        }

    } catch (err) {
        $notification.post("价格监控错误", "", err.toString());
    } finally {
        $done(); // 一定要调用结束
    }
})();
