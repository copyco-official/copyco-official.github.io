// 副本商行 共用設定（2026.12.17）：全商品共用的商品資訊、資料成分、足跡構成、分級規範、產品標示。
window.CCInfo = (() => {
  const I = {
    'zh-TW': {
      product: '個人數位足跡全套組', price: 'NT$ 199',
      maker: ['製造商', '副本商行 Copy Co.'], service: ['客服專線', '078-9777-5899'], mail: ['客服信箱', 'copyco.official@gmail.com'], hours: ['營業時間', '00:00–24:00｜全年無休'],
      bulk: '本店另提供人物副本批量訂購、客製化搜集資料與加工服務。大量採購另享優惠，歡迎來電洽詢。',
      copyright: 'Copy Co. © 2026', slogan: 'YOUR DATA IS OUR BUSINESS.',
      infoTitle: '商品資訊', productLbl: '商品名', priceLbl: '售價',
      ingTitle: '資料成分',
      ing: ['搜尋紀錄', '網頁瀏覽紀錄', '購買與支付紀錄', '社群活動紀錄', '位置與移動資料', '觀看與收聽紀錄', '點擊與廣告互動', '裝置資訊', '使用與停留紀錄'],
      compTitle: '足跡構成', compLead: '資料歸類後的生活面向。每份副本只列出有收錄的項目，筆數與占比各不相同。',
      comp: ['財務紀錄', '人際互動', '生活作息', '行蹤紀錄', '消費購物', '飲食紀錄', '社群互動', '影音娛樂', '學習工作', '健康運動', '未歸類'],
      gradeTitle: '足跡分級規範', gradeLead: '先看這筆能不能直接下手，再看它能不能說出他一件事。同一筆符合多項，取最高等級。',
      gradeMotto: '灰的拼出他，黑的看穿他，綠的對付他。',
      grades: [
        ['g', '綠｜高危', '單獨一筆就能直接下手。', [['錢', '可直接騙錢、盜刷或冒用：金融、信貸、投資、帳號。'], ['人', '可直接找到他本人：住址、固定出沒的時間地點。'], ['把柄', '可直接勒索或曝光：性、健康、心理、匿名帳號、感情。']], '抽出單獨列冊，優先出貨，付款後立即可用。'],
        ['k', '黑｜重點', '一筆說出他一件事，但要搭配其他資料才能下手。', [['範圍', '身分、學經歷、作息、喜好、立場、信仰、人際。']], '貼上標籤，歸入人物檔案。'],
        ['a', '灰｜一般', '單看沒有內容，數量累積後才拼出輪廓。', [['範圍', '開 App、滑動、播放、已讀。']], '計數彙整，用來比對同一人、推算作息。'],
      ],
      gradeHandle: '本店處理',
      labelTitle: '產品標示', labels: [['保存期限', '本人會變老，資料不會。請放心長期使用。'], ['副作用', '可能引起商品副本之本人恐懼、不安；但不影響您的使用體驗。']],
      warnTitle: '商品注意事項', warn: ['本商品由真實人物之數位行為紀錄整理加工而成。', '少部分人物描述可能含商行推測，恕不保證與原始個體的實際生活完全相符，介意者請勿購買。', '商品售出恕不接受退換貨。本商品不適用七日鑑賞期。'],
      flowLead: '從手機、電腦、消費紀錄，到一份被賣出的人物檔案。',
      flow: [
        ['全網撈取', '手機、電腦、會員卡、穿戴裝置上的 App，在背景把足跡回傳，全部倒進同一個漏斗。'],
        ['交叉比對', '用 Email、電話、廣告 ID 比對，認出散落各處的紀錄屬於同一個 ID，歸進同一格。'],
        ['梳理成線', '把他的紀錄去掉重複、對齊時間，理成一條完整的生活軌跡。'],
        ['推論加料', '從軌跡推出喜好、弱點與下一步，貼上標籤，再加點本店推論。'],
        ['裝訂建檔', '把軌跡、標籤和推論裝訂成一份人物檔案，評定完整度，蓋上本店認證。'],
        ['複製出貨', '整份檔案複製成副本，一份 $199，廣告商、保險公司、詐騙集團、跟蹤者都買得到，賣幾次都行。'],
      ],
    },
    en: {
      product: 'Complete Personal Digital Footprint Set', price: 'NT$ 199',
      maker: ['Manufacturer', 'Copy Co.'], service: ['Customer service', '078-9777-5899'], mail: ['Customer service email', 'copyco.official@gmail.com'], hours: ['Business hours', '00:00–24:00, daily'],
      bulk: 'We also take bulk orders of person copies, custom data collection and processing. Volume discounts available. Call us.',
      copyright: 'Copy Co. © 2026', slogan: 'YOUR DATA IS OUR BUSINESS.',
      infoTitle: 'Product information', productLbl: 'Product', priceLbl: 'Price',
      ingTitle: 'Data ingredients',
      ing: ['Search history', 'Web browsing history', 'Purchase & payment records', 'Social media activity', 'Location & mobility data', 'Watch & listening history', 'Clicks & ad interactions', 'Device information', 'Usage & dwell records'],
      compTitle: 'Footprint composition', compLead: 'The parts of life the data falls into once sorted. Each copy lists only what it holds, in its own counts and shares.',
      comp: ['Financial records', 'Interpersonal interactions', 'Daily routines', 'Whereabouts', 'Shopping & spending', 'Food & dining', 'Social media interactions', 'Media & entertainment', 'Study & work', 'Health & exercise', 'Uncategorized'],
      gradeTitle: 'Footprint grading', gradeLead: 'First ask whether a record lets you act on him directly, then whether it tells you one thing about him. A record that fits several grades takes the highest.',
      gradeMotto: 'Gray pieces him together. Black sees through him. Green gets to him.',
      grades: [
        ['g', 'Green: high risk', 'One record alone is enough to act.', [['Money', 'Scam, card fraud or impersonation: finance, credit, investments, accounts.'], ['Person', 'Find him in person: address, the times and places he always shows up.'], ['Leverage', 'Blackmail or exposure: sex, health, mental state, anonymous accounts, relationships.']], 'Listed separately, shipped first, ready to use on payment.'],
        ['k', 'Black: key', 'One record tells you one thing about him, but needs other data before you can act.', [['Covers', 'Identity, education and work, routines, likes, views, beliefs, relationships.']], 'Tagged and filed into the person profile.'],
        ['a', 'Gray: general', 'Says nothing alone. Only in volume does an outline appear.', [['Covers', 'App opens, scrolls, plays, read receipts.']], 'Counted and pooled to match the same person and work out routines.'],
      ],
      gradeHandle: 'How we handle it',
      labelTitle: 'Product label', labels: [['Shelf life', 'The person ages. The data does not. Use it for as long as you like.'], ['Side effects', 'May cause fear and unease in the person behind the copy, but does not affect your experience.']],
      warnTitle: '', warn: ['This product is compiled and processed from the digital behaviour records of real people.', 'A small part of the description may contain store inference. We do not guarantee it matches the original individual\u0027s actual life. If this bothers you, do not buy.', 'No returns or exchanges once sold. The seven-day review period does not apply.'],
      flowLead: 'From phones, computers and purchase records to a person profile that gets sold.',
      flow: [
        ['Harvest everything', 'Apps on phones, computers, member cards and wearables send footprints back in the background, all into one funnel.'],
        ['Cross-match', 'Email, phone number and ad ID show that scattered records belong to one ID, and they go into one slot.'],
        ['Comb into a line', 'His records are de-duplicated and lined up in time into one complete life trail.'],
        ['Add inferences', 'From the trail we infer likes, weak spots and next moves, tag them, and add a little store inference.'],
        ['Bind and file', 'Trail, tags and inferences are bound into one person profile, graded for completeness and stamped with our certification.'],
        ['Copy and ship', 'The whole profile is copied, $199 a copy. Advertisers, insurers, scam rings and stalkers can all buy one, as many times as we like.'],
      ],
    },
  };
  // 足跡構成 icon：設計師定稿（專題_icon.svg），綠色方塊＋黑色圖形；未歸類不畫 icon
  const G = ["<g transform=\"translate(-72.4 -36.41)\"><rect x=\"88.89\" y=\"52.89\" width=\"42.08\" height=\"42.08\"/> <g> <rect fill=\"#00D200\" x=\"100\" y=\"63.63\" width=\"19.84\" height=\"2.83\"/> <rect fill=\"#00D200\" x=\"100\" y=\"72.52\" width=\"19.84\" height=\"2.83\"/> <rect fill=\"#00D200\" x=\"100\" y=\"81.4\" width=\"19.84\" height=\"2.83\"/> <rect fill=\"#00D200\" x=\"100\" y=\"66.47\" width=\"2.83\" height=\"6.05\"/> <rect fill=\"#00D200\" x=\"102.84\" y=\"66.47\" width=\"2.83\" height=\"6.05\"/> <rect fill=\"#00D200\" x=\"114.18\" y=\"75.35\" width=\"2.83\" height=\"6.05\"/> <rect fill=\"#00D200\" x=\"117.01\" y=\"75.35\" width=\"2.83\" height=\"6.05\"/> <rect fill=\"#00D200\" x=\"108.31\" y=\"60.8\" width=\"2.83\" height=\"26.27\"/> </g></g>", "<g transform=\"translate(-174.08 -36.41)\"><g> <g> <rect x=\"194.85\" y=\"70.5\" width=\"5.52\" height=\"6.86\"/> <rect x=\"192.35\" y=\"80.2\" width=\"10.51\" height=\"19.4\"/> <path d=\"M189.52,80.2h0v19.4h-4.5v-14.9C185.02,82.21,187.03,80.2,189.52,80.2Z\"/> <path d=\"M205.69,80.2h0c2.49,0,4.5,2.01,4.5,4.5v14.9h-4.5V80.2H205.69Z\"/> </g> <g> <rect x=\"222.85\" y=\"48.27\" width=\"5.52\" height=\"6.86\"/> <rect x=\"220.35\" y=\"57.96\" width=\"10.51\" height=\"19.4\"/> <path d=\"M217.51,57.96h0v19.4h-4.5v-14.9C213.01,59.98,215.03,57.96,217.51,57.96Z\"/> <path d=\"M233.68,57.96h0c2.49,0,4.51,2.02,4.51,4.5v14.9h-4.51V57.96H233.68Z\"/> </g> </g></g>", "<g transform=\"translate(-174.08 -146.18)\"><g> <rect x=\"194.62\" y=\"168.84\" width=\"16.75\" height=\"16.75\"/> <rect x=\"200.19\" y=\"158.22\" width=\"5.61\" height=\"5.61\"/> <rect x=\"200.19\" y=\"190.6\" width=\"5.61\" height=\"5.61\"/> <rect x=\"213.35\" y=\"162.27\" width=\"5.61\" height=\"5.61\"/> <rect x=\"187.02\" y=\"162.27\" width=\"5.61\" height=\"5.61\"/> <rect x=\"184.21\" y=\"174.41\" width=\"5.61\" height=\"5.61\"/> <rect x=\"216.15\" y=\"174.41\" width=\"5.61\" height=\"5.61\"/> <rect x=\"213.35\" y=\"187.79\" width=\"5.61\" height=\"5.61\"/> <rect x=\"187.02\" y=\"187.79\" width=\"5.61\" height=\"5.61\"/> <path fill=\"none\" stroke=\"#000\" stroke-miterlimit=\"10\" stroke-width=\"4.81\" d=\"M231.24,177.62h0c7.74,4.86,10.07,15.07,5.21,22.81l-.64,1.02c-4.86,7.73-15.07,10.07-22.81,5.2h0\"/> </g></g>", "<g transform=\"translate(-72.4 -255.95)\"><g> <polygon points=\"120.9 302.79 110.12 311.62 99.35 302.79 99.35 270.1 120.9 270.1 120.9 302.79\"/> <rect fill=\"#00D200\" x=\"106.53\" y=\"279.49\" width=\"7.18\" height=\"7.18\"/> <polyline fill=\"none\" stroke=\"#000\" stroke-miterlimit=\"10\" stroke-width=\"4.81\" points=\"95.97 305.88 87.34 305.88 87.34 316.85 132.51 316.85 132.51 305.88 124.28 305.88\"/> </g></g>", "<g transform=\"translate(-174.08 -255.95)\"><g> <rect x=\"188.63\" y=\"281.84\" width=\"45.94\" height=\"5.67\"/> <polyline points=\"190.69 290.34 190.69 316.49 232.52 316.49 232.52 290.34\"/> <rect x=\"192.98\" y=\"275.84\" width=\"16.37\" height=\"2.83\" transform=\"translate(-137.1 223.25) rotate(-44.97)\"/> <rect x=\"220.62\" y=\"269.07\" width=\"2.83\" height=\"16.38\" transform=\"translate(-131.02 238.23) rotate(-45)\"/> <rect fill=\"#00D200\" x=\"205.93\" y=\"295.19\" width=\"2.83\" height=\"16.45\"/> <rect fill=\"#00D200\" x=\"197.43\" y=\"295.19\" width=\"2.83\" height=\"16.45\"/> <rect fill=\"#00D200\" x=\"214.44\" y=\"295.19\" width=\"2.83\" height=\"16.45\"/> <rect fill=\"#00D200\" x=\"222.94\" y=\"295.19\" width=\"2.83\" height=\"16.45\"/> </g></g>", "<g transform=\"translate(-72.4 -146.18)\"><g> <polygon points=\"100.06 188.93 97.23 188.93 97.23 205.88 100.06 205.88 102.9 205.88 102.9 188.93 100.06 188.93\"/> <polygon points=\"122.21 188.93 119.37 188.93 119.37 205.88 122.21 205.88 125.04 205.88 125.04 188.93 122.21 188.93\"/> <path d=\"M125.04,163.14h0v22.96h-7.08v-15.87C117.96,166.32,121.13,163.14,125.04,163.14Z\"/> <polygon points=\"104.6 163.14 104.6 180.43 101.57 180.43 101.57 163.14 98.55 163.14 98.55 180.43 95.53 180.43 95.53 163.14 92.5 163.14 92.5 186.1 107.62 186.1 107.62 163.14 104.6 163.14\"/> </g></g>", "<g transform=\"translate(-72.4 -365.73)\"><g> <rect x=\"83.34\" y=\"383.76\" width=\"53.17\" height=\"28.98\"/> <rect fill=\"#00D200\" x=\"96.81\" y=\"390.23\" width=\"26.31\" height=\"2.83\"/> <rect fill=\"#00D200\" x=\"96.81\" y=\"396.8\" width=\"26.31\" height=\"2.83\"/> <rect fill=\"#00D200\" x=\"96.73\" y=\"403.42\" width=\"26.31\" height=\"2.83\"/> <polygon points=\"86.64 415.57 86.64 422.74 99.07 415.57 86.64 415.57\"/> </g></g>", "<g transform=\"translate(-174.08 -365.73)\"><g> <rect x=\"185.02\" y=\"383.76\" width=\"53.17\" height=\"38.99\"/> <polygon fill=\"#00D200\" points=\"222.22 403.25 206.29 394.05 206.29 412.45 222.22 403.25\"/> </g></g>", "<g transform=\"translate(-72.4 -475.5)\"><g> <polygon points=\"108.51 529.55 83.34 531.43 83.34 494.62 108.51 496.5 108.51 529.55\"/> <polygon points=\"111.34 529.55 136.51 531.43 136.51 494.62 111.34 496.5 111.34 529.55\"/> </g></g>", "<g transform=\"translate(-174.08 -475.5)\"><g> <rect x=\"182.18\" y=\"501.85\" width=\"2.83\" height=\"22.35\"/> <rect x=\"199.19\" y=\"510.19\" width=\"24.83\" height=\"5.67\"/> <rect x=\"229.68\" y=\"494.62\" width=\"2.83\" height=\"36.81\"/> <rect x=\"190.69\" y=\"494.62\" width=\"2.83\" height=\"36.81\"/> <rect x=\"193.52\" y=\"494.62\" width=\"2.83\" height=\"36.81\"/> <rect x=\"226.85\" y=\"494.62\" width=\"2.83\" height=\"36.81\"/> <rect x=\"185.02\" y=\"501.85\" width=\"2.83\" height=\"22.35\"/> <rect x=\"238.19\" y=\"501.85\" width=\"2.83\" height=\"22.35\"/> <rect x=\"235.35\" y=\"501.85\" width=\"2.83\" height=\"22.35\"/> </g></g>"];
  const icon = (i) => (i < G.length ? `<svg viewBox="0 0 75.04 75.04" class="ci" aria-hidden="true"><rect width="75.04" height="75.04" fill="#00D200"/><g fill="#000">${G[i]}</g></svg>` : '<span class="ci ci-none" aria-hidden="true"></span>');
  const join = (a) => a.join(CC.getLang() === 'en' ? ', ' : '、');
  const get = () => I[CC.getLang()] || I['zh-TW'];
  return { get, icon, join, all: I };
})();
