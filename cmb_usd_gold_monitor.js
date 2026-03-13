/**
 * cmb_usd_gold_monitor.js
 * Surge 升级版：监控招商银行美元结汇价 & 黄金价（人民币/克）
 * 支持目标价提醒
 * 自动调用 $done() 结束脚本
 * 作者：ChatGPT
 */

const TARGET_USD = 6.90;   // 美元结汇目标价
const TARGET_GOLD = 430;   // 黄金人民币价格目标（RMB/g）

// 招商银行美元结汇价网页（抓取现汇买入价）
const CMB_URL = "https://www.cmbchina.com/personal/exchange/Default.aspx";

// 黄金价格 API 示例（人民币/克）
// 注意：根据实际可用接口修改 URL
const GOLD_API = "https://www.sge.com.cn/api/price/latest";

async function fetchCMB_USD() {
    try {
        let resp = await $httpClient.get(CMB_URL);
        let body = resp.body;
        let match = body.match(/美元现汇买入价.*?>([\d.]+)<\/span>/);
        if (!match) throw new Error("抓取招商银行结汇价失败");
        return parseFloat(match[1]);
    } catch (err) {
        throw new Error("USD抓取失败: " + err.message);
    }
}

async function fetchGold_RMB() {
    try {
        let resp = await $httpClient.get(GOLD_API);
        let data = JSON.parse(resp.body);
        if (!data || !data.latestPrice) throw new Error("抓取黄金价格失败");
        return parseFloat(data.latestPrice);
    } catch (err) {
        throw new Error("黄金抓取失败: " + err.message);
    }
}

(async () => {
    try {
        let usdCny = await fetchCMB_USD();
        let goldRmb = await fetchGold_RMB();

        let msg = `💵 招商银行美元结汇价 ≈ ${usdCny.toFixed(4)} RMB/USD\n🏆 黄金价 ≈ ${goldRmb.toFixed(2)} RMB/g`;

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
        // ✅ 脚本执行结束必须调用 $done()
        $done();
    }
})();
