
;/* mod menu. Appended to the bundle so it can use W, fr, od, tr, kv, k$, Wi, L6, Xh, Lf, Ha, Sh, B3, Ze directly */
(() => {
  try {
    if (document.getElementById("dct-mod-root")) return;

    const MAX_CASH = 1e15;
    const SUFFIX = { k: 1e3, m: 1e6, b: 1e9, t: 1e12 };
    const YARD_KINDS = ["cooling", "power", "generator"];

    const parseAmount = (text) => {
      const m = /^\s*(-?\d[\d,_ ]*(?:\.\d+)?)\s*([kmbt])?\s*$/i.exec(String(text));
      if (!m) return null;
      const n = parseFloat(m[1].replace(/[,_ ]/g, "")) * (m[2] ? SUFFIX[m[2].toLowerCase()] : 1);
      return Number.isFinite(n) ? n : null;
    };
    const fmt = (n) => new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(n);

    const btnStyle = "padding:8px;border-radius:8px;border:0;font-weight:700;";
    const inputStyle = "box-sizing:border-box;width:100%;padding:8px;border-radius:8px;border:1px solid #38e0a666;background:#111820;color:#fff;font-size:16px;";
    const title = (text) => `<div style="font-weight:700;margin:10px 0 4px;color:#38e0a6">${text}</div>`;
    const row = (html) => `<div style="display:flex;gap:8px;margin-top:6px">${html}</div>`;
    const button = (id, label, primary) =>
      `<button id="${id}" style="flex:1;${btnStyle}background:${primary ? "#38e0a6" : "#2b3a46"};color:${primary ? "#07090c" : "#fff"}">${label}</button>`;
    const checkbox = (id, label) =>
      `<label style="display:flex;gap:8px;align-items:center;margin-top:6px"><input id="${id}" type="checkbox" style="width:20px;height:20px">${label}</label>`;
    const textbox = (id, placeholder, mode) =>
      `<input id="${id}" type="text"${mode ? ` inputmode="${mode}"` : ""} autocomplete="off" placeholder="${placeholder}" style="margin-top:6px;${inputStyle}">`;

    const root = document.createElement("div");
    root.id = "dct-mod-root";
    root.style.cssText = "position:fixed;left:0;bottom:0;z-index:2147483000;font:14px system-ui,sans-serif;padding:0 0 max(8px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));";
    root.innerHTML =
      `<button id="dct-mod-fab" style="${btnStyle}border-radius:999px;border:1px solid #38e0a6;background:#07090ccc;color:#38e0a6;padding:8px 12px">MOD</button>` +
      `<div id="dct-mod-panel" style="display:none;margin-top:6px;width:280px;max-height:68vh;overflow:auto;padding:12px;border-radius:12px;border:1px solid #38e0a6;background:#07090cf2;color:#e8f1ee">` +
      title("Cash") +
      `<div>Current: <span id="dct-mod-cash">-</span></div>` +
      textbox("dct-mod-amt", "amount, e.g. 5000000 or 5m") +
      row(button("dct-mod-add", "Add", true) + button("dct-mod-set", "Set")) +
      title("Time") +
      textbox("dct-mod-days", "days to skip, e.g. 30", "numeric") +
      row(button("dct-mod-skip", "Skip days", true)) +
      textbox("dct-mod-turbo", "turbo: extra days per second", "numeric") +
      checkbox("dct-mod-turbo-on", "Turbo on (needs game speed running)") +
      title("Place equipment instantly") +
      `<select id="dct-mod-kind" style="${inputStyle}"></select>` +
      textbox("dct-mod-count", "how many, e.g. 10", "numeric") +
      row(button("dct-mod-place", "Place now", true)) +
      row(button("dct-mod-land", "Buy all land (more floor space)")) +
      title("Builds and research") +
      row(button("dct-mod-finish", "Finish all builds now", true)) +
      checkbox("dct-mod-auto-finish", "Auto-finish every build") +
      row(button("dct-mod-maxup", "Max all upgrades", true)) +
      row(button("dct-mod-research", "Unlock all research")) +
      title("Customers and staff") +
      checkbox("dct-mod-rep", "Keep reputation at 100") +
      textbox("dct-mod-lead", "lead multiplier, e.g. 10", "decimal") +
      checkbox("dct-mod-lead-on", "Lock lead multiplier (more customers)") +
      checkbox("dct-mod-morale", "Keep staff morale at 100") +
      `<div id="dct-mod-msg" style="margin-top:10px;min-height:1.2em;font-size:12px;opacity:.9"></div>` +
      `<div style="margin-top:4px;font-size:11px;opacity:.6">Amounts accept k, m, b, t. Add accepts negatives.</div></div>`;
    document.body.appendChild(root);

    const el = (id) => document.getElementById(id);
    const panel = el("dct-mod-panel");
    const msg = el("dct-mod-msg");

    // keep typing in the boxes away from the game's hotkeys
    for (const box of root.querySelectorAll("input[type=text]")) {
      for (const type of ["keydown", "keyup", "keypress"]) box.addEventListener(type, (e) => e.stopPropagation());
    }

    const say = (text) => { msg.textContent = text; };
    const save = () => { try { fr(true); } catch {} };
    const playing = () => {
      const s = W.getState();
      return s.phase === "playing" && s.t ? s : null;
    };
    const showCash = () => {
      const s = playing();
      el("dct-mod-cash").textContent = s ? fmt(s.t.cashEUR) : "no game loaded";
    };
    // run fn on the tycoon state; fn returns the new state, or null to leave it alone
    const update = (fn) => {
      const s = playing();
      if (!s) { say("Start or load a game first."); return false; }
      const t = fn(s.t);
      if (!t || t === s.t) return false;
      W.setState({ t, dirty: true });
      return true;
    };

    // cash
    const changeCash = (mode) => {
      const value = parseAmount(el("dct-mod-amt").value);
      if (value === null) return say("Type a number, e.g. 250000 or 2.5m.");
      update((t) => {
        const target = mode === "add" ? t.cashEUR + value : value;
        const cash = Math.round(Math.min(MAX_CASH, Math.max(-MAX_CASH, target)) * 100) / 100;
        if (!Number.isFinite(cash)) return null;
        say((cash === target ? "Cash is now " : "Capped at ") + fmt(cash));
        return { ...t, cashEUR: cash };
      });
      save();
      showCash();
    };

    // time
    const skipDays = () => {
      const days = Math.floor(parseAmount(el("dct-mod-days").value) ?? 0);
      if (!(days >= 1 && days <= 3650)) return say("Type a number of days from 1 to 3650.");
      if (!playing()) return say("Start or load a game first.");
      let done = 0;
      while (done < days) {
        const s = playing();
        if (!s || s.t.gameOver) break;
        W.getState().tickDay();
        done++;
      }
      save();
      showCash();
      say("Skipped " + done + " day(s).");
    };
    const turboStep = () => {
      if (!el("dct-mod-turbo-on").checked) return;
      const rate = Math.floor(parseAmount(el("dct-mod-turbo").value) ?? 0);
      const s = playing();
      if (!s || s.speed <= 0 || s.t.gameOver || !(rate >= 1 && rate <= 60)) return;
      const steps = Math.max(1, Math.round(rate / 4));
      for (let i = 0; i < steps; i++) {
        const cur = playing();
        if (!cur || cur.t.gameOver) break;
        W.getState().tickDay();
      }
    };

    // builds and research
    // returns a copy of obj with every unfinished timer completed; count.n says how many
    const completeTimers = (obj, count) => {
      if (Array.isArray(obj)) return obj.map((x) => completeTimers(x, count));
      if (!obj || typeof obj !== "object") return obj;
      const out = {};
      for (const key in obj) out[key] = completeTimers(obj[key], count);
      if (Number.isFinite(out.totalMs) && Number.isFinite(out.doneMs) && out.doneMs < out.totalMs) {
        out.doneMs = out.totalMs;
        count.n++;
      }
      return out;
    };
    const finishBuilds = () => {
      const count = { n: 0 };
      const changed = update((t) => {
        const next = completeTimers(t, count);
        return count.n ? next : null;
      });
      if (playing()) say(changed ? `Finished ${count.n} timer(s). They complete on the next game tick.` : "Nothing in progress.");
      save();
    };
    const unlockResearch = () => {
      const ids = od.map((r) => r.id);
      const changed = update((t) => {
        const r = t.ext.research;
        return { ...t, ext: { ...t.ext, research: { ...r, done: [...new Set([...r.done, ...ids])], current: null } } };
      });
      if (changed) say(`Unlocked ${ids.length} research items.`);
      save();
    };

    // upgrades, limited to the level cap the game allows for this save
    const maxUpgrades = () => {
      const stats = { rooms: 0, equipment: 0, held: 0, staff: 0, busy: 0 };
      let cap = 0;
      try {
        const changed = update((t) => {
          cap = Xh(t);
          const rooms = t.rooms.map((r) => {
            if (r.level >= cap) return r;
            if (r.build) { stats.busy++; return r; }
            stats.rooms++;
            return { ...r, level: cap };
          });
          const elements = t.elements.map((e) => {
            if (e.level >= cap) return e;
            if (e.build || e.failure) { stats.busy++; return e; }
            let level = e.level;
            while (level < cap) {
              const density = e.kind === "rack" ? Lf(e.variant, e.style, level + 1) : 0;
              if (density) {
                const zone = Sh(t, e.x, e.y);
                if (!zone || Ha(t.finishes, zone.id, "containment") < density) { stats.held++; break; }
              }
              level++;
            }
            if (level === e.level) return e;
            stats.equipment++;
            return { ...e, level };
          });
          const staff = t.ext.staff;
          const employees = staff.employees.map((emp) => {
            let next = emp;
            while (next.level < Ze.maxLevel) next = B3(next);
            if (next !== emp) stats.staff++;
            return next;
          });
          if (!(stats.rooms || stats.equipment || stats.staff)) return null;
          return { ...t, rooms, elements, ext: { ...t.ext, staff: { ...staff, employees } } };
        });
        if (!playing()) return;
        const skipped = stats.busy ? ` ${stats.busy} busy item(s) skipped, finish builds and press again.` : "";
        if (changed) {
          const held = stats.held ? ` ${stats.held} rack(s) held back by cooling density.` : "";
          say(`Max level ${cap}: ${stats.rooms} room(s), ${stats.equipment} equipment, ${stats.staff} staff.${held}${skipped}`);
        } else {
          say("Nothing to upgrade." + skipped);
        }
      } catch (err) {
        say("Max upgrade failed: " + err.message);
        console.error(err);
      }
      save();
      showCash();
    };

    // placing equipment
    const styles = [...new Set(od.flatMap((r) => (r.unlocks || []).filter((u) => u.kind === "unlockVariant").map((u) => u.variant)))];
    const choices = [
      ["rack:web", "Web rack"], ["rack:storage", "Storage rack"], ["rack:gpu", "GPU rack"],
      ...styles.map((s) => ["rack:" + s, "Rack style: " + s]),
      ["network", "Network gear"], ["security", "Security"],
      ["cooling", "Cooling (yard)"], ["power", "Power (yard)"], ["generator", "Generator (yard)"],
    ];
    el("dct-mod-kind").innerHTML = choices.map(([value, label]) => `<option value="${value}">${label}</option>`).join("");

    const placeEquipment = () => {
      const [kind, sub] = el("dct-mod-kind").value.split(":");
      const count = Math.floor(parseAmount(el("dct-mod-count").value) ?? 0);
      if (!(count >= 1 && count <= 500)) return say("Type a count from 1 to 500.");
      if (!playing()) return say("Start or load a game first.");
      const label = el("dct-mod-kind").selectedOptions[0].textContent;
      const baseVariant = sub === "web" || sub === "storage" || sub === "gpu";
      const options = kind === "rack" ? (baseVariant ? { variant: sub } : { style: sub }) : {};
      if (kind === "rack" && !baseVariant && !L6(playing().t.ext, sub)) {
        return say(`Style ${sub} is locked. Press Unlock all research first.`);
      }
      let placed = 0;
      let stopReason = "";
      try {
        while (placed < count) {
          const t = playing().t;
          const variant = kind === "rack" ? (baseVariant ? sub : sub === "edge" ? "web" : "gpu") : undefined;
          const style = kind === "rack" && !baseVariant ? sub : undefined;
          if (kv(kind, variant, style, t) > t.cashEUR) { stopReason = "not enough cash"; break; }

          let id = null;
          if (YARD_KINDS.includes(kind)) {
            const slot = tr(t).find((s) => !s.locked && !s.objectId);
            if (!slot) { stopReason = "no free yard slot"; break; }
            id = W.getState().place(kind, slot.x, slot.y, options);
          } else {
            let spot = null;
            for (let y = 0; y < t.rows && !spot; y++) {
              for (let x = 0; x < t.cols; x++) {
                if (k$(t, kind, x, y)) { spot = [x, y]; break; }
              }
            }
            if (!spot) { stopReason = "no free spot"; break; }
            id = W.getState().place(kind, spot[0], spot[1], options);
          }
          if (!id) { stopReason = "the game refused the placement"; break; }

          const placedEl = playing().t.elements.find((e) => e.id === id);
          if (placedEl && placedEl.build && placedEl.build.job) W.getState().rushJob(placedEl.build.job);
          placed++;
        }
      } catch (err) {
        stopReason = "error: " + err.message;
        console.error(err);
      }
      save();
      showCash();
      say(`Placed ${placed} x ${label}` + (stopReason ? ` (stopped: ${stopReason})` : "."));
    };

    const buyAllLand = () => {
      if (!playing()) return say("Start or load a game first.");
      let bought = 0;
      let note = "";
      try {
        for (let pass = 0; pass < 30; pass++) {
          const unowned = playing().t.zones.filter((z) => !z.owned);
          if (!unowned.length) break;
          let progress = false;
          for (const zone of unowned) {
            if (!W.getState().buyZone(zone.id)) continue;
            progress = true;
            bought++;
            for (const job of playing().t.jobs.filter((j) => j.doneMs < j.totalMs)) W.getState().rushJob(job.id);
          }
          if (!progress) { note = " The game refused the rest (cash or rules)."; break; }
        }
      } catch (err) {
        note = " error: " + err.message;
        console.error(err);
      }
      save();
      showCash();
      const s = playing();
      say(`Bought ${bought} zone(s), ${s ? s.t.zones.filter((z) => !z.owned).length : 0} left.${note}`);
    };

    // locks that re-apply every 400 ms
    const keepLocks = () => {
      const s = playing();
      if (!s) return;
      let t = s.t;
      if (el("dct-mod-auto-finish").checked) {
        const count = { n: 0 };
        const next = completeTimers(t, count);
        if (count.n) t = next;
      }
      if (el("dct-mod-rep").checked && t.reputation < 100) t = { ...t, reputation: 100 };
      const lead = parseAmount(el("dct-mod-lead").value);
      if (el("dct-mod-lead-on").checked && lead !== null && lead > 0 && lead <= 1000 && t.mods.leadMult !== lead) {
        t = { ...t, mods: { ...t.mods, leadMult: lead } };
      }
      if (el("dct-mod-morale").checked) {
        const staff = t.ext.staff;
        if (staff.employees.some((e) => e.morale < 100)) {
          const employees = staff.employees.map((e) => (e.morale < 100 ? { ...e, morale: 100 } : e));
          t = { ...t, ext: { ...t.ext, staff: { ...staff, employees } } };
        }
      }
      if (t !== s.t) W.setState({ t, dirty: true });
    };

    el("dct-mod-fab").onclick = () => {
      panel.style.display = panel.style.display === "none" ? "block" : "none";
      showCash();
    };
    el("dct-mod-add").onclick = () => changeCash("add");
    el("dct-mod-set").onclick = () => changeCash("set");
    el("dct-mod-skip").onclick = skipDays;
    el("dct-mod-place").onclick = placeEquipment;
    el("dct-mod-land").onclick = buyAllLand;
    el("dct-mod-finish").onclick = finishBuilds;
    el("dct-mod-maxup").onclick = maxUpgrades;
    el("dct-mod-research").onclick = unlockResearch;

    setInterval(turboStep, 250);
    setInterval(keepLocks, 400);
    setInterval(() => { if (panel.style.display !== "none") showCash(); }, 500);
  } catch (err) {
    console.error("mod menu failed to start", err);
  }
})();
