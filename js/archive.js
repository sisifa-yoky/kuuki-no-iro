
import { db, ref, onValue } from "./firebase.js";

let listener = null;

function dateKey(date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);

  const get = t => parts.find(p => p.type === t).value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

function draw(events) {
  const list = Object.values(events);
  const hours = {};
  const colours = {};

  list.forEach(e => {
    hours[e.hour] = (hours[e.hour] || 0) + 1;

    const key = `${e.color}|${e.name || "無題"}`;
    colours[key] = (colours[key] || 0) + 1;
  });

  document.getElementById("archiveCount").textContent =
    `${list.length} CONTRIBUTIONS`;

  const swatches = document.getElementById("swatches");
  swatches.replaceChildren();

  Object.entries(colours).forEach(([key, count]) => {
    const [color, name] = key.split("|");

    if (!/^#[0-9a-fA-F]{6}$/.test(color)) return;

    const item = document.createElement("div");
    item.className = "swatch-item";

    const dot = document.createElement("span");
    dot.className = "swatch";
    dot.style.background = color;

    const label = document.createElement("span");
    label.textContent = `${name} · ${count}`;

    item.append(dot, label);
    swatches.appendChild(item);
  });

  const container = document.getElementById("hours");
  container.replaceChildren();

  const max = Math.max(1, ...Object.values(hours));

  Object.keys(hours).sort((a,b) => Number(a)-Number(b))
    .forEach(hour => {
      const row = document.createElement("div");
      row.className = "hour";

      const label = document.createElement("span");
      label.textContent = `${String(hour).padStart(2,"0")}:00`;

      const bar = document.createElement("div");
      bar.className = "bar";
      bar.style.width = `${hours[hour] / max * 100}%`;

      const count = document.createElement("span");
      count.textContent = `${hours[hour]}`;

      row.append(label, bar, count);
      container.appendChild(row);
    });
}

function load(date, button) {
  if (listener) listener();

  document.querySelectorAll("#dates button")
    .forEach(b => b.classList.remove("selected"));

  button.classList.add("selected");
  document.getElementById("dateTitle").textContent = date;
  document.getElementById("archiveCount").textContent = "LOADING...";

  listener = onValue(
    ref(db, `frequency/history/${date}/events`),
    snapshot => draw(snapshot.val() || {})
  );
}

export function buildArchive() {
  const container = document.getElementById("dates");
  container.replaceChildren();

  for (let i = 0; i < 30; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);

    const key = dateKey(date);
    const button = document.createElement("button");

    button.textContent = key;
    button.onclick = () => load(key, button);
    container.appendChild(button);

    if (i === 0) load(key, button);
  }
}
