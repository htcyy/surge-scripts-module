/**
 * usd_gold_rmb_monitor.js
 * Surge 稳定版：每日监控美元结汇价 + 黄金人民币价
 * 支持目标提醒
 * 自动调用 $done()
 * 作者：ChatGPT
 * 日期：2026-03-13
 */

const TARGET_USD = 6.90;   // 美元结汇目标价
const TARGET_GOLD = 430;   // 黄金人民币价格目标（RMB/g）

// 公开 API 获取美元兑人民币汇率
const FX_API = "https://api.exchangerate.host/latest?base=USD&symbols=CNY";

// 黄金价格 API（人民币/克），示例使用 SGE 公共接口
const GOLD_API = "https://www.sgex.com.cn/api/spot-price/latest"; // 根据实际可用接口修改

// 获取 USD/CNY
async function fetchUSD_CNY() {
    let resp = await $httpClient.get(FX_API);
    if (!resp || !resp.body) throw new Error("USD API 无返回数据");
    let data = JSON.parse(resp.body);
    if (!data || !data.rates || !data.rates.CNY) throw new Error("USD 数据解析失败");
    return data.rates.CNY;
}

// 获取黄金人民币价（RMB/克）
async function fetchGold_RMB() {
    let resp = await $httpClient.get(GOLD_API);
    if (!resp || !resp.body) throw new Error("黄金 API 无返回数据");
    let data = JSON.parse(resp.body);
    // 示例字段，请根据实际接口调整
    if (!data || !data.latestPrice) throw new Error("黄金数据解析失败");
    return parseFloat(data.latestPrice);
}

// 主函数
(async () => {
    try {
        let usdCny = await fetchUSD_CNY();
        let goldRmb = await fetchGold_RMB();

        let msg = `💵 USD/CNY ≈ ${usdCny.toFixed(4)}\n🏆 黄金 ≈ ${goldRmb.toFixed(2)} RMB/g`;

        // 每日常规通知
        $notification.post("每日汇率 & 黄金价", "", msg);

        // 条件提醒
        if (usdCny >= TARGET_USD) {
            $notification.post("💵 美元提醒", "", `USD/CNY ≥ ${TARGET_USD}（当前：${usdCny.toFixed(4)}）`);
        }

        if (goldRmb <= TARGET_GOLD) {
            $notification.post("🏆 黄金提醒", "", `Gold ≤ ${TARGET_GOLD} RMB/g（当前：${goldRmb.toFixed(2)}）`);
        }

    } catch (err) {
        $notification.post("价格监控脚本错误", "", err.toString());
    } finally {
        // 脚本执行完成必须调用 $done()
        $done();
    }
})();
