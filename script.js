(() => {
  "use strict";
  const TARGET = 66795;
  const STORAGE_KEY = "savings-challenge-2027-v1";
  const numberBn = n => new Intl.NumberFormat("bn-BD").format(n);
  const money = n => "৳" + numberBn(n);
  const daysEl = document.getElementById("days");
  const notice = document.getElementById("notice");
  let saved = new Set();
  let pendingDay = null;
  let pendingClicks = 0;

  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (Array.isArray(raw)) saved = new Set(raw.filter(n => Number.isInteger(n) && n >= 1 && n <= 365));
  } catch (_) {}

  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...saved].sort((a,b)=>a-b))); }
    catch (_) { notice.textContent = "এই ব্রাউজারে সেভ করা যাচ্ছে না।"; }
  }

  function updateDashboard() {
    const total = [...saved].reduce((sum, day) => sum + day, 0);
    const count = saved.size;
    document.getElementById("total").textContent = money(total);
    document.getElementById("remaining").textContent = money(TARGET - total);
    document.getElementById("completed").textContent = `${numberBn(count)} / ৩৬৫`;
    document.getElementById("percent").textContent = `${(count / 365 * 100).toFixed(1)}%`;
    document.getElementById("progress").style.width = `${count / 365 * 100}%`;
    document.getElementById("days-left").textContent = `বাকি ${numberBn(365-count)} দিন`;
  }

  function renderDays() {
    const fragment = document.createDocumentFragment();
    for (let day = 1; day <= 365; day++) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "day" + (saved.has(day) ? " saved" : "");
      button.dataset.day = String(day);
      button.setAttribute("aria-label", `দিন ${day}, ${day} টাকা${saved.has(day) ? ", জমা হয়েছে" : ""}`);
      const number = document.createElement("span");
      number.className = "day-number";
      number.textContent = `দিন ${numberBn(day)}`;
      const amount = document.createElement("span");
      amount.className = "day-amount";
      amount.textContent = saved.has(day) ? "❌" : money(day);
      button.append(number, amount);
      fragment.appendChild(button);
    }
    daysEl.replaceChildren(fragment);
  }

  function handleDayClick(day) {
    if (!saved.has(day)) {
      saved.add(day);
      pendingDay = null;
      pendingClicks = 0;
      notice.textContent = `দিন ${numberBn(day)} সম্পন্ন! ${money(day)} মোট সঞ্চয়ে যোগ হয়েছে।`;
      persist(); renderDays(); updateDashboard();
      return;
    }

    if (pendingDay !== day) {
      pendingDay = day;
      pendingClicks = 1;
    } else {
      pendingClicks += 1;
    }

    if (pendingClicks >= 3) {
      saved.delete(day);
      pendingDay = null;
      pendingClicks = 0;
      notice.textContent = `দিন ${numberBn(day)}-এর মার্ক তুলে দেওয়া হয়েছে। ${money(day)} মোট জমা থেকে বাদ গেছে।`;
      persist(); renderDays(); updateDashboard();
    } else {
      const left = 3 - pendingClicks;
      notice.textContent = `দিন ${numberBn(day)} আনমার্ক করতে আরও ${numberBn(left)} বার একই ঘরে চাপ দাও। অন্য দিনের ঘরে চাপলে কাউন্ট রিসেট হবে।`;
      renderDays();
      const current = daysEl.querySelector(`[data-day="${day}"]`);
      if (current) current.classList.add("pending");
    }
  }

  daysEl.addEventListener("click", event => {
    const button = event.target.closest("button[data-day]");
    if (!button) return;
    handleDayClick(Number(button.dataset.day));
  });

  document.getElementById("reset").addEventListener("click", () => {
    if (!confirm("সব ৩৬৫ দিনের সঞ্চয়ের মার্ক মুছে ফেলতে চাও?")) return;
    saved.clear(); pendingDay = null; pendingClicks = 0;
    persist(); renderDays(); updateDashboard();
    notice.textContent = "সব মার্ক রিসেট করা হয়েছে।";
  });

  renderDays();
  updateDashboard();
})();
