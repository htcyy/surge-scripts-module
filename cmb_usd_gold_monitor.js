/**
 * cmb_usd_gold_monitor.js
 * Surge 升级版：监控招商银行美元结汇价 & 黄金价（人民币/克）
 * 自动推送目标价提醒
 * 作者：ChatGPT
 * 日期：2026-03-13
 */

const TARGET_USD = 6.90;   // 美元结汇目标价
const TARGET_GOLD = 430;   // 黄金价格目标（RMB/克）

// 招商银行美元结汇价网页（抓取现汇买入价）
const CMB_URL = "https://www.cmbchina.com/personal/exchange/Default.aspx";

// 上海黄金交易所实时金价API（公开接口）
const GOLD_API = "https://www.sge.com.cn/api/price/latest"; // 示例URL，返回JSON包含人民币/克价格

// 获取招商银行结汇价
async function fetchCMB_USD() {
    let resp = await $httpClient.get(CMB_URL);
    let body = resp.body;

    // 正则匹配“美元现汇买入价”，通常在 HTML 中
    let match = body.match(/美元现汇买入价.*?>([\d.]+)<\/span>/);
    if (!match) throw new Error("抓取招商银行结汇价失败");
    return parseFloat(match[1]);
}

// 获取上海黄金交易所人民币金价（g/克）
async function fetchGold_RMB() {
    let resp = await $httpClient.get(GOLD_API);
    let data = JSON.parse(resp.body);

    // 假设JSON中包含最新黄金价格字段（根据实际接口调整）
    // 示例 data.latestPrice
    if (!data || !data.latestPrice) throw new Error("抓取黄金价格失败");
    return parseFloat(data.latestPrice);
}

// 主函数
(async () => {
    try {
        let usdCny = await fetchCMB_USD();
        let goldRmb = await fetchGold_RMB();

        let msg = `💵 招商银行美元结汇价 ≈ ${usdCny.toFixed(4)} RMB/USD\n🏆 黄金价 ≈ ${goldRmb.toFixed(2)} RMB/g`;

        // 每日常规通知
        $notification.post("每日汇率 & 黄金价", "", msg);

        // 条件提醒：美元结汇价高于目标
        if (usdCny >= TARGET_USD) {
            $notification.post("💵 美元提醒", "", `USD/CNY ≥ ${TARGET_USD}（当前：${usdCny.toFixed(4)}）`);
        }

        // 条件提醒：黄金低于目标
        if (goldRmb <= TARGET_GOLD) {
            $notification.post("🏆 黄金提醒", "", `Gold ≤ ${TARGET_GOLD} RMB/g（当前：${goldRmb.toFixed(2)}）`);
        }

    } catch (err) {
        $notification.post("价格监控脚本错误", "", err.toString());
    }
})();