export const LANGUAGES = [{value:'en',label:'English'},{value:'my',label:'မြန်မာ'},{value:'th',label:'ไทย'}] as const;
export type Locale = typeof LANGUAGES[number]['value'];
export type Values = Record<string,string|number>;
export const STORAGE_KEY='memescope.locale.v1';
export const MESSAGES: Record<string,{my:string;th:string}> = {
  "Automated Coin Discovery": {"my": "အလိုအလျောက် Coin ရှာဖွေမှု", "th": "ค้นหาเหรียญอัตโนมัติ"},
  "Pause discovery": {"my": "ရှာဖွေမှု ခဏရပ်ရန်", "th": "หยุดค้นหาชั่วคราว"},
  "Start discovery": {"my": "ရှာဖွေမှု စတင်ရန်", "th": "เริ่มค้นหา"},
  "Connecting launch feed": {"my": "Launch data ချိတ်ဆက်နေသည်", "th": "กำลังเชื่อมต่อข้อมูลเปิดตัว"},
  "Launch feed unavailable": {"my": "Launch data မရနိုင်ပါ", "th": "ไม่สามารถรับข้อมูลเปิดตัว"},
  "Launch feed connected": {"my": "Launch data ချိတ်ဆက်ပြီး", "th": "เชื่อมต่อข้อมูลเปิดตัวแล้ว"},
  "Launch feed disconnected": {"my": "Launch data ချိတ်ဆက်မှုပြတ်နေသည်", "th": "การเชื่อมต่อข้อมูลเปิดตัวขาดหาย"},
  "Research method & coverage": {"my": "လေ့လာမှုနည်းလမ်းနှင့် ဒေတာရရှိမှု", "th": "วิธีวิเคราะห์และขอบเขตข้อมูล"},
  "Research ranking prioritizes higher liquidity among pools with at least $5,000 liquidity, positive 5m volume and 20 trades. One pool per mint; not a prediction or buy signal. Pool snapshots refresh every 60s, up to three token reports every five minutes. Launch events are unconfirmed provider reports, not verified endorsements. Only runs while this page is visible and active.": {"my": "Liquidity $5,000 နှင့်အထက်၊ ၅ မိနစ် Volume ရှိပြီး အရောင်းအဝယ် ၂၀ နှင့်အထက်သော Pool များကို Liquidity အလိုက် ဦးစားပေးသည်။ Mint တစ်ခုလျှင် Pool တစ်ခုပါ။ ဈေးခန့်မှန်းချက် သို့မဟုတ် ဝယ်ရန်အချက်ပြ မဟုတ်ပါ။ ၆၀ စက္ကန့်ခြား Pool data နှင့် ၅ မိနစ်ခြား Token report ၃ ခုအထိ စစ်မည်။ Launch မှတ်တမ်းသည် Provider ကတင်ပြခြင်းသာဖြစ်ပြီး အတည်ပြုထောက်ခံချက် မဟုတ်ပါ။ ဤစာမျက်နှာ ဖွင့်ကြည့်နေချိန်တွင်သာ လုပ်ဆောင်မည်။", "th": "จัดอันดับเพื่อการวิจัยตามสภาพคล่อง โดยใช้พูลที่มีสภาพคล่องอย่างน้อย $5,000 ปริมาณซื้อขาย 5 นาทีเป็นบวก และอย่างน้อย 20 ธุรกรรม หนึ่งพูลต่อโทเคน ไม่ใช่คำทำนายหรือสัญญาณซื้อ อัปเดตพูลทุก 60 วินาที ตรวจรายงานสูงสุดสามโทเคนทุกห้านาที เหตุการณ์เปิดตัวเป็นรายงานที่ยังไม่ได้ยืนยัน ไม่ใช่การรับรอง ทำงานเฉพาะเมื่อเปิดและเห็นหน้านี้"},
  "Market snapshot": {"my": "ဈေးကွက်ဒေတာ ရယူချိန်", "th": "เวลาบันทึกข้อมูลตลาด"},
  "Research shortlist": {"my": "လေ့လာရန် Coin စာရင်း", "th": "รายการเหรียญสำหรับวิจัย"},
  "No fresh pools meet the research screen.": {"my": "စစ်ဆေးချက်နှင့် ကိုက်ညီသော Pool data အသစ် မရှိသေးပါ။", "th": "ยังไม่มีพูลข้อมูลล่าสุดที่ผ่านตัวกรอง"},
  "Research only": {"my": "လေ့လာရန်သာ", "th": "เพื่อการวิจัยเท่านั้น"},
  "Creator & risk evidence": {"my": "Creator နှင့် Risk အထောက်အထား", "th": "ข้อมูลผู้สร้างและความเสี่ยง"},
  "Liquidity change since prior snapshot": {"my": "ယခင်မှတ်တမ်းနှင့် Liquidity အပြောင်းအလဲ", "th": "สภาพคล่องเปลี่ยนจากครั้งก่อน"},
  "5m volume vs prior 55m average": {"my": "၅ မိနစ် Volume နှင့် ယခင် ၅၅ မိနစ် ပျမ်းမျှ", "th": "ปริมาณ 5 นาทีเทียบเฉลี่ย 55 นาทีก่อน"},
  "Unique traders (5m)": {"my": "၅ မိနစ်အတွင်း Wallet သီးသန့်အရေအတွက်", "th": "จำนวนผู้ซื้อขายไม่ซ้ำ 5 นาที"},
  "Unique buyers / sellers": {"my": "ဝယ်သူ / ရောင်းသူ Wallet သီးသန့်", "th": "ผู้ซื้อ / ผู้ขายไม่ซ้ำ"},
  "Creator wallet (reported)": {"my": "Creator Wallet (Provider မှတင်ပြ)", "th": "วอลเล็ตผู้สร้าง (ตามรายงาน)"},
  "Creator launches observed in this session": {"my": "ဤ session တွင် တွေ့ရသော Creator launch", "th": "จำนวนการเปิดตัวที่พบในเซสชันนี้"},
  "Claimed X profile": {"my": "တင်ပြထားသော X profile", "th": "โปรไฟล์ X ที่อ้างถึง"},
  "Followers / engagement / verified official announcement": {"my": "Follower / Engagement / Official ကြေညာချက် အတည်ပြုမှု", "th": "ผู้ติดตาม / การมีส่วนร่วม / ประกาศทางการที่ตรวจสอบแล้ว"},
  "Creator past-token outcomes / sales": {"my": "Creator အရင် Token ရလဒ် / ရောင်းချမှု", "th": "ผลลัพธ์โทเคนเดิม / การขายของผู้สร้าง"},
  "Token identity, social account ownership and historical reputation are not verified.": {"my": "Token အစစ်အမှန်၊ Social account ပိုင်ရှင်နှင့် ယခင်မှတ်တမ်းများကို အတည်မပြုရသေးပါ။", "th": "ยังไม่ได้ยืนยันตัวตนโทเคน เจ้าของบัญชีโซเชียล และประวัติชื่อเสียง"},
  "Safety report not available.": {"my": "Risk report မရရှိသေးပါ။", "th": "ไม่มีรายงานความเสี่ยง"},
  "Pump.fun launch alerts": {"my": "Pump.fun Launch သတင်းအချက်ပြ", "th": "แจ้งเตือนเหรียญเปิดตัว Pump.fun"},
  "Live creation observations from PumpPortal (processed, not finalized). Latest five of up to 100 observed within 30 minutes; not complete history. Creator identity and official posts not verified.": {"my": "PumpPortal မှရသော Launch ဖြစ်စဉ်များ (processed၊ finalized မဟုတ်သေး)။ ၃၀ မိနစ်အတွင်း တွေ့ရသော ၁၀၀ အထိမှ နောက်ဆုံး ၅ ခုသာပြသည်။ မှတ်တမ်းအစုံ မဟုတ်ပါ။ Creator အထောက်အထားနှင့် Official post ကို အတည်မပြုရသေးပါ။", "th": "ข้อมูลการสร้างจาก PumpPortal แบบ processed ยังไม่ finalized แสดงห้ารายการล่าสุดจากสูงสุด 100 รายการใน 30 นาที ไม่ใช่ประวัติทั้งหมด ไม่ได้ยืนยันตัวตนผู้สร้างหรือโพสต์ทางการ"},
  "Waiting for observed launch events.": {"my": "Launch data ကို စောင့်နေသည်။", "th": "รอข้อมูลเปิดตัว"},
  "Transaction ↗": {"my": "Transaction ↗", "th": "ธุรกรรม ↗"},
  "5m transactions": {"my": "၅ မိနစ် အရောင်းအဝယ်", "th": "ธุรกรรม 5 นาที"},

  "Backtest on saved prices": {"my": "သိမ်းထားသောဈေးများဖြင့် စမ်းတွက်ရန်", "th": "ทดสอบย้อนหลังด้วยราคาที่บันทึก"},
  "Uses the pool filter above and at least 20 trades in 5m. Entry at the next quote within 60s. One position at a time. Exit within 60s after the holding period.": {"my": "အပေါ်က Pool စစ်ထုတ်မှုကို သုံးပြီး ၅ မိနစ်အတွင်း အနည်းဆုံး အရောင်းအဝယ် ၂၀ ရှိရမည်။ စက္ကန့် ၆၀ အတွင်း နောက်ဈေးဖြင့် ဝယ်ပြီး သတ်မှတ်ချိန်ပြည့်ပြီးနောက် စက္ကန့် ၆၀ အတွင်း ပြန်ရောင်းသည်ဟု ယူဆသည်။ တစ်ကြိမ်လျှင် တစ်ခုသာ တွက်သည်။", "th": "ใช้ตัวกรองพูลด้านบนและอย่างน้อย 20 ธุรกรรมใน 5 นาที เข้าเมื่อมีราคาถัดไปภายใน 60 วินาที ถือครั้งละหนึ่งสถานะ ออกภายใน 60 วินาทีหลังครบกำหนด"},
  "Minimum buy share": {"my": "အနည်းဆုံး အဝယ်အချိုး", "th": "สัดส่วนซื้อขั้นต่ำ"},
  "Hold time": {"my": "ကိုင်ထားချိန်", "th": "ระยะเวลาถือ"},
  "Total cost per trade": {"my": "တစ်ကြိမ်စာ ဝယ်ရောင်းစရိတ်", "th": "ต้นทุนรวมต่อรอบ"},
  "Completed / missing / pending": {"my": "ပြီးစီး / ဒေတာပျောက် / စောင့်ဆဲ", "th": "เสร็จ / ข้อมูลขาด / รอ"},
  "Mean after cost": {"my": "ကုန်ကျစရိတ်နုတ်ပြီး ပျမ်းမျှ", "th": "เฉลี่ยหลังหักต้นทุน"},
  "Worst after cost": {"my": "စရိတ်နုတ်ပြီး အနိမ့်ဆုံး", "th": "ต่ำสุดหลังหักต้นทุน"},
  "Positive after cost": {"my": "စရိတ်နုတ်ပြီး အမြတ်ရှိသည့်အချိုး", "th": "สัดส่วนกำไรหลังหักต้นทุน"},
  "Too few completed trades for a reliable comparison.": {"my": "ယုံကြည်စွာ နှိုင်းယှဉ်ရန် ပြီးစီးသောအကြိမ်ရေ နည်းနေသည်။", "th": "จำนวนรอบยังน้อยเกินไปสำหรับการเปรียบเทียบที่น่าเชื่อถือ"},
  "Simulated price changes less the selected cost as a percentage of entry value. Missing trades are excluded and can bias results. Execution is not guaranteed.": {"my": "ဝယ်ယူတန်ဖိုးအပေါ် ရွေးထားသော စရိတ်ရာခိုင်နှုန်းကို နုတ်တွက်သည်။ ဒေတာပျောက်သည့်အကြိမ်များ ဖယ်ထား၍ ရလဒ်လွဲနိုင်သည်။ လက်တွေ့တွင် ထိုဈေးဖြင့် ရောင်းဝယ်နိုင်မည်ဟု အာမခံမရှိပါ။", "th": "จำลองการเปลี่ยนแปลงราคาหักต้นทุนตามสัดส่วนมูลค่าเข้า การตัดรอบที่ข้อมูลขาดอาจทำให้ผลเอนเอียง ไม่รับประกันการซื้อขายจริง"},
  "Reported creator sells in sample": {"my": "နမူနာထဲတွင် ဖော်ပြထားသော Creator လိပ်စာ၏ အရောင်းများ", "th": "ยอดขายของที่อยู่ผู้สร้างที่รายงานในตัวอย่าง"},
  "Top wallets by absolute net flow": {"my": "အသားတင် ဝင်ထွက်ပမာဏအများဆုံး Wallet များ", "th": "กระเป๋าที่มียอดสุทธิสูงสุดตามค่าสัมบูรณ์"},
  "Buy USD less sell USD in this sample. Wallet ownership and profitability are unverified.": {"my": "နမူနာထဲမှ ဝယ်ငွေကို ရောင်းငွေနုတ်ထားသည်။ ပိုင်ရှင်နှင့် အမြတ်ရရှိမှုကို အတည်မပြုထားပါ။", "th": "ยอดซื้อหักยอดขายในตัวอย่าง หน่วย USD ยังไม่ได้ยืนยันเจ้าของหรือกำไร"},
  "Rapid rise": {"my": "ဈေးအလျင်အမြန်တက်နေသည်", "th": "ราคาขึ้นเร็ว"},
  "Rapid fall": {"my": "ဈေးအလျင်အမြန်ကျနေသည်", "th": "ราคาลงเร็ว"},
  "5m price move ≥10% with at least twice the usual volume and 20+ trades. Cause unknown.": {"my": "၅ မိနစ်အတွင်း ဈေး ၁၀% နှင့်အထက် ပြောင်းပြီး Volume အနည်းဆုံး ၂ ဆ၊ အရောင်းအဝယ် အကြိမ် ၂၀ နှင့်အထက် ရှိသည်။ အကြောင်းရင်း မသိရသေးပါ။", "th": "ราคาเปลี่ยนอย่างน้อย 10% ใน 5 นาที ปริมาณอย่างน้อย 2 เท่าและอย่างน้อย 20 รายการ ยังไม่ทราบสาเหตุ"},
  "Rule-based analysis": {"my": "စည်းမျဉ်းအခြေခံ သုံးသပ်ချက်", "th": "วิเคราะห์ตามเกณฑ์"},
  "Analyze with ChatGPT": {"my": "ChatGPT ဖြင့် သုံးသပ်ရန်", "th": "วิเคราะห์ด้วย ChatGPT"},
  "5m momentum": {"my": "၅ မိနစ် ဈေးအရှိန်", "th": "แรงส่ง 5 นาที"},
  "Whale risk": {"my": "အကြီးစားကိုင်ဆောင်သူ အန္တရာယ်", "th": "ความเสี่ยงจากรายใหญ่"},
  "Pool risk": {"my": "Pool အန္တရာယ်", "th": "ความเสี่ยงของพูล"},
  "Fresh coverage": {"my": "ဒေတာသစ်ဖြင့် စစ်နိုင်သည့်အပိုင်း", "th": "ความครอบคลุมข้อมูลล่าสุด"},
  "How scores work": {"my": "အမှတ်တွက်နည်း", "th": "วิธีคิดคะแนน"},
  "Momentum needs more fresh data.": {"my": "ဈေးအရှိန်တွက်ရန် ဒေတာသစ် မလုံလောက်ပါ။", "th": "ข้อมูลล่าสุดยังไม่พอวัดแรงส่ง"},
  "Upward momentum.": {"my": "ဈေးအတက်ဘက် အားသာနေသည်။", "th": "แรงส่งขาขึ้น"},
  "Downward momentum.": {"my": "ဈေးအကျဘက် အားသာနေသည်။", "th": "แรงส่งขาลง"},
  "Mixed or flat momentum.": {"my": "ဈေးအရှိန် ဦးတည်ချက် မရှင်းပါ။", "th": "แรงส่งไม่ชัดเจน"},
  "Holder risk unknown.": {"my": "ကိုင်ဆောင်မှု အန္တရာယ် မသိရသေးပါ။", "th": "ยังไม่ทราบความเสี่ยงผู้ถือ"},
  "Check large holder concentration.": {"my": "အကြီးစားကိုင်ဆောင်သူများ၏ ပိုင်ဆိုင်မှုအချိုးကို စစ်ပါ။", "th": "ตรวจสอบการกระจุกตัวของผู้ถือรายใหญ่"},
  "Pool evidence incomplete.": {"my": "Pool ဒေတာ မပြည့်စုံပါ။", "th": "ข้อมูลพูลไม่ครบ"},
  "Check liquidity and LP lock.": {"my": "Liquidity နှင့် LP Lock ကို စစ်ပါ။", "th": "ตรวจสภาพคล่องและการล็อก LP"},
  "Review token warnings below.": {"my": "အောက်ရှိ Token သတိပေးချက်များကို စစ်ပါ။", "th": "ตรวจคำเตือนโทเคนด้านล่าง"},
  "Momentum adds the signs of price change and buy share minus 50%, repeating the price sign when volume rises. Range −3 to +3. Requires 20 trades.": {"my": "ဈေးတက်ကျမှုနှင့် အဝယ်အချိုး ၅၀% ထက် များနည်းမှုအလိုက် +၁၊ ၀၊ −၁ စီပေါင်းသည်။ Volume တိုးလျှင် ဈေးအမှတ်ကို ထပ်ပေါင်းသည်။ −၃ မှ +၃ အထိရှိပြီး အရောင်းအဝယ် အကြိမ် ၂၀ လိုသည်။", "th": "รวมเครื่องหมายการเปลี่ยนราคาและสัดส่วนซื้อเทียบกับ 50% นับทิศทางราคาซ้ำเมื่อปริมาณเพิ่ม ช่วง −3 ถึง +3 ต้องมี 20 รายการ"},
  "Risk bands use 0 for no modeled flag, 1 for caution and 2 for high. Coverage counts assessable categories. No score guarantees safety.": {"my": "အန္တရာယ်အမှတ် ၀ က သတ်မှတ်ချက်အရ မတွေ့၊ ၁ က သတိထားရန်၊ ၂ က အန္တရာယ်မြင့်သည်။ စစ်နိုင်သည့်အပိုင်းအရေအတွက်ကို သီးခြားပြသည်။ အမှတ်က လုံခြုံမှုကို အာမမခံပါ။", "th": "ระดับความเสี่ยง 0 ไม่พบตามเกณฑ์ 1 ระวัง 2 สูง ความครอบคลุมนับหมวดที่ประเมินได้ คะแนนไม่รับประกันความปลอดภัย"},
  "Review the public snapshot. Copy and paste it into ChatGPT yourself. Nothing is sent automatically.": {"my": "အများကြည့်နိုင်သော ဒေတာကို စစ်ပြီး ChatGPT ထဲသို့ ကူးထည့်ပါ။ အလိုအလျောက် မပို့ပါ။", "th": "ตรวจข้อมูลสาธารณะแล้วคัดลอกไปวางใน ChatGPT เอง ไม่มีการส่งอัตโนมัติ"},
  "Snapshot changed. Update before copying.": {"my": "ဒေတာပြောင်းသွားပါပြီ။ မကူးမီ ပြန်ယူပါ။", "th": "ข้อมูลเปลี่ยนแล้ว โปรดอัปเดตก่อนคัดลอก"},
  "Prompt preview": {"my": "ကူးမည့်စာ ကြိုကြည့်ရန်", "th": "ตัวอย่างคำสั่ง"},
  "Update preview": {"my": "ကြိုကြည့်စာ ပြန်ယူရန်", "th": "อัปเดตตัวอย่าง"},
  "Copy prompt": {"my": "မေးခွန်းနှင့် ဒေတာ ကူးရန်", "th": "คัดลอกคำสั่ง"},
  "Open ChatGPT": {"my": "ChatGPT ဖွင့်ရန်", "th": "เปิด ChatGPT"},
  "Copied. Open ChatGPT and paste.": {"my": "ကူးပြီးပါပြီ။ ChatGPT ဖွင့်ပြီး ကူးထည့်ပါ။", "th": "คัดลอกแล้ว เปิด ChatGPT แล้ววาง"},
  "Select and copy the text manually.": {"my": "စာကို ရွေးပြီး ကိုယ်တိုင်ကူးပါ။", "th": "เลือกและคัดลอกข้อความเอง"},
  "Compare tokens": {"my": "Token နှိုင်းယှဉ်ရန်", "th": "เปรียบเทียบโทเคน"},
  "Add to comparison": {"my": "နှိုင်းယှဉ်ရန် ထည့်မည်", "th": "เพิ่มเพื่อเปรียบเทียบ"},
  "Update snapshot": {"my": "ဒေတာအသစ်ဖြင့် အစားထိုးရန်", "th": "อัปเดตข้อมูล"},
  "Scan each token and add its pool. Snapshots have different times and stay fixed until updated.": {"my": "Token တစ်ခုစီ စစ်ပြီး Pool ကို ထည့်ပါ။ ဒေတာယူချိန် မတူနိုင်ပါ။ ကိုယ်တိုင်ပြန်ယူမှ ပြောင်းပါမည်။", "th": "สแกนทีละโทเคนแล้วเพิ่มพูล เวลาบันทึกอาจต่างกัน ข้อมูลคงเดิมจนกว่าจะอัปเดต"},
  "Comparison storage unavailable": {"my": "နှိုင်းယှဉ်စာရင်းကို Browser တွင် မသိမ်းနိုင်ပါ။", "th": "บันทึกรายการเปรียบเทียบไม่ได้"},
  "Compare & alerts": {"my": "နှိုင်းယှဉ်ခြင်းနှင့် သတိပေးချက်များ", "th": "เปรียบเทียบและแจ้งเตือน"},
  "Liquidity drop": {"my": "Liquidity ကျဆင်းမှု", "th": "สภาพคล่องลดลง"},
  "Browser alerts": {"my": "Browser သတိပေးချက်များ", "th": "แจ้งเตือนในเบราว์เซอร์"},
  "Start alerts": {"my": "သတိပေးချက် စတင်ရန်", "th": "เริ่มแจ้งเตือน"},
  "Stop alerts": {"my": "သတိပေးချက် ရပ်ရန်", "th": "หยุดแจ้งเตือน"},
  "Zero disables a rule. Price in either direction, volume increase, liquidity drop since start. Fresh updates only while visible. Switching pools or reloading stops alerts.": {"my": "၀ ထည့်လျှင် ထိုစည်းမျဉ်း ပိတ်မည်။ ဈေးအတက်အကျ၊ Volume တိုးနှုန်းနှင့် စတင်ချိန်မှ Liquidity ကျနှုန်းကို စစ်သည်။ ဖွင့်ကြည့်နေချိန် ဒေတာသစ်ရမှ စစ်မည်။ Pool ပြောင်းလျှင် သို့မဟုတ် စာမျက်နှာ ပြန်ဖွင့်လျှင် ရပ်မည်။", "th": "ตั้ง 0 เพื่อปิดแต่ละข้อ ตรวจราคาเปลี่ยนทั้งสองทาง ปริมาณเพิ่ม และสภาพคล่องลดจากตอนเริ่ม เฉพาะข้อมูลใหม่เมื่อเปิดดู หยุดเมื่อเปลี่ยนพูลหรือโหลดใหม่"},
  "Liquidity unavailable": {"my": "Liquidity ဒေတာ မရပါ။", "th": "ไม่มีข้อมูลสภาพคล่อง"},
  "Starting liquidity": {"my": "စတင်ချိန် Liquidity", "th": "สภาพคล่องเริ่มต้น"},
  "Monitoring": {"my": "စောင့်ကြည့်နေသည်", "th": "กำลังติดตาม"},
  "Enable notifications": {"my": "စက်သို့ သတိပေးရန်", "th": "เปิดการแจ้งเตือน"},
  "Disable notifications": {"my": "စက်သို့ သတိပေးမှု ပိတ်ရန်", "th": "ปิดการแจ้งเตือน"},
  "In-page alerts only": {"my": "စာမျက်နှာထဲတွင်သာ သတိပေးမည်", "th": "แจ้งเตือนเฉพาะในหน้า"},
  "Two observations needed": {"my": "အနည်းဆုံး မှတ်တမ်း ၂ ခု လိုသည်။", "th": "ต้องมีข้อมูลอย่างน้อย 2 จุด"},
  "Inspect point": {"my": "မှတ်တမ်းတစ်ခုချင်း ကြည့်ရန်", "th": "ดูค่าแต่ละจุด"},
  "Range": {"my": "အနိမ့်ဆုံးမှ အမြင့်ဆုံး", "th": "ช่วงค่า"},
  "History & statistics": {"my": "မှတ်တမ်းနှင့် စာရင်းအင်း", "th": "ประวัติและสถิติ"},
  "Metric": {"my": "တိုင်းတာချက်", "th": "ตัวชี้วัด"},
  "Window ends at last sample. Chart gaps exceed 90s. Statistics use prices and volume.": {"my": "နောက်ဆုံးမှတ်တမ်းအထိ တွက်ထားသည်။ စက္ကန့် ၉၀ ကျော် ကွာလျှင် မျဉ်းမဆက်ပါ။ ဈေးနှင့် Volume ကိုသုံး၍ တွက်သည်။", "th": "นับถึงข้อมูลล่าสุด เว้นกราฟเมื่อห่างเกิน 90 วินาที สถิติใช้ราคาและปริมาณ"},
  "SMA · 10": {"my": "ပျမ်းမျှဈေး · ၁၀", "th": "ราคาเฉลี่ย · 10"},
  "Max drawdown": {"my": "အမြင့်ဆုံးမှ အများဆုံးကျနှုန်း", "th": "การลดลงสูงสุดจากจุดสูงสุด"},
  "Median return · 5m": {"my": "အလယ်ကိန်း အပြောင်းအလဲ · ၅ မိနစ်", "th": "มัธยฐานผลตอบแทน · 5 นาที"},
  "Std. deviation · 5m": {"my": "စံသွေဖည်မှု · ၅ မိနစ်", "th": "ส่วนเบี่ยงเบนมาตรฐาน · 5 นาที"},
  "Volume Z": {"my": "Volume Z အမှတ်", "th": "คะแนน Z ปริมาณ"},
  "Return / volume r": {"my": "ဈေးပြောင်းနှုန်းနှင့် Volume ဆက်စပ်မှု", "th": "สหสัมพันธ์ผลตอบแทนกับปริมาณ"},
  "Return samples": {"my": "ဈေးအပြောင်းအလဲ နမူနာ", "th": "จำนวนผลตอบแทน"},
  "Matched volumes": {"my": "Volume နှင့် တွဲရသော နမူနာ", "th": "จำนวนคู่ที่มีปริมาณ"},
  "SMA uses 10 quotes. Returns use separate 5–6m intervals. Pearson r needs 5 pairs. Volume Z needs 5–20 prior samples. Gaps may hide losses.": {"my": "SMA သည် နောက်ဆုံးဈေး ၁၀ ခု၏ ပျမ်းမျှဖြစ်သည်။ ၅–၆ မိနစ်စီ မထပ်သောကာလများကို သုံးသည်။ Pearson r အတွက် ၅ တွဲ၊ Volume Z အတွက် ယခင် ၅–၂၀ ခု လိုသည်။ ဒေတာပြတ်လျှင် အရှုံးအချို့ မတွေ့နိုင်ပါ။", "th": "SMA ใช้ 10 ราคาล่าสุด ผลตอบแทนใช้ช่วง 5–6 นาทีไม่ซ้อนกัน Pearson r ต้องมี 5 คู่ Z ใช้ 5–20 จุดก่อนหน้า ข้อมูลขาดอาจซ่อนการขาดทุน"},
  "Realized equity": {"my": "ပိတ်ပြီး အမြတ်အရှုံးပါ လက်ကျန်", "th": "ทุนรวมกำไรขาดทุนที่ปิดแล้ว"},
  "Group by": {"my": "ကာလအလိုက်", "th": "จัดกลุ่มตาม"},
  "day": {"my": "နေ့အလိုက်", "th": "รายวัน"},
  "week": {"my": "အပတ်အလိုက်", "th": "รายสัปดาห์"},
  "month": {"my": "လအလိုက်", "th": "รายเดือน"},
  "Starting balance plus closed P&L by trade order. Open trades excluded. UTC weeks start Monday.": {"my": "မူလငွေနှင့် ပိတ်ပြီးသော အရောင်းအဝယ်များ၏ အမြတ်အရှုံးကို အစဉ်လိုက် ပေါင်းသည်။ ဖွင့်ထားဆဲ မပါပါ။ UTC အပတ်ကို တနင်္လာနေ့မှ စသည်။", "th": "ทุนเริ่มต้นรวมกำไรขาดทุนตามลำดับที่ปิด ไม่รวมสถานะเปิด สัปดาห์ UTC เริ่มวันจันทร์"},
  "Performance": {"my": "စမ်းသပ်ရလဒ်", "th": "ผลการจำลอง"},
  "Current risk breakdown": {"my": "လက်ရှိ အန္တရာယ် အမှတ်အသေးစိတ်", "th": "รายละเอียดความเสี่ยงล่าสุด"},
  "Fresh evidence only. Expand a category for details. Missing inputs are unscored.": {"my": "ဒေတာသစ်ကိုသာ သုံးသည်။ အသေးစိတ်ကြည့်ရန် ကဏ္ဍကိုနှိပ်ပါ။ မသိရသည့်အပိုင်းကို အမှတ်မပေးပါ။", "th": "ใช้ข้อมูลล่าสุดเท่านั้น กดแต่ละหมวดเพื่อดูรายละเอียด ข้อมูลที่ขาดจะไม่มีคะแนน"},
  "Trades": {"my": "အရောင်းအဝယ်", "th": "รายการ"},
  "Win rate": {"my": "အမြတ်ရ အချိုး", "th": "อัตรากำไร"},
  "P&L": {"my": "အမြတ်အရှုံး", "th": "กำไรขาดทุน"},
  "Exit estimate": {"my": "ပြန်ရောင်းလျှင် ရနိုင်မည့် တန်ဖိုး", "th": "ประมาณการเมื่อขาย"},
  "Requests a hypothetical token-to-USDC quote from Jupiter. Routes may use other pools. No wallet or trade. Estimates expire after 30 seconds and exclude network costs.": {"my": "Jupiter မှ Token ကို USDC သို့ လဲလှယ်မည့် နမူနာဈေးနှုန်းကို တောင်းယူသည်။ အခြား Pool များလည်း သုံးနိုင်သည်။ Wallet မချိတ်ပါ။ အရောင်းအဝယ် မလုပ်ပါ။ စက္ကန့် ၃၀ အကြာတွင် သက်တမ်းကုန်ပြီး ကွန်ရက်ခ မပါဝင်ပါ။", "th": "ขอราคาจำลองแลกโทเคนเป็น USDC จาก Jupiter เส้นทางอาจผ่านพูลอื่น ไม่เชื่อมวอลเล็ตและไม่มีการซื้อขาย ราคาใช้ได้ 30 วินาทีและไม่รวมค่าธรรมเนียมเครือข่าย"},
  "No verified Jupiter quote available.": {"my": "Jupiter မှ အတည်ပြုနိုင်သောဈေး မရပါ။", "th": "ไม่มีราคาที่ตรวจสอบได้จาก Jupiter"},
  "Check exit quote": {"my": "ပြန်ရောင်းဈေး စစ်ရန်", "th": "ตรวจสอบราคาขาย"},
  "Requires a fresh market price and token decimals from RugCheck. USDC cannot be quoted against itself.": {"my": "လတ်တလောဈေးနှုန်းနှင့် RugCheck မှ Token ဒဿမအရေအတွက် လိုသည်။ USDC အချင်းချင်း မလဲနိုင်ပါ။", "th": "ต้องมีราคาตลาดล่าสุดและจำนวนทศนิยมโทเคนจาก RugCheck ไม่รองรับการแลก USDC เป็น USDC"},
  "Estimated output": {"my": "ခန့်မှန်းရရှိငွေ", "th": "จำนวนที่จะได้รับโดยประมาณ"},
  "Price impact": {"my": "ဈေးနှုန်းအပေါ် သက်ရောက်မှု", "th": "ผลกระทบต่อราคา"},
  "Rate limited": {"my": "တောင်းဆိုမှု ကန့်သတ်ထားသည်", "th": "ถึงขีดจำกัดคำขอ"},
  "Updating": {"my": "ဒေတာယူနေသည်", "th": "กำลังอัปเดต"},
  "Fresh": {"my": "ဒေတာသစ်ရရှိထားသည်", "th": "ข้อมูลล่าสุด"},
  "Unavailable": {"my": "ဒေတာမရနိုင်ပါ", "th": "ไม่มีข้อมูล"},
  "Partial data": {"my": "ဒေတာတချို့သာ ရရှိသည်", "th": "มีข้อมูลบางส่วน"},
  "DexScreener rate limit reached.": {"my": "DexScreener တောင်းဆိုမှု ကန့်သတ်ချက်ပြည့်နေသည်။ အလိုအလျောက် ပြန်စမ်းပါမည်။", "th": "ถึงขีดจำกัดคำขอ DexScreener แล้ว ระบบจะลองใหม่อัตโนมัติ"},
  "Market data unavailable.": {"my": "ဈေးကွက်ဒေတာ မရရှိသေးပါ။", "th": "ไม่สามารถโหลดข้อมูลตลาดได้"},
  "At least {n} trades are needed for a buy share.": {"my": "အဝယ်အချိုးပြရန် အရောင်းအဝယ် အနည်းဆုံး {n} ကြိမ် လိုအပ်သည်။", "th": "ต้องมีธุรกรรมอย่างน้อย {n} ครั้งจึงจะแสดงสัดส่วนซื้อ"},
  "Low sample · {n}": {"my": "{n} ကြိမ်သာရှိသည်", "th": "ข้อมูลน้อย · {n} ครั้ง"},
  "Market summary": {"my": "ဈေးကွက် အနှစ်ချုပ်", "th": "สรุปตลาด"},
  "Token checks": {"my": "Token စစ်ဆေးချက်", "th": "การตรวจสอบโทเคน"},
  "Authorities, creator and RugCheck": {"my": "ထိန်းချုပ်ခွင့်၊ ဖန်တီးသူနှင့် RugCheck", "th": "สิทธิ์ควบคุม ผู้สร้าง และ RugCheck"},
  "Top 10 excluding pools": {"my": "Pool မပါ ထိပ်ဆုံး ၁၀ ဦး", "th": "10 อันดับแรกที่ไม่รวมพูล"},
  "Selected pool": {"my": "ရွေးထားသော Pool", "th": "พูลที่เลือก"},
  "Pool LP locked": {"my": "Pool တွင် Lock ထားသော LP", "th": "LP ที่ล็อกในพูล"},
  "5m volume momentum": {"my": "၅ မိနစ်စာ Volume အပြောင်းအလဲ", "th": "การเปลี่ยนแปลงปริมาณ 5 นาที"},
  "Previous 55m average per 5m": {"my": "ယခင် ၅၅ မိနစ်၏ ၅ မိနစ်စာ ပျမ်းမျှ", "th": "ค่าเฉลี่ยต่อ 5 นาทีของ 55 นาทีก่อนหน้า"},
  "Evidence coverage": {"my": "စစ်ဆေးနိုင်သော အပိုင်း", "th": "ข้อมูลที่ประเมินได้"},
  "Pool history": {"my": "Pool မှတ်တမ်း", "th": "ประวัติพูล"},
  "Recording": {"my": "မှတ်တမ်းတင်နေသည်", "th": "กำลังบันทึก"},
  "Record fresh quotes for this pool in this browser while this tab is visible. Switching pools or reloading stops recording. Up to 7 days or 12,000 observations across pools.": {"my": "ဤစာမျက်နှာကို ကြည့်နေစဉ် ရွေးထားသည့် Pool ၏ ဈေးနှုန်းအသစ်များကို ဤ browser တွင်သာ သိမ်းမည်။ Pool ပြောင်းလျှင် သို့မဟုတ် စာမျက်နှာ ပြန်ဖွင့်လျှင် ရပ်မည်။ Pool အားလုံးအတွက် ၇ ရက်အတွင်း မှတ်တမ်း ၁၂,၀၀၀ အထိ သိမ်းနိုင်သည်။", "th": "บันทึกราคาล่าสุดของพูลนี้ในเบราว์เซอร์เมื่อเปิดดูแท็บนี้ การเปลี่ยนพูลหรือโหลดหน้าใหม่จะหยุดการบันทึก เก็บไม่เกิน 7 วันหรือ 12,000 รายการรวมทุกพูล"},
  "Stop recording": {"my": "မှတ်တမ်းတင်ခြင်း ရပ်ရန်", "th": "หยุดบันทึก"},
  "Record this pool": {"my": "ဤ Pool ကို မှတ်တမ်းတင်ရန်", "th": "บันทึกพูลนี้"},
  "Export history CSV": {"my": "မှတ်တမ်း CSV ရယူရန်", "th": "ส่งออกประวัติ CSV"},
  "Clear this pool": {"my": "ဤ Pool မှတ်တမ်း ရှင်းရန်", "th": "ล้างประวัติพูลนี้"},
  "Confirm clear history": {"my": "မှတ်တမ်းဖျက်ရန် အတည်ပြုမည်", "th": "ยืนยันล้างประวัติ"},
  "History storage unavailable in this browser.": {"my": "ဤ browser တွင် မှတ်တမ်း မသိမ်းနိုင်ပါ။", "th": "เบราว์เซอร์นี้ไม่สามารถจัดเก็บประวัติได้"},
  "Holder changes": {"my": "ကိုင်ဆောင်မှု အပြောင်းအလဲ", "th": "การเปลี่ยนแปลงผู้ถือ"},
  "Pool flag at observation": {"my": "မှတ်တမ်းတင်ချိန် Pool သတိပေးချက်", "th": "สถานะความเสี่ยงของพูลขณะบันทึก"},
  "All observations": {"my": "မှတ်တမ်းအားလုံး", "th": "ข้อมูลทั้งหมด"},
  "Matched / eligible": {"my": "နှိုင်းယှဉ်နိုင်မှု / အချိန်ပြည့်ပြီး", "th": "จับคู่ได้ / ครบเวลา"},
  "Mean price change": {"my": "ပျမ်းမျှ ဈေးပြောင်းလဲမှု", "th": "การเปลี่ยนแปลงราคาเฉลี่ย"},
  "Positive changes": {"my": "ဈေးတက်သည့် အချိုး", "th": "สัดส่วนที่ราคาเพิ่มขึ้น"},
  "Compares the first quote within 60 seconds after each horizon. Windows overlap. Missing exits are excluded. Price changes omit costs and do not measure trading profit.": {"my": "အချိန်ပြည့်ပြီး စက္ကန့် ၆၀ အတွင်း ပထမဆုံးရသော ဈေးနှုန်းနှင့် နှိုင်းယှဉ်သည်။ ကာလများ ထပ်နေနိုင်ပြီး နောက်ဆုံးဈေး မရသည့်မှတ်တမ်းများကို ချန်ထားသည်။ ဈေးပြောင်းလဲမှုတွင် ကုန်ကျစရိတ် မပါဝင်သဖြင့် အမြတ်နှုန်းအဖြစ် မယူဆသင့်ပါ။", "th": "ใช้ราคาแรกภายใน 60 วินาทีหลังครบแต่ละช่วง ช่วงเวลาอาจทับซ้อนกันและไม่นับคู่ที่ขาดราคาปลายทาง การเปลี่ยนแปลงราคาไม่รวมต้นทุนและไม่ได้วัดกำไรจากการซื้อขาย"},
  "Sample trade flow": {"my": "နမူနာ အရောင်းအဝယ်စာရင်း", "th": "กระแสซื้อขายในตัวอย่าง"},
  "Buy USD / unique buyers": {"my": "အဝယ် USD / ဝယ်သည့် Wallet အရေအတွက်", "th": "มูลค่าซื้อ USD / วอลเล็ตผู้ซื้อ"},
  "Sell USD / unique sellers": {"my": "အရောင်း USD / ရောင်းသည့် Wallet အရေအတွက်", "th": "มูลค่าขาย USD / วอลเล็ตผู้ขาย"},
  "Net buy volume": {"my": "အဝယ် − အရောင်း တန်ဖိုး", "th": "มูลค่าซื้อสุทธิ"},
  "Average trade": {"my": "တစ်ကြိမ် ပျမ်းမျှတန်ဖိုး", "th": "มูลค่าเฉลี่ยต่อรายการ"},
  "Only validated sample trades are counted. One wallet can appear on both sides.": {"my": "စစ်ဆေးပြီး နမူနာစာရင်းထဲမှသာ တွက်ထားသည်။ Wallet တစ်ခုက ဝယ်ရော ရောင်းပါ လုပ်နိုင်သည်။", "th": "นับเฉพาะรายการตัวอย่างที่ผ่านการตรวจสอบ วอลเล็ตเดียวกันอาจอยู่ทั้งฝั่งซื้อและขาย"},
  "Solana Market Research & Risk Analysis":{"my":"Solana ဈေးကွက်နှင့် Risk ခွဲခြမ်းလေ့လာမှု","th":"การวิจัยตลาดและวิเคราะห์ความเสี่ยง Solana"},
  "Metric guide":{"my": "တိုင်းတာချက်များ၏ အဓိပ္ပာယ်", "th": "คำอธิบายตัวชี้วัด"},
  "Market cap: estimated circulating token value (price × circulating supply), when the provider reports it.":{"my": "Market cap: လည်ပတ်နေသော token ပမာဏ × ဈေးနှုန်း။ Provider တွင် ဒေတာရှိမှ ပြသည်။", "th": "มูลค่าตลาด: มูลค่าโทเคนหมุนเวียนโดยประมาณ (ราคา × อุปทานหมุนเวียน) เมื่อผู้ให้บริการมีข้อมูล"},
  "Liquidity: reported value of assets in the selected trading pool. It is not a guarantee that a trade can execute at the displayed price.":{"my": "Liquidity: ရွေးထားသည့် pool ထဲရှိ ပိုင်ဆိုင်မှုတန်ဖိုး။ ပြထားသောဈေးဖြင့် အရောင်းအဝယ်ဖြစ်မည်ဟု အာမမခံပါ။", "th": "สภาพคล่อง: มูลค่าสินทรัพย์ที่รายงานในพูลที่เลือก ไม่รับประกันว่าจะซื้อขายได้ตามราคาที่แสดง"},
  "Price change: percentage movement over the indicated period. Green means up; red means down, not a buy or sell signal.":{"my": "Price change: ဖော်ပြထားသည့် အချိန်အတွင်း ဈေးနှုန်း ရာခိုင်နှုန်းပြောင်းလဲမှု။ အစိမ်းသည် တက်ခြင်း၊ အနီသည် ကျခြင်းသာဖြစ်ပြီး ဝယ်/ရောင်း အချက်ပြမဟုတ်ပါ။", "th": "การเปลี่ยนแปลงราคา: ร้อยละการเคลื่อนไหวในช่วงเวลาที่ระบุ สีเขียวคือขึ้น สีแดงคือลง ไม่ใช่สัญญาณซื้อขาย"},
  "Volume and transactions guide":{"my": "Volume နှင့် အရောင်းအဝယ် ရှင်းလင်းချက်", "th": "คำอธิบายปริมาณและธุรกรรม"},
  "Volume is reported trading value. Buys and sells are transaction counts, not unique wallets; buy share is the fraction of transactions classified as buys.":{"my": "Volume သည် ဖော်ပြထားသော အရောင်းအဝယ်တန်ဖိုး။ Buys/Sells သည် trade အရေအတွက်ဖြစ်ပြီး wallet အရေအတွက် မဟုတ်ပါ။ Buy share သည် buy trade အချိုးဖြစ်သည်။", "th": "ปริมาณคือมูลค่าซื้อขายที่รายงาน จำนวนซื้อและขายคือจำนวนธุรกรรม ไม่ใช่จำนวนวอลเล็ตที่ไม่ซ้ำ สัดส่วนซื้อคือสัดส่วนธุรกรรมที่จัดเป็นการซื้อ"},
  "Estimate details":{"my": "ခန့်မှန်းချက် အသေးစိတ်", "th": "รายละเอียดการประมาณการ"},
  "Warning details":{"my": "သတိပေးချက် အသေးစိတ်", "th": "รายละเอียดคำเตือน"},
  "Research details":{"my": "လေ့လာမှု အသေးစိတ်", "th": "รายละเอียดการวิเคราะห์"},
  "How paper copy works":{"my": "Paper Copy လုပ်ဆောင်ပုံ", "th": "วิธีทำงานของการคัดลอกจำลอง"},
  "Local journal only":{"my": "ဤ browser တွင်သာ မှတ်တမ်းရှိသည်", "th": "บันทึกในเบราว์เซอร์นี้เท่านั้น"},
  "No modeled flag does not mean safe.":{"my": "Risk အချက်ပြမရှိခြင်းသည် လုံခြုံသည်ဟု မဆိုလိုပါ။", "th": "ไม่มีสัญญาณความเสี่ยงไม่ได้หมายความว่าปลอดภัย"},
  "Search X ↗":{"my": "X တွင်ရှာရန် ↗", "th": "ค้นหาบน X ↗"},
  "X search only; live news not connected.":{"my": "X တွင်ရှာရန်သာ။ Live news မချိတ်ရသေးပါ။", "th": "ค้นหา X เท่านั้น ยังไม่เชื่อมข่าวสด"},
  "Liquidity screen only; safety and X posts not checked.":{"my": "Liquidity စစ်ဆေးချက်သာ။ Safety နှင့် X သတင်း မစစ်ရသေးပါ။", "th": "คัดกรองสภาพคล่องเท่านั้น ยังไม่ตรวจความปลอดภัยและโพสต์ X"},
  "Fewer pool metrics":{"my": "အချက်အလက် လျှော့ပြရန်", "th": "แสดงข้อมูลน้อยลง"},
  "All pool metrics":{"my": "Pool အချက်အလက် အားလုံး", "th": "ข้อมูลพูลทั้งหมด"},
  "Stale or paused data":{"my": "ဒေတာဟောင်း သို့မဟုတ် ရပ်ထားသည်", "th": "ข้อมูลเก่าหรือหยุดชั่วคราว"},
  "High liquidity risk":{"my": "Liquidity အန္တရာယ်မြင့်", "th": "ความเสี่ยงสภาพคล่องสูง"},
  "Liquidity caution":{"my": "Liquidity သတိထားရန်", "th": "ระวังสภาพคล่อง"},
  "Market data only":{"my": "ဈေးကွက်ဒေတာသာ", "th": "ข้อมูลตลาดเท่านั้น"},
  "All risk evidence":{"my": "Risk အထောက်အထား အားလုံး", "th": "หลักฐานความเสี่ยงทั้งหมด"},
  "Token and pair addresses":{"my": "Token နှင့် Pool လိပ်စာများ", "th": "ที่อยู่โทเคนและคู่ซื้อขาย"},
  "More market metrics":{"my": "ဈေးကွက်အချက်အလက် ထပ်ကြည့်ရန်", "th": "ดูข้อมูลตลาดเพิ่มเติม"},

  "Paper copy assumptions":{"my":"Paper Copy တွက်ချက်မှု အခြေခံများ","th":"สมมติฐานการคัดลอกจำลอง"},
  "Practice at current price, not the original trade price.":{"my":"မူရင်း trade ဈေးမဟုတ်ဘဲ လက်ရှိဈေးနဲ့ စမ်းသပ်သည်။","th":"ฝึกด้วยราคาปัจจุบัน ไม่ใช่ราคาธุรกรรมเดิม"},
  "Access code only. Never enter your API key.":{"my":"Access code သာထည့်ပါ။ API key မထည့်ပါနှင့်။","th":"กรอกเฉพาะรหัสเข้าถึง ห้ามกรอก API key"},
  "Matched sample ROI is not actual wallet profit or a buy signal.":{"my":"နမူနာ ROI သည် အမှန်တကယ် wallet အမြတ် သို့မဟုတ် ဝယ်ရန် အချက်ပြမှု မဟုတ်ပါ။","th":"ROI ของตัวอย่างไม่ใช่กำไรจริงของวอลเล็ตหรือสัญญาณซื้อ"},
  "Paper copy workflow": {"my":"Paper Copy လုပ်ဆောင်ပုံ","th":"ขั้นตอนจำลองการคัดลอก"},
  "Connect & load trades": {"my":"ချိတ်ဆက်ပြီး trade ဒေတာယူရန်","th":"เชื่อมต่อและโหลดธุรกรรม"},
  "Choose a wallet": {"my":"Wallet တစ်ခုရွေးရန်","th":"เลือกวอลเล็ต"},
  "Choose a trade": {"my":"Trade တစ်ခုရွေးရန်","th":"เลือกรายการซื้อขาย"},
  "Confirm paper copy": {"my":"Paper Copy အတည်ပြုရန်","th":"ยืนยันการคัดลอกจำลอง"},
  "View your results": {"my":"စမ်းသပ်ရလဒ်ကြည့်ရန်","th":"ดูผลลัพธ์"},
  "Next step": {"my":"နောက်လုပ်ရမည့်အဆင့်","th":"ขั้นตอนถัดไป"},
  "Enter your private access code and load recent pool trades.": {"my":"ကိုယ်ပိုင် access code ထည့်ပြီး လတ်တလော pool trade များယူပါ။","th":"กรอกรหัสเข้าถึงส่วนตัวแล้วโหลดธุรกรรมล่าสุด"},
  "Review the amount and confirm the virtual action.": {"my":"စမ်းသပ်ငွေပမာဏ စစ်ပြီး အတည်ပြုပါ။","th":"ตรวจสอบจำนวนและยืนยันการจำลอง"},
  "Your virtual position was recorded below.": {"my":"စမ်းသပ် position ကို အောက်မှာ မှတ်တမ်းတင်ထားပါသည်။","th":"บันทึกสถานะจำลองไว้ด้านล่างแล้ว"},
  "Choose a Buy trade to open a virtual position.": {"my":"စမ်းသပ်ဝယ်ယူရန် Buy trade တစ်ခုရွေးပါ။","th":"เลือกรายการซื้อเพื่อเปิดสถานะจำลอง"},
  "Choose a wallet from the list or enter its public address.": {"my":"စာရင်းထဲက wallet ကိုရွေးပါ သို့မဟုတ် public address ထည့်ပါ။","th":"เลือกวอลเล็ตจากรายการหรือกรอกที่อยู่สาธารณะ"},
  "Data limits & safety information": {"my":"ဒေတာကန့်သတ်ချက်နှင့် လုံခြုံရေးအချက်အလက်","th":"ข้อจำกัดข้อมูลและความปลอดภัย"},
  "Enter the private access code you set up in Cloudflare, then load trades for the selected pool.": {"my":"Cloudflare တွင် သတ်မှတ်ထားသော ကိုယ်ပိုင် access code ထည့်ပြီး ရွေးထားသည့် pool trade များကို ယူပါ။","th":"กรอกรหัสส่วนตัวที่ตั้งใน Cloudflare แล้วโหลดธุรกรรมของพูลที่เลือก"},
  "Choose Follow & view beside a wallet. No wallet address is needed if you select from the table.": {"my":"Wallet ဘေးရှိ Follow & view ကိုနှိပ်ပါ။ ဇယားမှရွေးလျှင် wallet address ထည့်ရန် မလိုပါ။","th":"กดติดตามและดูข้างวอลเล็ต ไม่ต้องกรอกที่อยู่เมื่อเลือกจากตาราง"},
  "Add a known public wallet (optional)": {"my":"သိထားသော public wallet ထပ်ထည့်ရန် (မလိုလျှင် ကျော်နိုင်သည်)","th":"เพิ่มวอลเล็ตสาธารณะที่รู้จัก (ไม่บังคับ)"},
  "Follow & view": {"my":"စောင့်ကြည့်ပြီး ကြည့်ရန်","th":"ติดตามและดู"},
  "Use Buy trades only, then select Prepare paper copy beside a trade.": {"my":"Buy trades only ကိုရွေးပြီး trade ဘေးက Prepare paper copy ကိုနှိပ်ပါ။","th":"เลือกเฉพาะรายการซื้อ แล้วกดเตรียมจำลองการคัดลอก"},
  "Review the virtual amount, fees and slippage. This does not place a real order.": {"my":"စမ်းသပ်ငွေ၊ အခကြေးငွေနှင့် slippage စစ်ပါ။ ငွေအစစ် အရောင်းအဝယ် မလုပ်ပါ။","th":"ตรวจสอบจำนวนเงินจำลอง ค่าธรรมเนียม และ slippage ไม่มีคำสั่งเงินจริง"},
  "Current section":{"my":"လက်ရှိအပိုင်း","th":"ส่วนปัจจุบัน"},
  "Jump to section":{"my":"အပိုင်းရွေးရန်","th":"ไปยังส่วน"},
  "Paper signal lookback": {"my":"Paper copy အချိန်ကန့်သတ်ချက်","th":"ช่วงเวลาสัญญาณจำลอง"},
  "minutes": {"my":"မိနစ်","th":"นาที"},
  "Buy trades only": {"my":"ဝယ်ထားသော trade များသာ","th":"เฉพาะรายการซื้อ"},
  "Older signals are practice only: simulation uses the current market price, never the original trader fill. Refresh the trade sample if more than five minutes old.": {"my":"အဟောင်း signal များကို လေ့ကျင့်ရန်သာ သုံးပါ။ စမ်းသပ်မှုသည် မူရင်း trader ဝယ်ဈေးမဟုတ်ဘဲ လက်ရှိဈေးနှုန်းကို သုံးသည်။ Trade နမူနာကို ၅ မိနစ်ကျော်လျှင် ပြန်ယူပါ။","th":"สัญญาณเก่ามีไว้ฝึกเท่านั้น การจำลองใช้ราคาตลาดปัจจุบัน ไม่ใช่ราคาที่ผู้ค้าต้นทางได้จริง โหลดตัวอย่างใหม่เมื่อเก่ากว่า 5 นาที"},
  "{n} min ago": {"my":"လွန်ခဲ့သည့် {n} မိနစ်","th":"{n} นาทีที่แล้ว"},
  "Follow this wallet first.": {"my":"ဤ wallet ကို အရင်စောင့်ကြည့်ပါ။","th":"ติดตามวอลเล็ตนี้ก่อน"},
  "Already copied.": {"my":"Copy စမ်းပြီးပြီ။","th":"คัดลอกแล้ว"},
  "Outside selected lookback.": {"my":"ရွေးထားသော အချိန်အကွာအဝေး ပြင်ပဖြစ်သည်။","th":"อยู่นอกช่วงเวลาที่เลือก"},
  "Reload recent pool trades.": {"my":"လတ်တလော trade များ ပြန်ယူပါ။","th":"โหลดธุรกรรมล่าสุดของพูลใหม่"},
  "Trade provider request failed.": {"my":"Trade data တောင်းဆိုမှု မအောင်မြင်ပါ။","th":"คำขอข้อมูลธุรกรรมล้มเหลว"},
  "Trade provider returned non-JSON data.": {"my":"Provider မှ JSON မဟုတ်သော ဒေတာ ပြန်လာသည်။","th":"ผู้ให้บริการส่งข้อมูลที่ไม่ใช่ JSON"},
  "Trade provider returned no usable records.": {"my":"Provider မှ အသုံးပြုနိုင်သော trade မှတ်တမ်း မရပါ။","th":"ผู้ให้บริการไม่ส่งรายการธุรกรรมที่ใช้ได้"},
  "Trade provider connection failed.": {"my":"Trade provider ချိတ်ဆက်မှု မအောင်မြင်ပါ။","th":"เชื่อมต่อผู้ให้บริการธุรกรรมไม่สำเร็จ"},
  "Wallet access code (if configured)": {"my":"Wallet အသုံးပြုခွင့်ကုဒ် (သတ်မှတ်ထားလျှင်)","th":"รหัสเข้าถึงวอลเล็ต (หากตั้งค่าไว้)"},
  "Only the access code is entered here, never an API key. It is not saved in browser storage.": {"my":"ဤနေရာတွင် အသုံးပြုခွင့်ကုဒ်သာ ထည့်ပါ။ API key မထည့်ပါနှင့်။ Browser မှတ်ဉာဏ်တွင် မသိမ်းပါ။","th":"กรอกเฉพาะรหัสเข้าถึง ห้ามกรอก API key รหัสจะไม่ถูกบันทึกในเบราว์เซอร์"},
  "Wallet access code required.": {"my":"Wallet အသုံးပြုခွင့်ကုဒ် လိုအပ်ပါသည်။","th":"ต้องใช้รหัสเข้าถึงวอลเล็ต"},
  "Wallet data access is not configured.": {"my":"Wallet ဒေတာ အသုံးပြုခွင့် မသတ်မှတ်ရသေးပါ။","th":"ยังไม่ได้ตั้งค่าการเข้าถึงข้อมูลวอลเล็ต"},
  "Demo API access unavailable.": {"my":"Demo API အသုံးပြုခွင့် မရပါ။","th":"ไม่สามารถเข้าถึง Demo API ได้"},
  "Wallet tracker & paper copy": {"my":"Wallet စောင့်ကြည့်ခြင်းနှင့် Copy စမ်းသပ်ခြင်း","th":"ติดตามวอลเล็ตและจำลองการคัดลอก"},
  "Free recent trades from the selected Pump.fun or PumpSwap pool, not wallet-wide history. Matched sample return excludes unobserved trades, transfers and fees; it is not actual wallet profit or a buy signal.": {"my":"ရွေးထားသော Pump.fun/PumpSwap pool မှ လတ်တလော အရောင်းအဝယ်များသာဖြစ်ပြီး wallet တစ်ခုလုံး၏မှတ်တမ်း မဟုတ်ပါ။ ကိုက်ညီသော နမူနာရလဒ်တွင် မမြင်ရသော အရောင်းအဝယ်၊ လွှဲပြောင်းမှုနှင့် အခကြေးငွေ မပါပါ။ ဝယ်ရန် အချက်ပြမှု သို့မဟုတ် wallet ၏ အမှန်တကယ်အမြတ် မဟုတ်ပါ။","th":"ธุรกรรมล่าสุดฟรีจากพูล Pump.fun หรือ PumpSwap ที่เลือก ไม่ใช่ประวัติทั้งวอลเล็ต ผลตอบแทนของตัวอย่างที่จับคู่ไม่รวมธุรกรรมที่ไม่เห็น การโอน และค่าธรรมเนียม ไม่ใช่กำไรจริงหรือสัญญาณซื้อ"},
  "Loading pool trades": {"my":"Pool အရောင်းအဝယ်များ ယူနေသည်","th":"กำลังโหลดธุรกรรมพูล"},
  "Load recent pool trades": {"my":"လတ်တလော Pool အရောင်းအဝယ်များ ယူရန်","th":"โหลดธุรกรรมล่าสุดของพูล"},
  "Select a Pump.fun or PumpSwap market first.": {"my":"Pump.fun သို့မဟုတ် PumpSwap market ကို အရင်ရွေးပါ။","th":"เลือกตลาด Pump.fun หรือ PumpSwap ก่อน"},
  "{n} usable / {total} received": {"my":"အသုံးပြုနိုင် {n} / ရရှိ {total}","th":"ใช้ได้ {n} / ได้รับ {total}"},
  "{n} excluded": {"my":"ဖယ်ထား {n} ခု","th":"ตัดออก {n} รายการ"},
  "Public wallet address": {"my":"Public wallet လိပ်စာ","th":"ที่อยู่วอลเล็ตสาธารณะ"},
  "Follow wallet": {"my":"Wallet စောင့်ကြည့်ရန်","th":"ติดตามวอลเล็ต"},
  "Followed wallets only": {"my":"စောင့်ကြည့်ထားသော wallet များသာ","th":"เฉพาะวอลเล็ตที่ติดตาม"},
  "Sort by matched sample ROI (2+ matched sells)": {"my":"နမူနာ ROI အလိုက်စီရန် (ကိုက်ညီရောင်းချမှု ၂ ခုနှင့်အထက်)","th":"เรียง ROI ของตัวอย่าง (ขายที่จับคู่ 2 ครั้งขึ้นไป)"},
  "Matched sells": {"my":"ကိုက်ညီသော ရောင်းချမှု","th":"การขายที่จับคู่"},
  "Unmatched sells": {"my":"မကိုက်ညီသော ရောင်းချမှု","th":"การขายที่จับคู่ไม่ได้"},
  "Sample P&L (before fees)": {"my":"နမူနာ အမြတ်/အရှုံး (အခမနုတ်မီ)","th":"กำไร/ขาดทุนตัวอย่าง (ก่อนค่าธรรมเนียม)"},
  "Sample ROI (before fees)": {"my":"နမူနာ ROI (အခမနုတ်မီ)","th":"ROI ตัวอย่าง (ก่อนค่าธรรมเนียม)"},
  "View trades": {"my":"အရောင်းအဝယ်များကြည့်ရန်","th":"ดูธุรกรรม"},
  "No matching wallet activity in this sample.": {"my":"ဤနမူနာတွင် ကိုက်ညီသော wallet လှုပ်ရှားမှု မရှိပါ။","th":"ไม่พบกิจกรรมวอลเล็ตที่ตรงกันในตัวอย่าง"},
  "Selected wallet": {"my":"ရွေးထားသော wallet","th":"วอลเล็ตที่เลือก"},
  "Time": {"my":"အချိန်","th":"เวลา"},
  "Side": {"my":"ဝယ်/ရောင်း","th":"ฝั่งซื้อ/ขาย"},
  "Volume (USD)": {"my":"ပမာဏ (USD)","th":"มูลค่า (USD)"},
  "Buy": {"my":"ဝယ်","th":"ซื้อ"},
  "Sell": {"my":"ရောင်း","th":"ขาย"},
  "View transaction": {"my":"Transaction ကြည့်ရန်","th":"ดูธุรกรรม"},
  "Prepare paper copy": {"my":"Copy စမ်းသပ်ရန် ပြင်ဆင်ပါ","th":"เตรียมจำลองการคัดลอก"},
  "Copy virtual cash": {"my":"Copy စမ်းသပ်ငွေ","th":"เงินจำลองสำหรับคัดลอก"},
  "Paper copy uses a separate $1,000 virtual balance, your current quote and assumed costs. Confirm each copy manually. One open position per wallet and pool; a copied sell closes the entire matching position. No real orders, automatic execution or background alerts.": {"my":"Copy စမ်းသပ်ခြင်းတွင် သီးခြား virtual $1,000၊ လက်ရှိဈေးနှုန်းနှင့် ခန့်မှန်းကုန်ကျစရိတ် သုံးပါသည်။ တစ်ကြိမ်စီ ကိုယ်တိုင်အတည်ပြုပါ။ Wallet/pool တစ်ခုအတွက် position တစ်ခုသာ၊ copy sell သည် ကိုက်ညီသော position အားလုံးကို ပိတ်သည်။ ငွေအစစ်၊ အလိုအလျောက်အရောင်းအဝယ်၊ နောက်ကွယ်အသိပေးချက် မရှိပါ။","th":"จำลองการคัดลอกด้วยเงินเสมือนแยก 1,000 ดอลลาร์ ราคาปัจจุบันและต้นทุนสมมติ ยืนยันด้วยตนเองทุกครั้ง หนึ่งสถานะเปิดต่อวอลเล็ตและพูล การคัดลอกขายปิดสถานะที่ตรงกันทั้งหมด ไม่มีคำสั่งเงินจริง การดำเนินการอัตโนมัติ หรือแจ้งเตือนเบื้องหลัง"},
  "Source trade unit price / current quote": {"my":"မူရင်း အရောင်းအဝယ် တစ်ယူနစ်ဈေး / လက်ရှိဈေး","th":"ราคาต่อหน่วยธุรกรรมต้นทาง / ราคาปัจจุบัน"},
  "Confirm virtual copy buy": {"my":"Copy ဝယ်ယူစမ်းသပ်မှု အတည်ပြုရန်","th":"ยืนยันซื้อจำลองตาม"},
  "Confirm virtual copy sell": {"my":"Copy ရောင်းချစမ်းသပ်မှု အတည်ပြုရန်","th":"ยืนยันขายจำลองตาม"},
  "A followed wallet, recent unused trade and fresh same-pool quote are required.": {"my":"စောင့်ကြည့်ထားသော wallet၊ လတ်တလော အသုံးမပြုရသေးသည့် trade နှင့် pool တူ လတ်ဆတ်သောဈေးနှုန်း လိုပါသည်။","th":"ต้องเป็นวอลเล็ตที่ติดตาม ธุรกรรมล่าสุดที่ยังไม่ใช้ และราคาล่าสุดของพูลเดียวกัน"},
  "No matching virtual copy position.": {"my":"ကိုက်ညီသော စမ်းသပ် Copy position မရှိပါ။","th":"ไม่มีสถานะจำลองที่ตรงกัน"},
  "Stored copy journal is invalid. Reset explicitly before continuing.": {"my":"သိမ်းထားသော Copy မှတ်တမ်း မမှန်ကန်ပါ။ ဆက်ရန် ပြန်စပါ။","th":"บันทึกจำลองไม่ถูกต้อง โปรดยืนยันการรีเซ็ตก่อนดำเนินการ"},
  "Clear copy journal and followed wallets?": {"my":"Copy မှတ်တမ်းနှင့် စောင့်ကြည့်စာရင်း ရှင်းမလား။","th":"ล้างบันทึกและวอลเล็ตที่ติดตามหรือไม่"},
  "Reset paper copy account": {"my":"Copy စမ်းသပ်အကောင့် ပြန်စရန်","th":"รีเซ็ตบัญชีจำลองการคัดลอก"},
  "Browser storage is unavailable. Copy action was not saved.": {"my":"Browser မှတ်ဉာဏ် မရပါ။ Copy ကို မသိမ်းနိုင်ပါ။","th":"พื้นที่จัดเก็บไม่พร้อม ไม่ได้บันทึกการคัดลอก"},
  "Invalid Solana wallet address.": {"my":"Solana wallet လိပ်စာ မမှန်ပါ။","th":"ที่อยู่วอลเล็ต Solana ไม่ถูกต้อง"},
  "Follow limit reached.": {"my":"စောင့်ကြည့်စာရင်း ပြည့်ပါပြီ။","th":"รายการติดตามเต็มแล้ว"},
  "Could not load usable trade data.": {"my":"အသုံးပြုနိုင်သော အရောင်းအဝယ်ဒေတာ မရပါ။","th":"ไม่สามารถโหลดข้อมูลธุรกรรมที่ใช้ได้"},
  "One open copy position per wallet and pool.": {"my":"Wallet/pool တစ်ခုအတွက် Copy position တစ်ခုသာ။","th":"หนึ่งสถานะคัดลอกเปิดต่อวอลเล็ตและพูล"},
  "Paper copy recorded.": {"my":"Copy စမ်းသပ်မှု မှတ်တမ်းတင်ပြီးပါပြီ။","th":"บันทึกการคัดลอกจำลองแล้ว"},
  "Simulated performance": {"my":"စမ်းသပ် Trading ရလဒ်","th":"ผลการซื้อขายจำลอง"},
  "Download trade journal CSV": {"my":"Trading မှတ်တမ်း CSV ဒေါင်းရန်","th":"ดาวน์โหลดบันทึกการซื้อขาย CSV"},
  "Metrics use closed virtual trades only, after assumed costs. They do not predict future returns. CSV stays on your device and includes both open and closed virtual positions.": {"my":"တွက်ချက်မှုများသည် ပိတ်ပြီးသော စမ်းသပ်အရောင်းအဝယ်များကို ခန့်မှန်းအခကြေးငွေ နုတ်ပြီးမှ အသုံးပြုသည်။ အနာဂတ်အမြတ်ကို မခန့်မှန်းပါ။ CSV ဖိုင်ကို ကိုယ့်စက်တွင်သာ သိမ်းပြီး ဖွင့်ထားသောနှင့် ပိတ်ပြီးသော အရောင်းအဝယ်များ ပါဝင်သည်။","th":"ตัวชี้วัดใช้เฉพาะรายการจำลองที่ปิดแล้วหลังหักต้นทุนสมมติ ไม่ใช่การคาดการณ์ผลตอบแทนในอนาคต ไฟล์ CSV อยู่บนอุปกรณ์ของคุณและรวมสถานะจำลองทั้งที่เปิดและปิดแล้ว"},
  "Win rate (closed trades)": {"my":"အမြတ်ရနှုန်း (ပိတ်ပြီးသော Trade)","th":"อัตราชนะ (รายการที่ปิดแล้ว)"},
  "{wins} wins · {losses} losses · {flat} flat": {"my":"အမြတ် {wins} · အရှုံး {losses} · အရင်း {flat}","th":"ชนะ {wins} · ขาดทุน {losses} · เท่าทุน {flat}"},
  "Average realized P&L": {"my":"ပျမ်းမျှ အမြတ်/အရှုံး","th":"กำไร/ขาดทุนเฉลี่ยที่เกิดขึ้น"},
  "Profit factor": {"my":"အမြတ်နှင့်အရှုံး အချိုး","th":"อัตราส่วนกำไรต่อขาดทุน"},
  "Gross gains / gross losses (undefined without losses)": {"my":"စုစုပေါင်းအမြတ် / စုစုပေါင်းအရှုံး (အရှုံးမရှိလျှင် မတွက်နိုင်ပါ)","th":"กำไรรวม / ขาดทุนรวม (ไม่กำหนดเมื่อไม่มีขาดทุน)"},
  "CSV export failed.": {"my":"CSV ဖိုင် ထုတ်ယူ၍မရပါ။","th":"ส่งออก CSV ไม่สำเร็จ"},
  "Watchlist": {"my":"စောင့်ကြည့်မည့် Coin များ","th":"รายการเฝ้าดู"},
  "Save a pool for later research. Saved values are historical snapshots; revisit a pool to see fresh data. No background alerts or extra polling.": {"my":"နောက်မှ သုံးသပ်ရန် pool သိမ်းပါ။ သိမ်းထားသည့်တန်ဖိုးများမှာ ထိုအချိန်က ဒေတာဖြစ်သည်။ လတ်ဆတ်သောဒေတာအတွက် pool ကို ပြန်စစ်ပါ။ နောက်ကွယ်မှ အသိပေးချက် သို့မဟုတ် ထပ်တိုး API ခေါ်ဆိုမှု မရှိပါ။","th":"บันทึกพูลไว้ศึกษาภายหลัง ค่าที่บันทึกเป็นข้อมูล ณ เวลานั้น เปิดพูลอีกครั้งเพื่อดูข้อมูลล่าสุด ไม่มีการแจ้งเตือนหรือดึงข้อมูลเพิ่มเติมเบื้องหลัง"},
  "Already saved": {"my":"သိမ်းပြီးပြီ","th":"บันทึกแล้ว"},
  "Save selected pool": {"my":"ရွေးထားသော pool သိမ်းပါ","th":"บันทึกพูลที่เลือก"},
  "Browser storage is unavailable. Watchlist may be lost on reload.": {"my":"Browser တွင် သိမ်းမရပါ။ ပြန်ဖွင့်လျှင် စာရင်းပျောက်နိုင်သည်။","th":"พื้นที่จัดเก็บเบราว์เซอร์ไม่พร้อม รายการอาจหายเมื่อโหลดใหม่"},
  "Stored watchlist is invalid. Clear it explicitly to continue.": {"my":"သိမ်းထားသောစာရင်း မမှန်ကန်ပါ။ ဆက်သုံးရန် ရှင်းပစ်ပါ။","th":"รายการที่บันทึกไม่ถูกต้อง โปรดยืนยันการล้างก่อนดำเนินการ"},
  "Reset watchlist": {"my":"စာရင်း ပြန်စပါ","th":"รีเซ็ตรายการเฝ้าดู"},
  "Invalid watchlist entry.": {"my":"စာရင်းအချက်အလက် မမှန်ကန်ပါ။","th":"รายการเฝ้าดูไม่ถูกต้อง"},
  "Watchlist limit reached. Remove a saved pool first.": {"my":"စာရင်းပြည့်နေပါပြီ။ သိမ်းထားသော pool တစ်ခုကို အရင်ဖယ်ပါ။","th":"รายการเต็มแล้ว โปรดลบพูลที่บันทึกไว้ก่อน"},
  "No saved pools yet.": {"my":"သိမ်းထားသော pool မရှိသေးပါ။","th":"ยังไม่มีพูลที่บันทึก"},
  "Saved at": {"my":"သိမ်းသည့်အချိန်","th":"เวลาที่บันทึก"},
  "Saved price": {"my":"သိမ်းချိန်ဈေးနှုန်း","th":"ราคาที่บันทึก"},
  "Saved liquidity": {"my":"သိမ်းချိန် Liquidity","th":"สภาพคล่องที่บันทึก"},
  "Price change since save": {"my":"သိမ်းချိန်မှ ဈေးနှုန်းပြောင်းလဲမှု","th":"การเปลี่ยนแปลงราคาตั้งแต่บันทึก"},
  "Liquidity change since save": {"my":"သိမ်းချိန်မှ Liquidity ပြောင်းလဲမှု","th":"การเปลี่ยนแปลงสภาพคล่องตั้งแต่บันทึก"},
  "No fresh snapshot": {"my":"လတ်ဆတ်သောဒေတာ မရှိပါ","th":"ไม่มีข้อมูลล่าสุด ณ เวลาบันทึก"},
  "Remove": {"my":"ဖယ်ရှားရန်","th":"ลบ"},
  "Watchlist stored only in this browser. Changes are shown only for the selected pool with fresh data.": {"my":"စာရင်းကို ဤ browser တွင်သာ သိမ်းထားသည်။ လတ်ဆတ်သော ဒေတာရှိသော ရွေးထားသည့် pool အတွက်သာ ပြောင်းလဲမှု ပြသည်။","th":"รายการเก็บไว้ในเบราว์เซอร์นี้เท่านั้น แสดงการเปลี่ยนแปลงเฉพาะพูลที่เลือกและมีข้อมูลล่าสุด"},
  "Language": {
    "my": "ဘာသာစကား",
    "th": "ภาษา"
  },
  "SOLANA RESEARCH TERMINAL": {
    "my": "SOLANA သုတေသန Dashboard",
    "th": "เครื่องมือวิจัย SOLANA"
  },
  "Market intelligence · Token safety · Holder analysis": {
    "my": "ဈေးကွက်အချက်အလက် · Token လုံခြုံမှု · Holder သုံးသပ်ချက်",
    "th": "ข้อมูลตลาด · ความปลอดภัยของโทเคน · วิเคราะห์ผู้ถือครอง"
  },
  "Dashboard sections": {
    "my": "Dashboard အပိုင်းများ",
    "th": "ส่วนต่าง ๆ ของแดชบอร์ด"
  },
  "Overview": {
    "my": "ခြုံငုံသုံးသပ်ချက်",
    "th": "ภาพรวม"
  },
  "New pools": {
    "my": "Pool အသစ်များ",
    "th": "พูลใหม่"
  },
  "Chart": {
    "my": "ဈေးနှုန်း Chart",
    "th": "กราฟราคา"
  },
  "DEX pairs": {
    "my": "DEX အရောင်းအဝယ်အတွဲများ",
    "th": "คู่ซื้อขาย DEX"
  },
  "Risk engine": {
    "my": "စွန့်စားရမှု သုံးသပ်ချက်",
    "th": "วิเคราะห์ความเสี่ยง"
  },
  "Safety": {
    "my": "လုံခြုံမှု",
    "th": "ความปลอดภัย"
  },
  "Holders": {
    "my": "ကိုင်ဆောင်သူများ",
    "th": "ผู้ถือครอง"
  },
  "Token scanner": {
    "my": "Token စစ်ဆေးစနစ်",
    "th": "เครื่องสแกนโทเคน"
  },
  "TOKEN SCANNER": {
    "my": "TOKEN စစ်ဆေးစနစ်",
    "th": "สแกนโทเคน"
  },
  "Analyze a Solana token": {
    "my": "Solana Token တစ်ခု သုံးသပ်ရန်",
    "th": "วิเคราะห์โทเคน Solana"
  },
  "Market refreshes every 30s · not tick-by-tick": {
    "my": "ဈေးကွက်ဒေတာ စက္ကန့် ၃၀ တစ်ကြိမ် ပြန်ယူသည် · တစ်ချက်ချင်း အချိန်နှင့်တစ်ပြေးညီ မဟုတ်ပါ",
    "th": "อัปเดตข้อมูลตลาดทุก 30 วินาที · ไม่ใช่ข้อมูลทุกการเปลี่ยนแปลงราคา"
  },
  "Solana token contract address": {
    "my": "Solana Token contract address",
    "th": "ที่อยู่สัญญาโทเคน Solana"
  },
  "Paste a Solana token mint address": {
    "my": "Solana Token mint address ထည့်ပါ",
    "th": "วางที่อยู่ mint ของโทเคน Solana"
  },
  "Scan token": {
    "my": "Token စစ်ရန်",
    "th": "สแกนโทเคน"
  },
  "Refresh": {
    "my": "ပြန်ယူရန်",
    "th": "รีเฟรช"
  },
  "Connection diagnostics": {
    "my": "ချိတ်ဆက်မှု အခြေအနေ",
    "th": "การวินิจฉัยการเชื่อมต่อ"
  },
  "Market overview": {
    "my": "ဈေးကွက် ခြုံငုံသုံးသပ်ချက်",
    "th": "ภาพรวมตลาด"
  },
  "Loading market data": {
    "my": "ဈေးကွက်ဒေတာ ယူနေသည်",
    "th": "กำลังโหลดข้อมูลตลาด"
  },
  "Loading DexScreener data through your Worker…": {
    "my": "DexScreener ဒေတာ ယူနေသည်…",
    "th": "กำลังโหลดข้อมูล DexScreener…"
  },
  "Last successful update": {
    "my": "နောက်ဆုံး ဒေတာရရှိချိန်",
    "th": "อัปเดตสำเร็จล่าสุด"
  },
  "stale": {
    "my": "ဒေတာဟောင်း",
    "th": "ข้อมูลเก่า"
  },
  "No data loaded.": {
    "my": "ဒေတာ မရရှိသေးပါ။",
    "th": "ยังไม่มีข้อมูล"
  },
  "No selected market pair": {
    "my": "ဈေးကွက်အတွဲ ရွေးမထားပါ",
    "th": "ยังไม่ได้เลือกคู่ซื้อขาย"
  },
  "Fetching available Solana markets…": {
    "my": "Solana ဈေးကွက်များ ရှာနေသည်…",
    "th": "กำลังค้นหาตลาด Solana…"
  },
  "Scan a mint address or select an available DEX pair below.": {
    "my": "Mint address စစ်ပါ သို့မဟုတ် အောက်တွင် DEX အတွဲတစ်ခု ရွေးပါ။",
    "th": "สแกนที่อยู่ mint หรือเลือกคู่ DEX ด้านล่าง"
  },
  "DEX pair selection": {
    "my": "DEX အတွဲ ရွေးရန်",
    "th": "เลือกคู่ DEX"
  },
  "ACTIVE MARKET": {
    "my": "ရွေးထားသော ဈေးကွက်",
    "th": "ตลาดที่เลือก"
  },
  "DEX trading pair": {
    "my": "DEX အရောင်းအဝယ်အတွဲ",
    "th": "คู่ซื้อขาย DEX"
  },
  "Choose a pair": {
    "my": "အတွဲရွေးပါ",
    "th": "เลือกคู่ซื้อขาย"
  },
  "Compare all": {
    "my": "အားလုံး နှိုင်းယှဉ်ရန်",
    "th": "เปรียบเทียบทั้งหมด"
  },
  "Liquidity and volume": {
    "my": "Liquidity နှင့် အရောင်းအဝယ်ပမာဏ",
    "th": "สภาพคล่องและปริมาณซื้อขาย"
  },
  "Market activity": {
    "my": "ဈေးကွက် လှုပ်ရှားမှု",
    "th": "กิจกรรมตลาด"
  },
  "Risk and holders": {
    "my": "စွန့်စားရမှုနှင့် Holder များ",
    "th": "ความเสี่ยงและผู้ถือครอง"
  },
  "Risk & holder intelligence": {
    "my": "စွန့်စားရမှုနှင့် ကိုင်ဆောင်သူများ သုံးသပ်ချက်",
    "th": "วิเคราะห์ความเสี่ยงและผู้ถือครอง"
  },
  "MemeScope AI V3 · Solana research": {
    "my": "MemeScope AI V3 · Solana သုတေသန",
    "th": "MemeScope AI V3 · วิจัย Solana"
  },
  "Source-backed data, not guaranteed outcomes or financial advice.": {
    "my": "ဒေတာအရင်းအမြစ်ကို အခြေခံပါသည်။ ရလဒ်အာမခံချက် သို့မဟုတ် ရင်းနှီးမြှုပ်နှံမှု အကြံပေးချက် မဟုတ်ပါ။",
    "th": "อ้างอิงแหล่งข้อมูล ไม่รับประกันผลลัพธ์และไม่ใช่คำแนะนำการลงทุน"
  },
  "Open on DexScreener ↗": {
    "my": "DexScreener တွင် ဖွင့်ရန် ↗",
    "th": "เปิดใน DexScreener ↗"
  },
  "Pair": {
    "my": "အတွဲ",
    "th": "คู่ซื้อขาย"
  },
  "Token": {
    "my": "Token",
    "th": "โทเคน"
  },
  "DEX / pair": {
    "my": "DEX / အတွဲ",
    "th": "DEX / คู่ซื้อขาย"
  },
  "Address": {
    "my": "လိပ်စာ",
    "th": "ที่อยู่"
  },
  "Price": {
    "my": "ဈေးနှုန်း",
    "th": "ราคา"
  },
  "Liquidity": {
    "my": "ငွေဖြစ်လွယ်မှု (Liquidity)",
    "th": "สภาพคล่อง"
  },
  "24h volume": {
    "my": "၂၄ နာရီ အရောင်းအဝယ်ပမာဏ",
    "th": "ปริมาณซื้อขาย 24 ชม."
  },
  "★ primary": {
    "my": "★ အဓိက",
    "th": "★ หลัก"
  },
  "Market cap": {
    "my": "ဈေးကွက်တန်ဖိုး (Market cap)",
    "th": "มูลค่าตลาด"
  },
  "FDV": {
    "my": "FDV (အပြည့်အဝ ထုတ်ဝေပါက တန်ဖိုး)",
    "th": "FDV (มูลค่าแบบเจือจางเต็มที่)"
  },
  "Liquidity (USD)": {
    "my": "ငွေဖြစ်လွယ်မှု (USD)",
    "th": "สภาพคล่อง (USD)"
  },
  "price change": {
    "my": "ဈေးနှုန်း အပြောင်းအလဲ",
    "th": "การเปลี่ยนแปลงราคา"
  },
  "Price chart · embedded from DexScreener for the selected pair": {
    "my": "ရွေးထားသောအတွဲ၏ DexScreener ဈေးနှုန်း Chart",
    "th": "กราฟราคาคู่ที่เลือกจาก DexScreener"
  },
  "Loading chart from DexScreener…": {
    "my": "DexScreener Chart ယူနေသည်…",
    "th": "กำลังโหลดกราฟจาก DexScreener…"
  },
  "DexScreener price chart": {
    "my": "DexScreener ဈေးနှုန်း Chart",
    "th": "กราฟราคา DexScreener"
  },
  "Volume and buy/sell transactions": {
    "my": "အရောင်းအဝယ်ပမာဏနှင့် အဝယ်/အရောင်း အကြိမ်ရေ",
    "th": "ปริมาณและธุรกรรมซื้อ/ขาย"
  },
  "Window": {
    "my": "ကာလ",
    "th": "ช่วงเวลา"
  },
  "Volume": {
    "my": "အရောင်းအဝယ်ပမာဏ",
    "th": "ปริมาณซื้อขาย"
  },
  "Buys": {
    "my": "အဝယ်",
    "th": "ซื้อ"
  },
  "Sells": {
    "my": "အရောင်း",
    "th": "ขาย"
  },
  "Buy share": {
    "my": "အဝယ် အချိုး",
    "th": "สัดส่วนการซื้อ"
  },
  "New Solana pool scanner": {
    "my": "Solana Pool အသစ် ရှာဖွေစနစ်",
    "th": "สแกนพูล Solana ใหม่"
  },
  "New Solana pools": {
    "my": "Solana Pool အသစ်များ",
    "th": "พูล Solana ใหม่"
  },
  "Discover newly created trading pools · GeckoTerminal": {
    "my": "အသစ်ဖန်တီးထားသော Trading Pool များ ရှာရန် · GeckoTerminal",
    "th": "ค้นหาพูลซื้อขายที่เพิ่งสร้าง · GeckoTerminal"
  },
  "Pause scanner": {
    "my": "ခဏရပ်ရန်",
    "th": "หยุดสแกนชั่วคราว"
  },
  "Start scanner": {
    "my": "စတင်ရှာရန်",
    "th": "เริ่มสแกน"
  },
  "New pool age is not token launch age. A pool may contain an older token, and the feed does not establish whether a token is a meme coin or safe. No buy signal is implied.": {
    "my": "Pool အသစ်ဖြစ်သည့်အချိန်သည် Token ထွက်သည့်အချိန် မဟုတ်ပါ။ Token အဟောင်းလည်း ပါနိုင်သည်။ Meme coin ဟုတ်မဟုတ်၊ လုံခြုံမှုရှိမရှိ ဒေတာက အတည်မပြုပါ။ ဝယ်ယူရန် အချက်ပြမှု မဟုတ်ပါ။",
    "th": "อายุพูลไม่ใช่อายุโทเคน พูลอาจมีโทเคนเก่า และข้อมูลนี้ไม่ได้ยืนยันว่าเป็นมีมคอยน์หรือปลอดภัย ไม่ใช่สัญญาณซื้อ"
  },
  "Pool age": {
    "my": "Pool သက်တမ်း",
    "th": "อายุพูล"
  },
  "All reported": {
    "my": "ရရှိသမျှ အားလုံး",
    "th": "ทั้งหมดที่รายงาน"
  },
  "5 min": {
    "my": "၅ မိနစ်",
    "th": "5 นาที"
  },
  "10 min": {
    "my": "၁၀ မိနစ်",
    "th": "10 นาที"
  },
  "15 min": {
    "my": "၁၅ မိနစ်",
    "th": "15 นาที"
  },
  "1 hour": {
    "my": "၁ နာရီ",
    "th": "1 ชั่วโมง"
  },
  "6 hours": {
    "my": "၆ နာရီ",
    "th": "6 ชั่วโมง"
  },
  "Minimum liquidity": {
    "my": "အနည်းဆုံး Liquidity",
    "th": "สภาพคล่องขั้นต่ำ"
  },
  "Any / unknown": {
    "my": "အားလုံး / မသိ",
    "th": "ทั้งหมด / ไม่ทราบ"
  },
  "Refresh pools": {
    "my": "Pool ဒေတာ ပြန်ယူရန်",
    "th": "รีเฟรชพูล"
  },
  "Loading pools…": {
    "my": "Pool ဒေတာ ယူနေသည်…",
    "th": "กำลังโหลดพูล…"
  },
  "Provider fetched": {
    "my": "ဒေတာရရှိချိန်",
    "th": "ดึงข้อมูลเมื่อ"
  },
  "shown": {
    "my": "ပြသထားသည်",
    "th": "แสดง"
  },
  "Refresh every 60s": {
    "my": "စက္ကန့် ၆၀ တစ်ကြိမ် ပြန်ယူသည်",
    "th": "รีเฟรชทุก 60 วินาที"
  },
  "Paused": {
    "my": "ခဏရပ်ထားသည်",
    "th": "หยุดชั่วคราว"
  },
  "Showing last successful results; figures may be stale.": {
    "my": "နောက်ဆုံး ရရှိခဲ့သည့်ဒေတာကို ပြနေသည်။ ဟောင်းနေနိုင်သည်။",
    "th": "แสดงผลล่าสุดที่ดึงสำเร็จ ข้อมูลอาจเก่า"
  },
  "No pools match the filters.": {
    "my": "စစ်ထုတ်မှုနှင့် ကိုက်ညီသော Pool မရှိပါ။",
    "th": "ไม่มีพูลที่ตรงกับตัวกรอง"
  },
  "Pool / DEX": {
    "my": "Pool / DEX",
    "th": "พูล / DEX"
  },
  "5m change": {
    "my": "၅ မိနစ် အပြောင်းအလဲ",
    "th": "เปลี่ยนแปลง 5 นาที"
  },
  "5m volume": {
    "my": "၅ မိနစ် အရောင်းအဝယ်ပမာဏ",
    "th": "ปริมาณ 5 นาที"
  },
  "5m buys / sells": {
    "my": "၅ မိနစ် အဝယ် / အရောင်း",
    "th": "ซื้อ / ขาย 5 นาที"
  },
  "Research": {
    "my": "သုံးသပ်ရန်",
    "th": "วิเคราะห์"
  },
  "Analyze token": {
    "my": "Token သုံးသပ်ရန်",
    "th": "วิเคราะห์โทเคน"
  },
  "Evidence-based risk engine": {
    "my": "ဒေတာအခြေခံ စွန့်စားရမှု သုံးသပ်စနစ်",
    "th": "วิเคราะห์ความเสี่ยงจากหลักฐาน"
  },
  "Refresh risk inputs": {
    "my": "Risk ဒေတာ ပြန်ယူရန်",
    "th": "รีเฟรชข้อมูลความเสี่ยง"
  },
  "RESEARCH SUMMARY · NOT A PROBABILITY": {
    "my": "သုံးသပ်ချက် အကျဉ်း · ဖြစ်နိုင်ခြေရာခိုင်နှုန်း မဟုတ်ပါ",
    "th": "สรุปการวิเคราะห์ · ไม่ใช่ค่าความน่าจะเป็น"
  },
  "High-risk flags": {
    "my": "အန္တရာယ်မြင့် သတိပေးချက်များ",
    "th": "พบสัญญาณความเสี่ยงสูง"
  },
  "Caution flags": {
    "my": "သတိထားရန် အချက်များ",
    "th": "พบสัญญาณที่ควรระวัง"
  },
  "Insufficient data": {
    "my": "ဒေတာ မလုံလောက်ပါ",
    "th": "ข้อมูลไม่เพียงพอ"
  },
  "No modeled flags": {
    "my": "သတ်မှတ်ထားသော Risk မတွေ့ပါ",
    "th": "ไม่พบสัญญาณตามเกณฑ์"
  },
  "Rule-based analysis. No modeled flag does not mean safe, and no buy or sell recommendation is implied.": {
    "my": "သတ်မှတ်ချက်များကို အခြေခံသုံးသပ်သည်။ Risk မတွေ့ခြင်းသည် လုံခြုံသည်ဟု မဆိုလိုပါ။ ဝယ်ရန်/ရောင်းရန် အကြံပြုချက် မဟုတ်ပါ။",
    "th": "วิเคราะห์ตามกฎ ไม่พบสัญญาณไม่ได้แปลว่าปลอดภัย และไม่ใช่คำแนะนำซื้อหรือขาย"
  },
  "EVIDENCE COVERAGE": {
    "my": "စစ်ဆေးနိုင်သော ဒေတာ အတိုင်းအတာ",
    "th": "ความครอบคลุมของหลักฐาน"
  },
  "categories assessable": {
    "my": "အမျိုးအစား စစ်ဆေးနိုင်သည်",
    "th": "หมวดที่ประเมินได้"
  },
  "Market fetched": {
    "my": "Market ဒေတာရရှိချိန်",
    "th": "ดึงข้อมูลตลาด"
  },
  "Safety fetched": {
    "my": "Safety ဒေတာရရှိချိန်",
    "th": "ดึงข้อมูลความปลอดภัย"
  },
  "Not fetched": {
    "my": "မရယူရသေးပါ",
    "th": "ยังไม่ได้ดึงข้อมูล"
  },
  "ago": {
    "my": "လွန်ခဲ့သော",
    "th": "ที่ผ่านมา"
  },
  "Data gaps – review before decisions": {
    "my": "မပြည့်စုံသောဒေတာ – မဆုံးဖြတ်မီ ပြန်စစ်ပါ",
    "th": "ข้อมูลที่ขาด – ตรวจสอบก่อนตัดสินใจ"
  },
  "High flag": {
    "my": "အန္တရာယ်မြင့်",
    "th": "ความเสี่ยงสูง"
  },
  "Caution": {
    "my": "သတိထားရန်",
    "th": "ควรระวัง"
  },
  "No modeled flag": {
    "my": "သတ်မှတ်ထားသော Risk မတွေ့",
    "th": "ไม่พบสัญญาณตามเกณฑ์"
  },
  "Unknown": {
    "my": "မသိရသေး",
    "th": "ไม่ทราบ"
  },
  "Token authorities": {
    "my": "Token ထိန်းချုပ်ခွင့်များ",
    "th": "สิทธิ์ควบคุมโทเคน"
  },
  "Holder concentration": {
    "my": "Holder စုစည်းမှု",
    "th": "ความกระจุกตัวของผู้ถือ"
  },
  "Creator holdings": {
    "my": "ဖန်တီးသူ ကိုင်ထားသည့်ပမာဏ",
    "th": "สัดส่วนที่ผู้สร้างถือครอง"
  },
  "Liquidity and pool lock": {
    "my": "Liquidity နှင့် Pool lock",
    "th": "สภาพคล่องและการล็อกพูล"
  },
  "RugCheck flags": {
    "my": "RugCheck သတိပေးချက်များ",
    "th": "สัญญาณจาก RugCheck"
  },
  "Trading activity / volatility": {
    "my": "အရောင်းအဝယ်လှုပ်ရှားမှု / ဈေးအတက်အကျ",
    "th": "กิจกรรมซื้อขาย / ความผันผวน"
  },
  "Market feed missing or stale; refresh before using market evidence.": {
    "my": "Market ဒေတာ မရသေး သို့မဟုတ် ဟောင်းနေသည်။ အသုံးမပြုမီ ပြန်ယူပါ။",
    "th": "ข้อมูลตลาดขาดหายหรือเก่า โปรดรีเฟรชก่อนใช้"
  },
  "Safety report missing, refreshing or older than 5 minutes.": {
    "my": "Safety report မရသေး၊ ပြန်ယူနေသည် သို့မဟုတ် ၅ မိနစ်ကျော် ဟောင်းနေသည်။",
    "th": "รายงานความปลอดภัยขาดหาย กำลังอัปเดต หรือเก่ากว่า 5 นาที"
  },
  "Safety provider reported missing or invalid fields.": {
    "my": "Safety ဒေတာအချို့ ပျောက်ဆုံးနေသည် သို့မဟုတ် မမှန်ကန်ပါ။",
    "th": "ผู้ให้ข้อมูลความปลอดภัยรายงานว่าบางฟิลด์ขาดหายหรือไม่ถูกต้อง"
  },
  "Holder report has data-quality notices.": {
    "my": "Holder ဒေတာအရည်အသွေး သတိပေးချက်များ ရှိသည်။",
    "th": "รายงานผู้ถือมีข้อสังเกตด้านคุณภาพข้อมูล"
  },
  "One or more categories have insufficient evidence.": {
    "my": "အမျိုးအစား တစ်ခု သို့မဟုတ် ထို့ထက်ပို၍ ဒေတာ မလုံလောက်ပါ။",
    "th": "หนึ่งหมวดหรือมากกว่ามีหลักฐานไม่เพียงพอ"
  },
  "Revoked authorities alone do not establish token safety.": {
    "my": "ထိန်းချုပ်ခွင့်များ ပိတ်ထားခြင်းတစ်ခုတည်းဖြင့် Token လုံခြုံသည်ဟု မဆိုနိုင်ပါ။",
    "th": "การยกเลิกสิทธิ์เพียงอย่างเดียวไม่ยืนยันความปลอดภัยของโทเคน"
  },
  "Uses reported largest token accounts, not a complete wallet census; known pool/curve/burn exclusions may be incomplete.": {
    "my": "အစီရင်ခံထားသော အကြီးဆုံး Token account များကိုသာ သုံးသည်၊ Wallet အားလုံး မဟုတ်ပါ။ Pool/curve/burn ခွဲထုတ်မှုလည်း မပြည့်စုံနိုင်ပါ။",
    "th": "ใช้บัญชีโทเคนรายใหญ่ที่รายงาน ไม่ใช่สำมะโนกระเป๋าทั้งหมด การแยกพูล/curve/burn อาจไม่ครบ"
  },
  "Provider attribution is not independently verified; linked or undisclosed wallets are not included.": {
    "my": "ဖန်တီးသူအဖြစ် သတ်မှတ်မှုကို သီးခြားအတည်မပြုထားပါ။ ဆက်နွဲသော သို့မဟုတ် မဖော်ပြထားသော Wallet မပါဝင်ပါ။",
    "th": "ยังไม่ได้ยืนยันการระบุเจ้าของโดยอิสระ ไม่รวมกระเป๋าที่เชื่อมโยงหรือไม่เปิดเผย"
  },
  "Liquidity and LP lock do not guarantee exit price, liquidity retention, or absence of manipulation. LP burn is not separately reported.": {
    "my": "Liquidity နှင့် LP lock က ရောင်းထွက်နိုင်မည့်ဈေး၊ Liquidity မလျော့ခြင်း သို့မဟုတ် ဈေးကွက်မလှည့်စားခြင်းကို အာမမခံပါ။ LP burn ကို သီးခြားမဖော်ပြပါ။",
    "th": "สภาพคล่องและการล็อก LP ไม่รับประกันราคาออก การคงสภาพคล่อง หรือการไม่มีการปั่นราคา ไม่รายงานการ burn LP แยกต่างหาก"
  },
  "An absent flag is not a guarantee against a rug pull.": {
    "my": "သတိပေးချက် မရှိခြင်းက Rug pull မဖြစ်နိုင်ကြောင်း အာမခံချက် မဟုတ်ပါ။",
    "th": "การไม่มีสัญญาณเตือนไม่รับประกันว่าจะไม่เกิด rug pull"
  },
  "Unusual price/transaction activity is a screening flag, not proof of wash trading or manipulation. Fewer than 20 trades is insufficient for imbalance.": {
    "my": "ပုံမှန်မဟုတ်သော ဈေးနှုန်း/အရောင်းအဝယ်က စစ်ဆေးရန်အချက် ဖြစ်သည်။ Wash trading သို့မဟုတ် လှည့်စားမှု သက်သေ မဟုတ်ပါ။ အရောင်းအဝယ် ၂၀ အောက်ဆို အချိုးမညီမှု စစ်ရန် ဒေတာမလုံလောက်ပါ။",
    "th": "ราคา/ธุรกรรมผิดปกติเป็นสัญญาณคัดกรอง ไม่ใช่หลักฐานการซื้อขายลวงหรือปั่นราคา หากน้อยกว่า 20 ธุรกรรม จะประเมินความไม่สมดุลไม่ได้"
  },
  "RugCheck · latest fetched report": {
    "my": "RugCheck · နောက်ဆုံး ရရှိထားသည့် report",
    "th": "RugCheck · รายงานล่าสุดที่ดึงมา"
  },
  "DexScreener · selected pair": {
    "my": "DexScreener · ရွေးထားသည့်အတွဲ",
    "th": "DexScreener · คู่ที่เลือก"
  },
  "DexScreener + RugCheck matched pool": {
    "my": "DexScreener + RugCheck ကိုက်ညီသော Pool",
    "th": "พูลที่ตรงกันจาก DexScreener + RugCheck"
  },
  "Mint:": {
    "my": "Mint ခွင့်:",
    "th": "สิทธิ์ mint:"
  },
  "freeze:": {
    "my": "freeze ခွင့်:",
    "th": "สิทธิ์ freeze:"
  },
  "revoked": {
    "my": "ပိတ်ထား",
    "th": "ยกเลิกแล้ว"
  },
  "enabled": {
    "my": "ဖွင့်ထား",
    "th": "เปิดใช้งาน"
  },
  "unknown": {
    "my": "မသိရသေး",
    "th": "ไม่ทราบ"
  },
  "Top 10 excluding known pools/burn:": {
    "my": "သိထားသော pool/burn မပါ ထိပ်ဆုံး ၁၀:",
    "th": "10 อันดับแรก ไม่รวมพูล/burn ที่ทราบ:"
  },
  "largest reported non-pool wallet:": {
    "my": "အစီရင်ခံထားသည့် အကြီးဆုံး non-pool Wallet:",
    "th": "กระเป๋ารายใหญ่สุดที่ไม่ใช่พูล:"
  },
  "RugCheck creator share:": {
    "my": "RugCheck ဖန်တီးသူ ကိုင်ထားသည့်အချိုး:",
    "th": "สัดส่วนผู้สร้างตาม RugCheck:"
  },
  "Creator evidence not available.": {
    "my": "ဖန်တီးသူ ဒေတာမရရှိပါ။",
    "th": "ไม่มีหลักฐานผู้สร้าง"
  },
  "As reported by RugCheck; wallet ownership not independently verified": {
    "my": "RugCheck အစီရင်ခံချက်အရသာ ဖြစ်ပြီး Wallet ပိုင်ဆိုင်မှု သီးခြားအတည်မပြုပါ",
    "th": "ตามที่ RugCheck รายงาน ยังไม่ได้ยืนยันเจ้าของกระเป๋าโดยอิสระ"
  },
  "Pair liquidity:": {
    "my": "အတွဲ Liquidity:",
    "th": "สภาพคล่องคู่:"
  },
  "selected-pool LP locked:": {
    "my": "ရွေးထားသော Pool LP lock:",
    "th": "LP ที่ล็อกในพูลที่เลือก:"
  },
  "Rugged flag:": {
    "my": "Rugged အချက်ပြမှု:",
    "th": "สัญญาณ rug:"
  },
  "Not flagged": {
    "my": "မဖော်ပြထား",
    "th": "ไม่พบสัญญาณ"
  },
  "Yes": {
    "my": "ရှိသည်",
    "th": "ใช่"
  },
  "reported risk items.": {
    "my": "အစီရင်ခံထားသည့် Risk အချက်များ။",
    "th": "รายการความเสี่ยงที่รายงาน"
  },
  "1h price change:": {
    "my": "၁ နာရီ ဈေးနှုန်းအပြောင်းအလဲ:",
    "th": "เปลี่ยนแปลงราคา 1 ชม.:"
  },
  "5m transactions:": {
    "my": "၅ မိနစ် အရောင်းအဝယ်အကြိမ်:",
    "th": "ธุรกรรม 5 นาที:"
  },
  "dominant side:": {
    "my": "ပိုများသောဘက် အချိုး:",
    "th": "สัดส่วนฝั่งที่มากกว่า:"
  },
  "Screening methodology and limits": {
    "my": "စစ်ဆေးသည့်နည်းလမ်းနှင့် အကန့်အသတ်",
    "th": "วิธีคัดกรองและข้อจำกัด"
  },
  "Overall flag = highest observed category flag, not a weighted score. Missing and stale inputs are reported separately. Holder concentration uses the existing RugCheck-based documented thresholds.": {
    "my": "စုစုပေါင်း Risk = တွေ့ရှိသည့် အမြင့်ဆုံးအမျိုးအစား။ Weighted score မဟုတ်ပါ။ မရရှိသေး/ဟောင်းနေသောဒေတာကို သီးခြားပြသည်။ Holder စုစည်းမှုကို RugCheck အခြေခံ မှတ်တမ်းတင်ထားသည့် သတ်မှတ်ချက်များဖြင့် စစ်သည်။",
    "th": "ผลรวม = สัญญาณระดับสูงสุดที่พบ ไม่ใช่คะแนนถ่วงน้ำหนัก แยกแสดงข้อมูลขาดหายและข้อมูลเก่า ความกระจุกตัวของผู้ถือใช้เกณฑ์ที่บันทึกไว้จาก RugCheck"
  },
  "Holder analysis · RugCheck": {
    "my": "ကိုင်ဆောင်သူများ သုံးသပ်ချက် · RugCheck",
    "th": "วิเคราะห์ผู้ถือครอง · RugCheck"
  },
  "Reload holders": {
    "my": "Holder ဒေတာ ပြန်ယူရန်",
    "th": "โหลดผู้ถือครองใหม่"
  },
  "Loading holder data…": {
    "my": "Holder ဒေတာ ယူနေသည်…",
    "th": "กำลังโหลดข้อมูลผู้ถือครอง…"
  },
  "Holder data unavailable.": {
    "my": "Holder ဒေတာ မရရှိပါ။",
    "th": "ไม่มีข้อมูลผู้ถือครอง"
  },
  "The full RugCheck report did not load.": {
    "my": "RugCheck report အပြည့်အစုံ မရရှိပါ။",
    "th": "โหลดรายงาน RugCheck ฉบับเต็มไม่ได้"
  },
  "Total holders": {
    "my": "Holder စုစုပေါင်း",
    "th": "จำนวนผู้ถือทั้งหมด"
  },
  "Top 10, including pools": {
    "my": "Pool ပါ ထိပ်ဆုံး ၁၀",
    "th": "10 อันดับแรก รวมพูล"
  },
  "Top 10, excluding known pools/burn": {
    "my": "Pool/burn မပါ ထိပ်ဆုံး ၁၀",
    "th": "10 อันดับแรก ไม่รวมพูล/burn ที่ทราบ"
  },
  "Top 20, including pools": {
    "my": "Pool ပါ ထိပ်ဆုံး ၂၀",
    "th": "20 อันดับแรก รวมพูล"
  },
  "Top 20, excluding known pools/burn": {
    "my": "Pool/burn မပါ ထိပ်ဆုံး ၂၀",
    "th": "20 อันดับแรก ไม่รวมพูล/burn ที่ทราบ"
  },
  "Largest reported non-pool wallet": {
    "my": "အကြီးဆုံး non-pool Wallet",
    "th": "กระเป๋ารายใหญ่สุดที่ไม่ใช่พูล"
  },
  "Whale dominance": {
    "my": "Whale ကိုင်ဆောင်မှု အားသာချက်",
    "th": "การครองสัดส่วนของรายใหญ่"
  },
  "High": {
    "my": "မြင့်",
    "th": "สูง"
  },
  "Moderate": {
    "my": "အလယ်အလတ်",
    "th": "ปานกลาง"
  },
  "Lower": {
    "my": "နိမ့်",
    "th": "ต่ำกว่า"
  },
  "Bonding curve holdings": {
    "my": "Bonding curve တွင်ရှိသောပမာဏ",
    "th": "สัดส่วนใน bonding curve"
  },
  "Linked insiders (estimate)": {
    "my": "ဆက်နွဲသူများ (ခန့်မှန်း)",
    "th": "ผู้เกี่ยวข้องภายใน (ประมาณการ)"
  },
  "RugCheck's estimated linked insider count. It is not confirmed wrongdoing.": {
    "my": "RugCheck ၏ ဆက်နွဲသူ ခန့်မှန်းအရေအတွက်။ အမှားလုပ်ထားကြောင်း သက်သေ မဟုတ်ပါ။",
    "th": "จำนวนผู้เกี่ยวข้องภายในที่ RugCheck ประมาณการ ไม่ใช่การยืนยันการกระทำผิด"
  },
  "Top 20 reported holders, pools included": {
    "my": "အစီရင်ခံထားသော ထိပ်ဆုံး Holder ၂၀ (Pool ပါ)",
    "th": "ผู้ถือที่รายงาน 20 อันดับแรก รวมพูล"
  },
  "RugCheck did not return a usable holder list.": {
    "my": "RugCheck က အသုံးပြုနိုင်သော Holder စာရင်း မပေးပါ။",
    "th": "RugCheck ไม่ได้ส่งรายชื่อผู้ถือที่ใช้ได้"
  },
  "RugCheck returned no holders.": {
    "my": "RugCheck က Holder မဖော်ပြပါ။",
    "th": "RugCheck ไม่ได้รายงานผู้ถือ"
  },
  "Wallet": {
    "my": "Wallet",
    "th": "กระเป๋า"
  },
  "Share": {
    "my": "အချိုး",
    "th": "สัดส่วน"
  },
  "Type": {
    "my": "အမျိုးအစား",
    "th": "ประเภท"
  },
  "Pool": {
    "my": "Pool",
    "th": "พูล"
  },
  "Data quality:": {
    "my": "ဒေတာအရည်အသွေး:",
    "th": "คุณภาพข้อมูล:"
  },
  "Not verified": {
    "my": "အတည်မပြုရသေး",
    "th": "ยังไม่ยืนยัน"
  },
  "RugCheck data conflicts": {
    "my": "RugCheck ဒေတာ ကွဲလွဲမှုရှိ",
    "th": "ข้อมูล RugCheck ขัดแย้งกัน"
  },
  "Address derived from the mint": {
    "my": "Mint မှ ဆင်းသက်လာသော Address",
    "th": "ที่อยู่ที่คำนวณจาก mint"
  },
  "Balance not reported": {
    "my": "လက်ကျန် မဖော်ပြပါ",
    "th": "ไม่ได้รายงานยอดคงเหลือ"
  },
  "Token safety · RugCheck": {
    "my": "Token လုံခြုံမှု · RugCheck",
    "th": "ความปลอดภัยโทเคน · RugCheck"
  },
  "Check again": {
    "my": "ထပ်စစ်ရန်",
    "th": "ตรวจสอบอีกครั้ง"
  },
  "Loading RugCheck report…": {
    "my": "RugCheck report ယူနေသည်…",
    "th": "กำลังโหลดรายงาน RugCheck…"
  },
  "Safety data unavailable:": {
    "my": "Safety ဒေတာမရရှိပါ:",
    "th": "ไม่มีข้อมูลความปลอดภัย:"
  },
  "This says nothing about whether the token is safe.": {
    "my": "ယင်းက Token လုံခြုံသည်/မလုံခြုံသည်ကို မဖော်ပြပါ။",
    "th": "สิ่งนี้ไม่ได้บอกว่าโทเคนปลอดภัยหรือไม่"
  },
  "Risk level": {
    "my": "Risk အဆင့်",
    "th": "ระดับความเสี่ยง"
  },
  "Risk score (higher is riskier)": {
    "my": "Risk score (မြင့်လေ အန္တရာယ်များလေ)",
    "th": "คะแนนความเสี่ยง (ยิ่งสูงยิ่งเสี่ยง)"
  },
  "Mint authority": {
    "my": "Token ထပ်ထုတ်ခွင့် (Mint)",
    "th": "สิทธิ์สร้างโทเคน (Mint)"
  },
  "Freeze authority": {
    "my": "Token account ကို Freeze လုပ်ခွင့်",
    "th": "สิทธิ์อายัด (Freeze)"
  },
  "LP locked (RugCheck summary)": {
    "my": "LP lock (RugCheck အကျဉ်း)",
    "th": "LP ที่ล็อก (สรุป RugCheck)"
  },
  "Market liquidity (RugCheck)": {
    "my": "ဈေးကွက် Liquidity (RugCheck)",
    "th": "สภาพคล่องตลาด (RugCheck)"
  },
  "Verification": {
    "my": "အတည်ပြုမှု",
    "th": "การยืนยัน"
  },
  "Token supply (RugCheck)": {
    "my": "Token Supply (RugCheck)",
    "th": "อุปทานโทเคน (RugCheck)"
  },
  "LP burned separately": {
    "my": "LP burn သီးခြား",
    "th": "การ burn LP แยกต่างหาก"
  },
  "Not reported": {
    "my": "မဖော်ပြပါ",
    "th": "ไม่ได้รายงาน"
  },
  "Rugged flag": {
    "my": "Rugged အချက်ပြမှု",
    "th": "สัญญาณ rug"
  },
  "RugCheck metadata:": {
    "my": "RugCheck Metadata:",
    "th": "ข้อมูลเมตา RugCheck:"
  },
  "Unknown name": {
    "my": "အမည်မသိ",
    "th": "ไม่ทราบชื่อ"
  },
  "Warnings": {
    "my": "သတိပေးချက်များ",
    "th": "คำเตือน"
  },
  "Unknown. RugCheck did not return a usable risk list.": {
    "my": "မသိရသေးပါ။ RugCheck က အသုံးဝင်သော Risk စာရင်း မပေးပါ။",
    "th": "ไม่ทราบ RugCheck ไม่ได้ส่งรายการความเสี่ยงที่ใช้ได้"
  },
  "RugCheck listed no risk items. That does not prove the token is safe.": {
    "my": "RugCheck တွင် Risk မဖော်ပြပါ။ Token လုံခြုံကြောင်း သက်သေ မဟုတ်ပါ။",
    "th": "RugCheck ไม่ได้รายงานรายการความเสี่ยง ไม่ได้พิสูจน์ว่าโทเคนปลอดภัย"
  },
  "Liquidity pools": {
    "my": "Liquidity Pool များ",
    "th": "พูลสภาพคล่อง"
  },
  "RugCheck listed no pools.": {
    "my": "RugCheck က Pool မဖော်ပြပါ။",
    "th": "RugCheck ไม่ได้รายงานพูล"
  },
  "Pool data unavailable.": {
    "my": "Pool ဒေတာ မရရှိပါ။",
    "th": "ไม่มีข้อมูลพูล"
  },
  "LP locked": {
    "my": "LP lock",
    "th": "LP ที่ล็อก"
  },
  "Locked value": {
    "my": "Lock လုပ်ထားသည့်တန်ဖိုး",
    "th": "มูลค่าที่ล็อก"
  },
  "selected": {
    "my": "ရွေးထားသည်",
    "th": "ที่เลือก"
  },
  "Revoked": {
    "my": "ပိတ်ထား",
    "th": "ยกเลิกแล้ว"
  },
  "Enabled": {
    "my": "ဖွင့်ထား",
    "th": "เปิดใช้งาน"
  },
  "Provider details (original language)": {
    "my": "ဒေတာအရင်းအမြစ် ဖော်ပြချက် (မူရင်းဘာသာ)",
    "th": "รายละเอียดผู้ให้ข้อมูล (ภาษาต้นฉบับ)"
  },
  "N/A": {
    "my": "ဒေတာမရရှိ",
    "th": "ไม่มีข้อมูล"
  },
  "That is not a valid Solana address. It should be 32 to 44 base58 characters.": {
    "my": "Solana address မမှန်ကန်ပါ။ base58 စာလုံး ၃၂ မှ ၄၄ လုံးဖြစ်ရမည်။",
    "th": "ที่อยู่ Solana ไม่ถูกต้อง ต้องมีอักขระ base58 32–44 ตัว"
  },
  "No Solana pairs found with this token as the base token. Check the address, or the token may not be trading yet.": {
    "my": "ဤ Token ကို base token အဖြစ်ထားသော Solana အတွဲ မတွေ့ပါ။ လိပ်စာစစ်ပါ သို့မဟုတ် Token အရောင်းအဝယ် မစတင်သေးနိုင်ပါ။",
    "th": "ไม่พบคู่ Solana ที่มีโทเคนนี้เป็นโทเคนฐาน ตรวจสอบที่อยู่หรือโทเคนอาจยังไม่เปิดซื้อขาย"
  },
  "The pair you were viewing is no longer returned. Showing the primary pair.": {
    "my": "ကြည့်နေသော အတွဲ မရရှိတော့ပါ။ အဓိကအတွဲကို ပြထားသည်။",
    "th": "ไม่พบคู่ที่คุณกำลังดูแล้ว กำลังแสดงคู่หลัก"
  },
  "GeckoTerminal rate limit reached. Try again in a minute.": {
    "my": "GeckoTerminal API ကန့်သတ်ချက် ပြည့်နေသည်။ တစ်မိနစ်ကြာမှ ပြန်စမ်းပါ။",
    "th": "GeckoTerminal ถึงขีดจำกัด API แล้ว ลองอีกครั้งในหนึ่งนาที"
  },
  "{count} pair(s) excluded because this token is not the base token.": {
    "my": "ဤ Token သည် base token မဟုတ်သည့် အတွဲ {count} ခုကို ဖယ်ထားသည်။",
    "th": "ไม่รวม {count} คู่ เพราะโทเคนนี้ไม่ใช่โทเคนฐาน"
  },
  "DEX pairs from DexScreener ({count}) · select a row to switch": {
    "my": "DexScreener မှ DEX အတွဲများ ({count}) · အတွဲပြောင်းရန် တစ်ကြောင်းရွေးပါ",
    "th": "คู่ DEX จาก DexScreener ({count}) · เลือกแถวเพื่อสลับคู่"
  },
  "Compare all {count} DEX pairs": {
    "my": "DEX အတွဲ {count} ခု အားလုံး နှိုင်းယှဉ်ရန်",
    "th": "เปรียบเทียบคู่ DEX ทั้ง {count} คู่"
  },
  "{n} of {total} categories assessable": {
    "my": "အမျိုးအစား {total} ခုအနက် {n} ခု စစ်ဆေးနိုင်သည်",
    "th": "ประเมินได้ {n} จาก {total} หมวด"
  },
  "{n}s ago": {
    "my": "လွန်ခဲ့သော {n} စက္ကန့်",
    "th": "{n} วินาทีที่แล้ว"
  },
  "{n}m ago": {
    "my": "လွန်ခဲ့သော {n} မိနစ်",
    "th": "{n} นาทีที่แล้ว"
  },
  "Illustrative screening thresholds (not validated predictions): pair liquidity below {high} high, below {caution} caution; selected pool LP lock below {lock}% caution; creator share at least {creatorHigh}% high or {creatorCaution}% caution; 1h absolute change at least {volatility}% or one side at least {side}% across at least {trades} 5m transactions caution. Market data age above 90s or safety fetch age above 5 minutes is stale. No historical validation, slippage estimate, ownership proof or probability of profit.": {
    "my": "စစ်ဆေးသတ်မှတ်ချက်များ (အတည်ပြုထားသည့် ခန့်မှန်းချက် မဟုတ်ပါ): အတွဲ Liquidity {high} အောက်ဆို Risk မြင့်၊ {caution} အောက်ဆို သတိထားရန်။ ရွေးထားသော Pool LP lock {lock}% အောက်ဆို သတိထားရန်။ ဖန်တီးသူ ပိုင်ဆိုင်မှု {creatorHigh}% နှင့်အထက်ဆို Risk မြင့်၊ {creatorCaution}% နှင့်အထက်ဆို သတိထားရန်။ ၁ နာရီ ဈေးနှုန်းပြောင်းလဲမှု {volatility}% နှင့်အထက်၊ သို့မဟုတ် ၅ မိနစ် အရောင်းအဝယ် အနည်းဆုံး {trades} ကြိမ်တွင် တစ်ဘက်က {side}% နှင့်အထက်ဆို သတိထားရန်။ Market ဒေတာ ၉၀ စက္ကန့် သို့မဟုတ် Safety ဒေတာ ၅ မိနစ်ကျော်ဆို ဟောင်းနေသည်။ သမိုင်းဒေတာစမ်းသပ်မှု၊ slippage ခန့်မှန်းမှု၊ ပိုင်ဆိုင်မှုသက်သေ သို့မဟုတ် အမြတ်ဖြစ်နိုင်ခြေ မပါ။",
    "th": "เกณฑ์คัดกรองตัวอย่าง (ไม่ใช่การพยากรณ์ที่ผ่านการตรวจสอบ): สภาพคล่องต่ำกว่า {high} เสี่ยงสูง ต่ำกว่า {caution} ควรระวัง LP ที่ล็อกต่ำกว่า {lock}% ควรระวัง ผู้สร้างถืออย่างน้อย {creatorHigh}% เสี่ยงสูง หรือ {creatorCaution}% ควรระวัง การเปลี่ยนแปลงราคาสัมบูรณ์ใน 1 ชม. อย่างน้อย {volatility}% หรือฝั่งใดฝั่งหนึ่งอย่างน้อย {side}% จากธุรกรรม 5 นาทีอย่างน้อย {trades} รายการ ควรระวัง ข้อมูลตลาดเก่ากว่า 90 วินาทีหรือข้อมูลความปลอดภัยเก่ากว่า 5 นาทีถือว่าเก่า ไม่มีการทดสอบย้อนหลัง การประมาณ slippage หลักฐานเจ้าของ หรือโอกาสกำไร"
  },
  "Whale dominance ignores identified pool, bonding curve and burn accounts. High: top 10 wallets hold {highTop}% or more, or one wallet holds {highSingle}% or more. Moderate: top 10 hold {modTop}% or more, or one holds {modSingle}% or more. Lower: below both. This is this app's rule of thumb, not an official rating, and \"Lower\" does not mean safe.": {
    "my": "Whale စုစည်းမှုတွက်ရာတွင် သိထားသော Pool၊ bonding curve၊ burn account မပါ။ မြင့်: ထိပ်ဆုံး ၁၀ Wallet က {highTop}% နှင့်အထက် သို့မဟုတ် တစ်ခုက {highSingle}% နှင့်အထက်။ အလယ်အလတ်: ထိပ်ဆုံး ၁၀ က {modTop}% နှင့်အထက် သို့မဟုတ် တစ်ခုက {modSingle}% နှင့်အထက်။ နိမ့်: နှစ်ခုစလုံးအောက်။ ဤသည်မှာ app ၏ သတ်မှတ်ချက်ဖြစ်ပြီး တရားဝင်အဆင့် မဟုတ်ပါ။ နိမ့်ခြင်းက လုံခြုံကြောင်း မဆိုလိုပါ။",
    "th": "การประเมินการครองสัดส่วนรายใหญ่ไม่รวมบัญชีพูล bonding curve และ burn ที่ระบุได้ สูง: 10 กระเป๋าแรกถืออย่างน้อย {highTop}% หรือหนึ่งกระเป๋าถืออย่างน้อย {highSingle}% ปานกลาง: 10 รายแรกอย่างน้อย {modTop}% หรือหนึ่งรายอย่างน้อย {modSingle}% ต่ำกว่า: ต่ำกว่าทั้งสอง เป็นเกณฑ์คร่าว ๆ ของแอป ไม่ใช่คะแนนทางการ และต่ำกว่าไม่ได้แปลว่าปลอดภัย"
  },
  "Fetched {date}. RugCheck does not say when the holder figures were measured. Based on its largest token accounts, grouped by wallet. Shares use RugCheck's reported supply percentages, not a complete on-chain holder census. Insufficient or conflicting data is shown as unavailable. Excluding known pools takes the next reported non-pool/non-burn wallets.": {
    "my": "{date} တွင် ဒေတာရရှိသည်။ RugCheck က Holder တိုင်းတာချိန် မဖော်ပြပါ။ အကြီးဆုံး Token accounts ကို Wallet အလိုက် စုထားသည်။ အချိုးများက RugCheck supply ရာခိုင်နှုန်းများဖြစ်ပြီး on-chain Holder အားလုံး မဟုတ်ပါ။ မလုံလောက်/ကွဲလွဲသော ဒေတာကို မရရှိဟု ပြသည်။ Pool မပါတွက်ရာတွင် နောက်ထပ် ဖော်ပြထားသော non-pool/non-burn Wallet များကို သုံးသည်။",
    "th": "ดึงข้อมูล {date} RugCheck ไม่ได้ระบุเวลาที่วัดจำนวนผู้ถือ ใช้บัญชีโทเคนรายใหญ่ที่จัดกลุ่มตามกระเป๋า สัดส่วนอ้างอิงเปอร์เซ็นต์อุปทานของ RugCheck ไม่ใช่สำมะโนผู้ถือ on-chain ทั้งหมด ข้อมูลไม่พอหรือขัดแย้งจะแสดงว่าไม่มีข้อมูล การไม่รวมพูลใช้กระเป๋าที่ไม่ใช่พูล/burn ถัดไปที่รายงาน"
  },
  "Checked {date}. RugCheck's figures may be cached. It reports LP as locked and does not list burned LP separately here. This is not financial advice.": {
    "my": "{date} တွင် စစ်ထားသည်။ RugCheck ဒေတာ cache ဖြစ်နိုင်သည်။ LP ကို lock အနေဖြင့် ဖော်ပြထားပြီး burn လုပ်ထားသော LP သီးခြားမဖော်ပြပါ။ ရင်းနှီးမြှုပ်နှံမှု အကြံပေးချက် မဟုတ်ပါ။",
    "th": "ตรวจสอบเมื่อ {date} ข้อมูล RugCheck อาจมาจากแคช ระบุ LP ที่ล็อกและไม่ได้แยก LP ที่ burn ไว้ที่นี่ ไม่ใช่คำแนะนำการลงทุน"
  },
  "Marked as rugged": {
    "my": "Rugged အဖြစ် ဖော်ပြထား",
    "th": "ระบุว่าเกิด rug"
  },
  "Danger": {
    "my": "အန္တရာယ်",
    "th": "อันตราย"
  },
  "No flags reported": {
    "my": "Risk မဖော်ပြထား",
    "th": "ไม่ได้รายงานสัญญาณ"
  },
  "Verified": {
    "my": "အတည်ပြုပြီး",
    "th": "ยืนยันแล้ว"
  },
  "Unverified": {
    "my": "အတည်မပြုရသေး",
    "th": "ยังไม่ยืนยัน"
  },
  "insider (RugCheck)": {
    "my": "ဆက်နွဲသူ (RugCheck)",
    "th": "ผู้เกี่ยวข้อง (RugCheck)"
  },
  "Risk": {
    "my": "စွန့်စားရမှု",
    "th": "ความเสี่ยง"
  },
  "No verification record": {
    "my": "အတည်ပြုမှုမှတ်တမ်း မရှိပါ",
    "th": "ไม่มีบันทึกการยืนยัน"
  },
  "Verified (Jupiter)": {
    "my": "Jupiter မှ အတည်ပြုထား",
    "th": "ยืนยันแล้ว (Jupiter)"
  },
  "Has a record, not Jupiter verified": {
    "my": "မှတ်တမ်းရှိသော်လည်း Jupiter အတည်မပြုပါ",
    "th": "มีบันทึก แต่ไม่ได้รับการยืนยันจาก Jupiter"
  },
  "Has a verification record, status unknown": {
    "my": "အတည်ပြုမှု မှတ်တမ်းရှိပြီး အခြေအနေမသိပါ",
    "th": "มีบันทึกการยืนยัน แต่ไม่ทราบสถานะ"
  },
  "Market data refresh failed": {
    "my": "Market ဒေတာ ပြန်ယူ၍ မရပါ",
    "th": "รีเฟรชข้อมูลตลาดไม่สำเร็จ"
  },
  "Original diagnostic": {
    "my": "မူရင်း အမှားအသေးစိတ်",
    "th": "รายละเอียดข้อผิดพลาดต้นฉบับ"
  },
  "New pool data unavailable.": {
    "my": "Pool အသစ် ဒေတာ မရနိုင်ပါ။",
    "th": "ไม่มีข้อมูลพูลใหม่"
  },
  "Unexpected pool data.": {
    "my": "Pool ဒေတာ မျှော်မှန်းထားသည့်ပုံစံ မဟုတ်ပါ။",
    "th": "ข้อมูลพูลไม่อยู่ในรูปแบบที่คาดไว้"
  },
  "No valid Solana pools in the response.": {
    "my": "မှန်ကန်သော Solana Pool ဒေတာ မပါဝင်ပါ။",
    "th": "ไม่มีพูล Solana ที่ถูกต้องในการตอบกลับ"
  },
  "New pool data is unavailable.": {
    "my": "Pool အသစ် ဒေတာ မရရှိပါ။",
    "th": "ข้อมูลพูลใหม่ไม่พร้อมใช้งาน"
  },
  "Pool request timed out.": {
    "my": "Pool ဒေတာတောင်းဆိုမှု အချိန်ကျော်သွားသည်။",
    "th": "คำขอข้อมูลพูลหมดเวลา"
  },
  "GeckoTerminal rate limit reached.": {
    "my": "GeckoTerminal API ကန့်သတ်ချက် ပြည့်နေသည်။",
    "th": "GeckoTerminal ถึงขีดจำกัด API แล้ว"
  },
  "Next request in {seconds}s": {
    "my": "နောက်တစ်ကြိမ် ဒေတာတောင်းရန် {seconds} စက္ကန့်",
    "th": "ขอข้อมูลครั้งถัดไปใน {seconds} วินาที"
  },
  "Cached pool data is not current; check the provider timestamp before using it.": {
    "my": "ယခင်ရရှိထားသော Pool ဒေတာဖြစ်၍ လက်ရှိဒေတာ မဟုတ်ပါ။ အသုံးမပြုမီ ဒေတာရရှိချိန်ကို စစ်ပါ။",
    "th": "ข้อมูลพูลจากแคชไม่ใช่ข้อมูลปัจจุบัน ตรวจสอบเวลาที่ดึงข้อมูลก่อนใช้"
  },
  "Paper trading": {
    "my": "ငွေအတုဖြင့် လေ့ကျင့်အရောင်းအဝယ်",
    "th": "ทดลองซื้อขาย"
  },
  "Simulation only": {
    "my": "လေ့ကျင့်မှုသက်သက်",
    "th": "จำลองเท่านั้น"
  },
  "Practice with $1,000 virtual cash. No wallet, real funds, or real orders. Simplified simulation, not backtesting or a guaranteed fill.": {
    "my": "ငွေအတု $1,000 ဖြင့် လေ့ကျင့်ပါ။ Wallet၊ ငွေအစစ်၊ Order အစစ် မပါ။ ရိုးရှင်းသော simulation သာဖြစ်ပြီး backtest သို့မဟုတ် အရောင်းအဝယ် အောင်မြင်မှုအာမခံချက် မဟုတ်ပါ။",
    "th": "ฝึกด้วยเงินเสมือน $1,000 ไม่มีวอลเล็ต เงินจริง หรือคำสั่งจริง เป็นการจำลองแบบง่าย ไม่ใช่การทดสอบย้อนหลังหรือรับประกันการจับคู่"
  },
  "Virtual cash": {
    "my": "ငွေအတု လက်ကျန်",
    "th": "เงินสดเสมือน"
  },
  "Realized simulated P&L": {
    "my": "ပိတ်ပြီး လေ့ကျင့်မှု အမြတ်/အရှုံး",
    "th": "กำไร/ขาดทุนจำลองที่เกิดขึ้น"
  },
  "Open / closed positions": {
    "my": "ဖွင့်ထား / ပိတ်ပြီး Position",
    "th": "สถานะเปิด / ปิด"
  },
  "Stored journal is invalid. Reset explicitly before continuing.": {
    "my": "သိမ်းထားသော Journal ဒေတာ မမှန်ကန်ပါ။ ဆက်မလုပ်မီ reset ကို အတည်ပြုပါ။",
    "th": "ข้อมูลบันทึกไม่ถูกต้อง โปรดยืนยันรีเซ็ตก่อนดำเนินการ"
  },
  "Browser storage is unavailable. Journal may be lost on reload.": {
    "my": "Browser တွင် မသိမ်းနိုင်ပါ။ Refresh လုပ်ပါက Journal ပျောက်နိုင်သည်။",
    "th": "พื้นที่จัดเก็บเบราว์เซอร์ไม่พร้อมใช้ บันทึกอาจหายเมื่อโหลดใหม่"
  },
  "Selected pool quote": {
    "my": "ရွေးထားသော Pool ဈေးနှုန်း",
    "th": "ราคาของพูลที่เลือก"
  },
  "A fresh market quote with reported liquidity is required.": {
    "my": "လတ်ဆတ်သော ဈေးနှုန်းနှင့် ဖော်ပြထားသော Liquidity လိုအပ်သည်။",
    "th": "ต้องมีราคาตลาดล่าสุดและสภาพคล่องที่รายงาน"
  },
  "Simulated amount (USD)": {
    "my": "လေ့ကျင့်မည့် ပမာဏ (USD)",
    "th": "จำนวนเงินจำลอง (USD)"
  },
  "Fee per side (%)": {
    "my": "တစ်ဖက်စီ Fee (%)",
    "th": "ค่าธรรมเนียมต่อฝั่ง (%)"
  },
  "Slippage per side (%)": {
    "my": "တစ်ဖက်စီ Slippage (%)",
    "th": "Slippage ต่อฝั่ง (%)"
  },
  "Open virtual position": {
    "my": "ငွေအတု Position ဖွင့်ရန်",
    "th": "เปิดสถานะจำลอง"
  },
  "Fees and slippage are adjustable assumptions. Amount limited to 1% of reported liquidity; actual execution may be impossible. Positions retain their initial assumptions.": {
    "my": "Fee နှင့် slippage တို့သည် ပြောင်းနိုင်သော ယူဆချက်များဖြစ်သည်။ ပမာဏကို ဖော်ပြထားသော Liquidity ၏ 1% အထိ ကန့်သတ်ထားသော်လည်း လက်တွေ့အရောင်းအဝယ် မဖြစ်နိုင်ခြင်း ရှိနိုင်သည်။ Position တစ်ခုစီက စဖွင့်ချိန်ယူဆချက်များကို ထိန်းသိမ်းသည်။",
    "th": "ค่าธรรมเนียมและ slippage เป็นสมมติฐานที่ปรับได้ จำกัดขนาดไว้ที่ 1% ของสภาพคล่องที่รายงาน แต่การซื้อขายจริงอาจทำไม่ได้ สถานะจะใช้สมมติฐานเริ่มต้น"
  },
  "Open virtual positions": {
    "my": "ဖွင့်ထားသော Position အတုများ",
    "th": "สถานะจำลองที่เปิดอยู่"
  },
  "No open virtual positions.": {
    "my": "ဖွင့်ထားသော Position မရှိပါ။",
    "th": "ไม่มีสถานะจำลองที่เปิดอยู่"
  },
  "Entry fill": {
    "my": "လေ့ကျင့်ဝယ်ဈေး",
    "th": "ราคาซื้อจำลอง"
  },
  "Quantity": {
    "my": "အရေအတွက်",
    "th": "จำนวน"
  },
  "Virtual cost": {
    "my": "လေ့ကျင့်ကုန်ကျစရိတ်",
    "th": "ต้นทุนจำลอง"
  },
  "Estimated exit P&L": {
    "my": "ရောင်းထွက်ပါက ခန့်မှန်းအမြတ်/အရှုံး",
    "th": "ประมาณการกำไร/ขาดทุนเมื่อปิด"
  },
  "Select same pool": {
    "my": "မူလ Pool အတူတူ ရွေးပါ",
    "th": "เลือกพูลเดิม"
  },
  "Close virtually": {
    "my": "ငွေအတု Position ပိတ်ရန်",
    "th": "ปิดสถานะจำลอง"
  },
  "Closed virtual journal": {
    "my": "ပိတ်ပြီး Position မှတ်တမ်း",
    "th": "บันทึกสถานะจำลองที่ปิดแล้ว"
  },
  "No closed virtual positions.": {
    "my": "ပိတ်ပြီး Position မရှိပါ။",
    "th": "ไม่มีสถานะจำลองที่ปิดแล้ว"
  },
  "Opened": {
    "my": "ဖွင့်ချိန်",
    "th": "เปิดเมื่อ"
  },
  "Closed": {
    "my": "ပိတ်ချိန်",
    "th": "ปิดเมื่อ"
  },
  "Virtual proceeds": {
    "my": "လေ့ကျင့်ရောင်းရငွေ",
    "th": "เงินที่ได้รับจำลอง"
  },
  "Journal stored only in this browser, not synced across devices.": {
    "my": "Journal ကို ဒီ Browser ထဲတွင်သာ သိမ်းသည်။ အခြားစက်နှင့် Sync မလုပ်ပါ။",
    "th": "บันทึกเก็บในเบราว์เซอร์นี้เท่านั้น ไม่ซิงค์ข้ามอุปกรณ์"
  },
  "Clear virtual journal and reset cash?": {
    "my": "ငွေအတု မှတ်တမ်းဖျက်ပြီး လက်ကျန် ပြန်စမလား?",
    "th": "ล้างบันทึกและรีเซ็ตเงินเสมือนหรือไม่"
  },
  "Confirm reset": {
    "my": "Reset အတည်ပြုမည်",
    "th": "ยืนยันรีเซ็ต"
  },
  "Cancel": {
    "my": "မလုပ်တော့ပါ",
    "th": "ยกเลิก"
  },
  "Reset virtual account": {
    "my": "အကောင့်အတု ပြန်စရန်",
    "th": "รีเซ็ตบัญชีจำลอง"
  },
  "Virtual position opened.": {
    "my": "ငွေအတု Position ဖွင့်ပြီးပါပြီ။",
    "th": "เปิดสถานะจำลองแล้ว"
  },
  "Virtual position closed.": {
    "my": "ငွေအတု Position ပိတ်ပြီးပါပြီ။",
    "th": "ปิดสถานะจำลองแล้ว"
  },
  "Enter a simulated USD amount within your virtual cash.": {
    "my": "ငွေအတု လက်ကျန်အတွင်း USD ပမာဏ ထည့်ပါ။",
    "th": "กรอกจำนวน USD จำลองไม่เกินเงินเสมือน"
  },
  "Fee and slippage must be between 0 and 20%.": {
    "my": "Fee နှင့် Slippage ကို 0–20% အတွင်း ထားပါ။",
    "th": "ค่าธรรมเนียมและ slippage ต้องอยู่ระหว่าง 0–20%"
  },
  "Simulated amount exceeds 1% of reported pool liquidity.": {
    "my": "လေ့ကျင့်ပမာဏက Pool Liquidity ၏ 1% ထက်ကျော်နေသည်။",
    "th": "จำนวนเงินจำลองเกิน 1% ของสภาพคล่องพูลที่รายงาน"
  },
  "Journal limit reached.": {
    "my": "Journal သိမ်းနိုင်သည့်ပမာဏ ပြည့်နေသည်။",
    "th": "ถึงขีดจำกัดของบันทึก"
  },
  "Invalid position ID.": {
    "my": "Position ID မမှန်ပါ။",
    "th": "ID สถานะไม่ถูกต้อง"
  },
  "Position not found.": {
    "my": "Position မတွေ့ပါ။",
    "th": "ไม่พบสถานะ"
  },
  "Select the same pool with a fresh quote and sufficient liquidity.": {
    "my": "လတ်ဆတ်သော ဈေးနှုန်းနှင့် လုံလောက်သော Liquidity ရှိသည့် မူလ Pool ကို ရွေးပါ။",
    "th": "เลือกพูลเดิมที่มีราคาล่าสุดและสภาพคล่องเพียงพอ"
  },
  "Paper trading error.": {
    "my": "လေ့ကျင့်အရောင်းအဝယ် အမှားဖြစ်နေသည်။",
    "th": "เกิดข้อผิดพลาดการทดลองซื้อขาย"
  },
  "Research brief": {
    "my": "သုတေသန အကျဉ်းချုပ်",
    "th": "สรุปการวิจัย"
  },
  "Capture research snapshot": {
    "my": "လက်ရှိ သုတေသနဒေတာ သိမ်းရန်",
    "th": "บันทึกภาพรวมการวิจัย"
  },
  "Rule-based research, not AI-generated. Capture the current pair evidence for review or export it to an analyst. The snapshot is not continuously updated.": {
    "my": "သတ်မှတ်ချက်အခြေခံ သုတေသနဖြစ်ပြီး AI ဖန်တီးချက် မဟုတ်ပါ။ လက်ရှိအတွဲဒေတာကို သိမ်းပြီး သုံးသပ်ပါ သို့မဟုတ် Analyst အတွက် ထုတ်ယူပါ။ သိမ်းထားသည့်ဒေတာသည် အဆက်မပြတ် update မဖြစ်ပါ။",
    "th": "การวิจัยตามกฎ ไม่ได้สร้างโดย AI บันทึกหลักฐานคู่ปัจจุบันเพื่อทบทวนหรือส่งออกให้นักวิเคราะห์ ภาพรวมที่บันทึกไม่อัปเดตต่อเนื่อง"
  },
  "Select a market and capture a snapshot to review risk and missing evidence.": {
    "my": "ဈေးကွက်တစ်ခု ရွေးပြီး သုတေသနဒေတာ သိမ်းကာ Risk နှင့် မပြည့်စုံသော အချက်များ စစ်ပါ။",
    "th": "เลือกตลาดและบันทึกข้อมูลเพื่อทบทวนความเสี่ยงและหลักฐานที่ขาด"
  },
  "Data check required": {
    "my": "ဒေတာ ပြန်စစ်ရန်လိုသည်",
    "th": "ต้องตรวจสอบข้อมูล"
  },
  "Review flagged evidence": {
    "my": "သတိပေးချက် ဒေတာများ သုံးသပ်ရန်",
    "th": "ทบทวนหลักฐานที่มีสัญญาณเตือน"
  },
  "Continue research": {
    "my": "သုတေသန ဆက်လုပ်ရန်",
    "th": "วิจัยเพิ่มเติม"
  },
  "Download evidence JSON": {
    "my": "ဒေတာ JSON ဒေါင်းရန်",
    "th": "ดาวน์โหลด JSON หลักฐาน"
  },
  "No AI service is connected. Export contains only this token snapshot; no wallet data or personal trading journal.": {
    "my": "AI service မချိတ်ထားပါ။ ထုတ်ယူသောဖိုင်တွင် Token ဒေတာသာ ပါပြီး Wallet သို့မဟုတ် ကိုယ်ပိုင် Trade Journal မပါပါ။",
    "th": "ยังไม่ได้เชื่อมต่อบริการ AI ไฟล์ส่งออกมีเฉพาะภาพรวมโทเคนนี้ ไม่มีข้อมูลวอลเล็ตหรือบันทึกส่วนตัว"
  },
  "Hypothetical entry / exit calculator": {
    "my": "ယူဆချက်အရ ဝယ်/ရောင်း တွက်ချက်စနစ်",
    "th": "เครื่องคำนวณเข้า/ออกสมมติ"
  },
  "Choose your own price-change scenarios; the calculator does not predict targets, stop execution, or market timing. Includes the estimated impact of your fee and slippage assumptions.": {
    "my": "ကိုယ်တိုင် ဈေးနှုန်းပြောင်းလဲမှု ယူဆချက်များ ရွေးပါ။ စနစ်က ဈေးနှုန်းပန်းတိုင်၊ Stop order အောင်မြင်မှု သို့မဟုတ် ဝယ်ရောင်းချိန် မခန့်မှန်းပါ။ Fee နှင့် slippage ယူဆချက်များ၏ သက်ရောက်မှုကို တွက်သည်။",
    "th": "กำหนดสมมติฐานการเปลี่ยนแปลงราคาด้วยตนเอง เครื่องคำนวณไม่พยากรณ์เป้าหมาย การดำเนินการ stop หรือจังหวะตลาด รวมผลประมาณการค่าธรรมเนียมและ slippage"
  },
  "Hypothetical rise (%)": {
    "my": "ယူဆဈေးတက်မှု (%)",
    "th": "ราคาขึ้นสมมติ (%)"
  },
  "Hypothetical fall (%)": {
    "my": "ယူဆဈေးကျမှု (%)",
    "th": "ราคาลงสมมติ (%)"
  },
  "Enter both price-change scenarios and a valid amount. A fresh quote is required.": {
    "my": "ဈေးတက်/ဈေးကျ ယူဆချက်နှစ်မျိုးနှင့် မှန်ကန်သောပမာဏ ထည့်ပါ။ လတ်ဆတ်သော ဈေးနှုန်းလိုအပ်သည်။",
    "th": "กรอกสมมติฐานราคาทั้งสองกรณีและจำนวนเงินที่ถูกต้อง ต้องมีราคาล่าสุด"
  },
  "Hypothetical upside": {
    "my": "ယူဆဈေးတက်ရလဒ်",
    "th": "กรณีราคาขึ้นสมมติ"
  },
  "Hypothetical downside": {
    "my": "ယူဆဈေးကျရလဒ်",
    "th": "กรณีราคาลงสมมติ"
  },
  "Break-even market price": {
    "my": "အရှုံးအမြတ်မရှိရန် ဈေးနှုန်း",
    "th": "ราคาตลาดจุดคุ้มทุน"
  },
  "After modeled entry and exit costs.": {
    "my": "ဝယ်/ရောင်း ကုန်ကျစရိတ် ယူဆချက်များ ပါဝင်သည်။",
    "th": "หลังต้นทุนเข้าและออกตามแบบจำลอง"
  },
  "RugCheck rate limit reached.": {
    "my": "RugCheck API ကန့်သတ်ချက် ပြည့်နေသည်။",
    "th": "RugCheck ถึงขีดจำกัด API แล้ว"
  },
  "Retry after {time}": {
    "my": "{time} နောက်မှ ပြန်စမ်းပါ။",
    "th": "ลองอีกครั้งหลัง {time}"
  },
  "Exit method": {
    "my": "ထွက်သည့်နည်းလမ်း",
    "th": "วิธีปิดสถานะ"
  },
  "Copied sell": {
    "my": "Wallet ရောင်းမှုအတိုင်း",
    "th": "ขายตามวอลเล็ต"
  },
  "Manual exit": {
    "my": "ကိုယ်တိုင်ပိတ်ခြင်း",
    "th": "ปิดเอง"
  },
  "Close virtually uses the current same-pool quote without waiting for a wallet sell.": {
    "my": "Wallet ရောင်းတာကို မစောင့်ဘဲ တူညီတဲ့ pool ရဲ့ လက်ရှိဈေးနဲ့ စမ်းရောင်းနိုင်ပါတယ်။",
    "th": "ปิดสถานะจำลองด้วยราคาปัจจุบันของพูลเดิมได้โดยไม่ต้องรอวอลเล็ตขาย"
  },
  "Whale dominance is a screening heuristic, not a safety rating.": {
    "my": "Whale dominance သည် သုံးသပ်ရန်အညွှန်းသာဖြစ်ပြီး လုံခြုံမှုအဆင့် မဟုတ်ပါ။",
    "th": "การกระจุกตัวของวาฬเป็นเกณฑ์คัดกรอง ไม่ใช่คะแนนความปลอดภัย"
  },
  "Whale dominance methodology": {
    "my": "Whale dominance တွက်ချက်ပုံ",
    "th": "วิธีคำนวณการกระจุกตัวของวาฬ"
  },
  "Data source & limits": {
    "my": "ဒေတာရင်းမြစ်နှင့် ကန့်သတ်ချက်များ",
    "th": "แหล่งข้อมูลและข้อจำกัด"
  },
  "New pool age is not token age.": {
    "my": "Pool အသက်သည် Token အသက် မဟုတ်ပါ။",
    "th": "อายุพูลไม่ใช่อายุโทเคน"
  },
  "Saved snapshots, not live alerts.": {
    "my": "သိမ်းထားသောဒေတာသာ ဖြစ်သည်။",
    "th": "ข้อมูลที่บันทึกไว้ ไม่ใช่การแจ้งเตือนสด"
  },
  "Rule-based research (not AI-generated)": {
    "my": "စည်းမျဉ်းအခြေခံ သုံးသပ်ချက် (AI မဟုတ်ပါ)",
    "th": "วิจัยตามกฎ (ไม่ได้สร้างโดย AI)"
  },
  "Hypothetical scenarios only; no predictions.": {
    "my": "ယူဆချက်များသာ၊ ခန့်မှန်းချက် မဟုတ်ပါ။",
    "th": "สถานการณ์สมมติเท่านั้น ไม่ใช่การพยากรณ์"
  },
  "Simulation assumptions": {
    "my": "စမ်းသပ်မှု ယူဆချက်များ",
    "th": "สมมติฐานการจำลอง"
  },
  "Performance definitions": {
    "my": "ရလဒ်များ တွက်ချက်ပုံ",
    "th": "วิธีคำนวณผลการจำลอง"
  },
  "Performance by source wallet": {
    "my": "Wallet တစ်ခုချင်းစီ၏ စမ်းသပ်ရလဒ်",
    "th": "ผลการจำลองแยกตามวอลเล็ตต้นทาง"
  },
  "Your own simulated results, including manual exits and copied sells. Net return uses closed position cost; these are not actual wallet returns or predictions.": {
    "my": "ကိုယ်တိုင် စမ်းသပ်ရရှိသော ရလဒ်များပါ။ ကိုယ်တိုင်ပိတ်ခြင်းနှင့် Wallet ရောင်းမှုအတိုင်းပိတ်ခြင်း နှစ်မျိုးပါဝင်သည်။ ပိတ်ပြီးသော position ၏ မူလကုန်ကျငွေဖြင့် အမြတ်နှုန်းတွက်ထားပြီး Wallet အစစ်၏ အမြတ် သို့မဟုတ် ခန့်မှန်းချက် မဟုတ်ပါ။",
    "th": "ผลการจำลองของคุณเอง รวมการปิดเองและขายตามวอลเล็ต อัตราผลตอบแทนสุทธิคิดจากต้นทุนสถานะที่ปิดแล้ว ไม่ใช่ผลตอบแทนจริงของวอลเล็ตหรือการพยากรณ์"
  },
  "No paper copies yet.": {
    "my": "စမ်းသပ်ကူးယူထားသည့် trade မရှိသေးပါ။",
    "th": "ยังไม่มีรายการคัดลอกจำลอง"
  },
  "Net simulated return": {
    "my": "စမ်းသပ်အမြတ်နှုန်း (အသားတင်)",
    "th": "ผลตอบแทนจำลองสุทธิ"
  },
  "Manual exits": {
    "my": "ကိုယ်တိုင်ပိတ်သည့်အရေအတွက်",
    "th": "จำนวนการปิดเอง"
  },
  "Small sample (<5 closed)": {
    "my": "နမူနာနည်းသည် (ပိတ်ပြီး ၅ ခုအောက်)",
    "th": "ตัวอย่างน้อย (ปิดแล้วน้อยกว่า 5)"
  },
  "Fresh trade sample": {
    "my": "လတ်ဆတ်သော Trade ဒေတာ",
    "th": "ตัวอย่างรายการซื้อขายล่าสุด"
  },
  "Trade sample expired — reload before copying": {
    "my": "Trade ဒေတာ သက်တမ်းကျော်နေပြီ။ ပြန်ယူပြီးမှ စမ်းပါ။",
    "th": "ข้อมูลรายการซื้อขายหมดอายุ โหลดใหม่ก่อนคัดลอก"
  }
};
export function normalizeLocale(value:unknown):Locale { return value==='my'||value==='th'?value:'en'; }
export function translate(locale:Locale,key:string,values:Values={}):string {
 const msg=locale==='en'?key:MESSAGES[key]?.[locale]??key;
 return msg.replace(/\{([a-zA-Z][a-zA-Z0-9_]*)\}/g,(all,k)=>Object.prototype.hasOwnProperty.call(values,k)?String(values[k]):all);
}
const EVIDENCE_PARTS=["Mint:","freeze:","revoked","enabled","unknown","Unknown","Top 10 excluding known pools/burn:","largest reported non-pool wallet:","RugCheck creator share:","Creator evidence not available.","As reported by RugCheck; wallet ownership not independently verified","RugCheck data conflicts","Not verified","Pair liquidity:","selected-pool LP locked:","Rugged flag:","Not flagged","Yes","reported risk items.","1h price change:","5m transactions:","dominant side:"] as const;
// Only the app's known evidence text patterns are localized; numerical values and raw source facts stay unchanged.
export function translateEvidence(locale:Locale,text:string):string {
 if(locale==='en')return text;
 let out=text;
 for(const part of [...EVIDENCE_PARTS].sort((a,b)=>b.length-a.length)) {
    out=out.split(part).join(translate(locale,part));
 }
 return out;
}
