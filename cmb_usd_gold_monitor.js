/***********************
 FX + GOLD Monitor
 Surge Script
***********************/

const USD_API = "https://www.floatrates.com/daily/usd.json"
const GOLD_API = "https://api.freejk.com/shuju/jinjia/"

//提醒阈值
const TARGET_USD = 6.95
const TARGET_GOLD = 1000

function getUSD(callback){

$httpClient.get(USD_API,function(err,res,data){

if(err){
callback("USD请求失败")
return
}

try{

let json = JSON.parse(data)
let rate = json.cny.rate

callback(null,rate)

}catch(e){

callback("USD解析失败")

}

})

}

function getGold(callback){

$httpClient.get(GOLD_API,function(err,res,data){

if(err){
callback("黄金请求失败")
return
}

try{

let json = JSON.parse(data)
let price = json.data.price

callback(null,price)

}catch(e){

callback("黄金解析失败")

}

})

}

getUSD(function(err,usd){

if(err){

$notification.post("价格监控错误","",err)
$done()
return

}

getGold(function(err,gold){

if(err){

$notification.post("价格监控错误","",err)
$done()
return

}

let message =
`💵USD/CNY：${usd.toFixed(4)}
🏆黄金：${gold} RMB/g`

$notification.post("每日汇率 & 黄金价","",message)

//美元提醒
if(usd >= TARGET_USD){

$notification.post(
"美元价格提醒",
"",
`USD达到 ${usd}`
)

}

//黄金提醒
if(gold >= TARGET_GOLD){

$notification.post(
"黄金价格提醒",
"",
`黄金达到 ${gold}`
)

}

$done()

})

})
