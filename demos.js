// Each project's simulated run. The text follows the real scripts; change it here.
window.Demos = (calm) => {
  const $ = (s, r = document) => r.querySelector(s);
  const run = {}; // name -> current run number, so a restart cancels the old one
  const start = (name, fn) => { const id = run[name] = (run[name] || 0) + 1; const ok = () => run[name] === id;
    const wait = ms => calm ? Promise.resolve() : new Promise((r, no) => setTimeout(() => ok() ? r() : no('stop'), ms));
    fn(wait).catch(e => { if (e !== 'stop') throw e; }); };
  const term = (el, wait) => {
    el.textContent = ''; const cur = document.createElement('span'); cur.className = 'cur'; el.append(cur);
    const put = (t, c) => { const s = document.createElement('span'); s.className = c || ''; s.textContent = t; cur.before(s); el.scrollTop = el.scrollHeight; return s; };
    return { put, line: async (t, c, ms = 60) => { const s = put(t + '\n', c); await wait(ms); return s; }, type: async t => { for (const ch of t) { put(ch, 'w'); await wait(130); } put('\n'); }, clear: () => { el.textContent = ''; el.append(cur); }, end: () => cur.remove() };
  };
  const PROFILE = {
    1: { n: 'Gaming', apps: ['Steam', 'Discord', 'Epic Games Launcher', 'OBS Studio', 'Google Chrome'], gpu: 'NVIDIA GeForce RTX 5070', last: ['Xbox and Game Pass', 'Kept'] },
    2: { n: 'Senior', apps: ['Google Chrome', 'Zoom', 'Adobe Reader'], last: ['Xbox apps', 'On'] } };
  const DONE = ['#######     ######    ##    ##   ########', '##    ##   ##    ##   ###   ##   ##', '##    ##   ##    ##   ####  ##   ##', '##    ##   ##    ##   ## ## ##   ######', '##    ##   ##    ##   ##  ####   ##', '##    ##   ##    ##   ##   ###   ##', '#######     ######    ##    ##   ########'].join('\n');
  let pick = 1;
  const setup = () => start('setup', async wait => {
    const P = PROFILE[pick], t = term($('[data-demo=setup] .term'), wait);
    const panel = $('#panel'); panel.innerHTML = [['Preloaded junk', 'On'], ['Website notifications', 'On'], ['Startup apps', 'On'], P.last].map(([a, b]) => `<div><span>${a}</span><em>${b}</em></div>`).join('');
    const off = (i, w) => { const r = panel.children[i]; r.className = 'off now'; r.lastChild.textContent = w; };
    for (const n of [1, 2]) $('#p' + n).setAttribute('aria-pressed', n === pick);
    await t.line('=== Choose a setup profile ===', 'c', 120); await t.line('  [1] Gaming\n  [2] Senior', '', 350);
    t.put('Enter 1 or 2: '); await wait(500); await t.type(String(pick)); await t.line(`Using the ${P.n} profile.`, 'g', 350);
    t.put('Checking internet connection...'); await wait(450); await t.line(' OK', 'g', 200);
    await t.line('\n=== Installing apps ===', 'c', 200);
    const install = async a => { t.put(`Installing ${a}...`); for (let i = 0; i < 3; i++) { await wait(90); t.put('.'); } await t.line(' done', 'g', 50); };
    for (const a of P.apps) await install(a);
    if (P.gpu) { await t.line('\n=== Graphics control panel ===', 'c', 150); await t.line('Detected graphics: ' + P.gpu, '', 350); await install('NVIDIA app'); }
    await t.line('\n=== Removing bloatware ===', 'c', 250);
    for (const a of ['MicrosoftSolitaireCollection', 'BingNews', 'WindowsFeedbackHub', ...(pick === 2 ? ['XboxGamingOverlay'] : [])]) await t.line('Removed Microsoft.' + a, 'g', 130);
    off(0, 'Removed'); if (pick === 2) off(3, 'Removed'); await wait(450);
    await t.line('\n=== Blocking browser notifications ===', 'c', 200);
    for (const a of ['Chrome', 'Edge', 'Firefox']) await t.line(a + ': notifications blocked', 'g', 130);
    off(1, 'Off'); await wait(450);
    await t.line('\n=== Disabling startup apps ===', 'c', 200);
    for (const a of pick === 1 ? ['OneDrive', 'Discord', 'Steam'] : ['OneDrive', 'Zoom']) await t.line('Disabled startup item: ' + a, 'g', 130);
    await t.line('Keeping SecurityHealth', 'd', 100); off(2, 'Off'); await wait(500);
    await t.line('\nEverything completed.', 'g', 200); t.put(DONE, 'g ban'); t.end();
    const el = $('[data-demo=setup] .term'); el.scrollTop = el.scrollHeight;
  });
  const MENU = ['Run all quick tests', 'Check internet connectivity', 'Check DNS resolution', 'Identify default gateway', 'Display IP configuration', 'Test connection to another device', 'Flush DNS cache (admin)', 'Release and renew IP (admin)', 'Wi-Fi details', 'Packet loss / latency test', 'Traceroute', 'Restart a network adapter (admin)'];
  const net = () => start('net', async wait => {
    const t = term($('[data-demo=net] .term'), wait);
    const menu = async n => { t.clear(); t.put(' QUICK AND COMMON\n', 'y'); const L = MENU.map((m, i) => { if (i === 8) t.put('\n MORE TOOLS\n', 'y'); return t.put(` ${String(i + 1).padStart(2)}. ${m} \n`); });
      t.put('\nSelect an option (0-16): '); await wait(700);
      for (let i = 0; i < n; i++) { if (i) L[i - 1].className = ''; L[i].className = 'pick'; await wait(110); }
      await wait(250); await t.type(String(n)); await wait(350); t.clear(); };
    const check = async dns => { await t.line('='.repeat(36) + '\n  1. Quick Check (gateway + internet + DNS)\n' + '='.repeat(36) + '\n', 'c', 500);
      await t.line('  [PASS] Default gateway found (192.168.1.1)', 'g', 380); await t.line('  [PASS] Gateway responds to ping', 'g', 380); await t.line('  [PASS] Internet reachable (by IP address)', 'g', 480);
      await t.line(dns ? '  [PASS] DNS name resolution working' : '  [FAIL] DNS name resolution NOT working', dns ? 'g' : 'r', 500); await t.line('\n  DIAGNOSIS', 'c', 250); };
    await menu(1); await check(false);
    await t.line("  [INFO] Internet works but names don't resolve: this is a DNS problem.", 'y', 350); await t.line('  [INFO] Try option 7 (flush DNS), or check the DNS servers in option 5.', 'y', 2300);
    await menu(7); await t.line('='.repeat(36) + '\n  7. Flush DNS Cache\n' + '='.repeat(36) + '\n', 'c', 600); await t.line('  [PASS] DNS cache flushed successfully.', 'g', 1500);
    await menu(1); await check(true); await t.line('  [PASS] Everything looks healthy.', 'g', 0);
  });
  // OneDrive: swap these lines for the real script's own output
  const one = () => start('one', async wait => {
    const box = $('#dlg'), t = term($('[data-demo=one] .term'), wait), ask = () => box.classList.add('show');
    box.classList.remove('show'); await wait(250); ask(); await wait(2600);
    $('#dk').classList.add('hit'); try { await wait(200); } finally { $('#dk').classList.remove('hit'); } box.classList.remove('show'); await wait(400);
    const V = '$env:LOCALAPPDATA\\Microsoft\\OneDrive', K = 'HKCU:\\Software\\Microsoft\\OneDrive';
    // the script runs each command by itself; colors match PowerShell
    const cmd = async (text, reply, c = 'g', ms = 330) => {
      text.match(/"[^"]*"|\S+|\s+/g).forEach((w, i) => t.put((i ? '' : '> ') + w, !i ? 'y' : w[0] === '"' || w.startsWith('HKCU') ? 'c' : w[0] === '-' ? 'd' : 'w'));
      t.put('\n'); await wait(ms); if (reply) await t.line(reply, c, 160); };
    t.put('PS E:\\> ', 'd'); await wait(400); for (const ch of '.\\OneDrive-Recovery.ps1') { t.put(ch, 'y'); await wait(45); } await wait(350); t.put('\n\n');
    await t.line('=== Phase 1: Cleanup ===', 'c', 250);
    await cmd('Stop-Process -Name OneDrive -Force'); await cmd('winget uninstall --id Microsoft.OneDrive --silent', 'Successfully uninstalled', 'g', 900);
    await cmd(`Remove-Item "${V}" -Recurse -Force`); await cmd('Remove-Item "$env:PROGRAMDATA\\Microsoft OneDrive" -Recurse -Force'); await cmd(`Remove-Item ${K} -Recurse -Force`);
    await t.line('\n=== Checking what is left ===', 'c', 250);
    await cmd(`Test-Path "${V}"`, 'False'); await cmd(`Test-Path ${K}`, 'False'); await cmd('winget list --id Microsoft.OneDrive', 'No installed package found matching input criteria.', 'g', 700);
    await t.line('\n=== Phase 2: Reinstall ===', 'c', 250); await cmd('winget install --id Microsoft.OneDrive --silent', 'Successfully installed', 'g', 1200); t.end();
  });
  // GS Daily Stats: opens mid-shift with sample numbers. Order: customers, membership, PMs, service, 5 star, quick, func check, combined
  const app = () => start('app', async wait => {
    const A = $('#app'), tap = $('#tap'), adds = [...document.querySelectorAll('.adds span')], nums = [...document.querySelectorAll('.tot b')], roll = $('#roll');
    const n = { star: 1, service: 3, quick: 1, pm: 1 }, show = () => { const c = n.star + n.service + n.quick + n.pm; [c, Math.round(n.pm / c * 100) + '%', n.pm, n.service, n.star, n.quick, 0, n.service + n.quick, 0, n.pm].forEach((v, i) => nums[i].textContent = v); };
    A.classList.remove('sum'); roll.style.transform = ''; show(); $('#cp').textContent = 'Copy report'; adds.forEach(x => x.classList.remove('on'));
    const hit = async el => { const r = el.getBoundingClientRect(), a = A.getBoundingClientRect(), k = a.width / A.offsetWidth || 1; tap.style.transform = `translate(${(r.left + r.width / 2 - a.left) / k}px,${(r.top + r.height / 2 - a.top) / k}px)`; await wait(520); el.classList.add('hit'); try { await wait(170); } finally { el.classList.remove('hit'); } };
    const log = $('#log'), jobs = [[1, 'service'], [2, 'quick'], [0, 'star'], [3, 'pm']]; await wait(400);
    for (const [i] of jobs) { await hit(adds[i]); adds.forEach((x, k) => x.classList.toggle('on', k === i)); await wait(120); await hit(log); log.textContent = '✓ Logged'; await wait(420); log.textContent = '+ Log Activity'; }
    await wait(250); roll.style.transform = `translateY(${-roll.children[1].offsetTop + roll.offsetTop}px)`; await wait(1200);
    for (const [, k] of jobs) { n[k]++; show(); await wait(420); }
    await wait(1100); $('#rep').textContent = `Check out - Kris\n\nCustomers helped: 10\nMembership: 20%\nPMs sold: ${n.pm}\nService tags: ${n.service}\nQuick tags: ${n.quick}\nCombined tags: ${n.service + n.quick}\n5 star pickups: ${n.star}`; A.classList.add('sum'); await wait(1300);
    await hit($('#cp')); $('#cp').textContent = 'Copied!';
  });
  $('#today').textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  $('#p1').onclick = () => { pick = 1; setup(); }; $('#p2').onclick = () => { pick = 2; setup(); };
  // the next project, shown as a made-up example
  const support = () => start('case', async wait => {
    const t = term($('[data-demo=case] .term'), wait);
    await t.line('=== What the customer saw ===', 'c', 200); await t.line('"My file won\'t upload. It just says something went wrong."', 'w', 1100);
    await t.line('\n=== Recreate it ===', 'c', 300); t.put('POST ', 'y'); await t.line('/v1/files', 'w', 700); await t.line('500 Internal Server Error', 'r', 200); await t.line('request_id: 7f3a91', 'd', 900);
    await t.line('\n=== Find it in the logs ===', 'c', 300);
    for (const [a, b, c] of [['14:02:11', 'INFO   7f3a91  upload started', 'd'], ['14:02:11', 'INFO   7f3a91  user signed in: ok', 'd'], ['14:02:12', 'ERROR  7f3a91  storage limit reached', 'r'], ['14:02:12', 'ERROR  7f3a91  returned 500', 'r']]) { t.put(a + '  ', 'd'); await t.line(b, c, 420); }
    await wait(500); await t.line('\n=== What was wrong ===', 'c', 300); await t.line('The account ran out of storage, but the app showed a general error instead of saying so.', 'w', 900);
    await t.line('\n=== What I would tell them ===', 'c', 300); await t.line('"You\'re out of storage. Free up some space and the upload will work. I\'m also reporting the unclear error."', 'g', 0); t.end();
  });
  const all = { setup, net, one, app, case: support };
  document.querySelectorAll('[data-replay]').forEach(b => b.onclick = () => all[b.closest('.tile').dataset.demo]());
  // home server: a network switch on top, then the drives
  return { play: n => all[n] && all[n](), stop: n => { run[n] = (run[n] || 0) + 1; } };
};
