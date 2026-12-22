// 本機列印介面（05）：mock｜qz｜manual。伺服器記錄工作與狀態；此處只回報可觀察的結果。
// 回報狀態：accepted（代理/佇列已接受）｜confirmed（可關聯設備確認）｜not_sent（可確認未送出）｜paused（缺紙/離線/開蓋）｜unknown（結果不明）
window.CCPrint = (() => {
  // ---------- 模擬：三條支線＋代理未連線 ----------
  function MockPrinter(getBranch, showReceipt) {
    return {
      name: 'mock',
      async health() { return { agent: 'mock', printer: 'MOCK-80MM', paper: getBranch() === 'paper' ? 'out' : 'ok' }; },
      print({ html }, onStatus) {
        const branch = getBranch();
        const at = (ms, fn) => setTimeout(fn, ms);
        if (branch === 'offline') return at(400, () => onStatus('not_sent', 'agent_offline'));
        at(500, () => { showReceipt(html); onStatus('accepted'); });
        if (branch === 'normal') at(1800, () => onStatus('confirmed'));
        if (branch === 'paper') at(1300, () => onStatus('paused', 'paper_out'));
        if (branch === 'unknown') { /* 已接受但沒有後續設備回報 → 結果不明 */ at(2600, () => onStatus('unknown', 'no_device_ack')); }
      },
    };
  }

  // ---------- QZ Tray（未實測：需展場終端、QZ 信任與簽章） ----------
  function QzPrinter({ terminalKey, printerName }) {
    let ready = null;
    const load = () => new Promise((res, rej) => {
      if (window.qz) return res();
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/qz-tray@2.2.4/qz-tray.js';
      s.onload = res; s.onerror = () => rej(new Error('qz_script'));
      document.head.append(s);
    });
    async function connect() {
      if (ready) return ready;
      ready = (async () => {
        await load();
        const qz = window.qz;
        qz.security.setCertificatePromise((resolve, reject) =>
          fetch('/api/kiosk/qz/certificate', { headers: { 'X-Terminal-Key': terminalKey() } }).then((r) => (r.ok ? r.text() : Promise.reject(r.status))).then(resolve, reject));
        qz.security.setSignatureAlgorithm('SHA512');
        qz.security.setSignaturePromise((toSign) => (resolve, reject) =>
          fetch('/api/kiosk/qz/sign', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Terminal-Key': terminalKey() }, body: JSON.stringify({ request: toSign }) })
            .then((r) => (r.ok ? r.text() : Promise.reject(r.status))).then(resolve, reject));
        if (!qz.websocket.isActive()) await qz.websocket.connect({ retries: 2, delay: 1 });
        const printer = printerName || (await qz.printers.getDefault());
        return { qz, printer };
      })().catch((e) => { ready = null; throw e; });
      return ready;
    }
    return {
      name: 'qz',
      async health() {
        try {
          const { printer } = await connect();
          // 紙張狀態需設備透過 startListening 回報；未實測前標為未知
          return { agent: 'connected', printer, paper: 'unknown' };
        } catch (e) { return { agent: 'offline', error: String(e.message || e) }; }
      },
      async print({ html, jobRef }, onStatus) {
        let conn;
        try { conn = await connect(); } catch { return onStatus('not_sent', 'agent_offline'); }
        const { qz, printer } = conn;
        try {
          qz.printers.setPrinterCallbacks((evt) => {
            const txt = String(evt.statusText || '').toUpperCase();
            if (/PAPER_OUT|NO_PAPER/.test(txt)) onStatus('paused', 'paper_out');
            else if (/DOOR_OPEN|COVER/.test(txt)) onStatus('paused', 'door_open');
            else if (/OFFLINE/.test(txt)) onStatus('paused', 'printer_offline');
            else if (evt.eventType === 'JOB' && evt.jobName === jobRef && /COMPLETE|PRINTED/.test(txt)) onStatus('confirmed');
          });
          await qz.printers.startListening(printer).catch(() => {});
          const cfg = qz.configs.create(printer, { jobName: jobRef, units: 'mm', size: { width: 80 }, scaleContent: true, rasterize: true });
          await qz.print(cfg, [{ type: 'pixel', format: 'html', flavor: 'plain', data: html }]);
          onStatus('accepted'); // 佇列接受；出紙需設備或人工確認
        } catch (e) {
          onStatus('unknown', 'submit_error'); // 已嘗試送出、結果不明 → 請工作人員確認，避免重印
        }
      },
    };
  }

  // ---------- 人工：開新視窗由工作人員列印，一律待人工確認 ----------
  function ManualPrinter() {
    return {
      name: 'manual',
      async health() { return { agent: 'manual' }; },
      print({ html }, onStatus) {
        const w = window.open('', '_blank', 'width=420,height=800');
        if (!w) return onStatus('not_sent', 'popup_blocked');
        w.document.write(html); w.document.close(); w.focus(); w.print();
        onStatus('unknown', 'manual_print');
      },
    };
  }

  // ---------- 瀏覽器列印：送到系統預設印表機。Chrome 以 --kiosk-printing 啟動時不跳對話框、直接出紙 ----------
  function BrowserPrinter() {
    return {
      name: 'browser',
      async health() { return { agent: 'browser', printer: 'system-default', paper: 'unknown' }; },
      print({ html }, onStatus) {
        const f = document.createElement('iframe');
        f.className = 'printframe'; f.setAttribute('aria-hidden', 'true');
        f.onload = async () => {
          const w = f.contentWindow;
          try {
            await Promise.race([w.document.fonts ? Promise.all([w.document.fonts.load('6px "Google Sans Flex"'), w.document.fonts.load('8px "CC Sans"'), w.document.fonts.ready]) : 0, new Promise((r) => setTimeout(r, 1500))]);
            w.focus(); w.print();
            onStatus('accepted');
            setTimeout(() => onStatus('confirmed'), 3000); // 瀏覽器無法得知是否真的出紙；缺紙請工作人員由面板補印
          } catch { onStatus('not_sent', 'print_failed'); }
          setTimeout(() => f.remove(), 60000);
        };
        f.srcdoc = html;
        document.body.append(f);
      },
    };
  }

  return { MockPrinter, QzPrinter, ManualPrinter, BrowserPrinter };
})();
