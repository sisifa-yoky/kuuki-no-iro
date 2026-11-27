
import {
  db, auth, ref, set, update, push, remove,
  onValue, onDisconnect, signInAnonymously, signOut
} from "./firebase.js";

const base = "frequency";
let userRef = null;
let listener = null;

const levels = [20, 40, 60, 80, 100];

function today() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date());

  const get = t => parts.find(p => p.type === t).value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

function currentColor() {
  return document.getElementById("color").value;
}

function currentName() {
  return document.getElementById("colorName").value.trim() || "無題";
}

function currentIntensity() {
  return levels[Number(document.getElementById("intensity").value) - 1];
}

async function history(color, name, intensity) {
  const hour = Number(new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Tokyo",
    hour: "2-digit",
    hourCycle: "h23"
  }).format(new Date()));

  await set(push(ref(db, `${base}/history/${today()}/events`)), {
    uid: auth.currentUser.uid,
    color,
    name,
    intensity,
    hour,
    timestamp: Date.now()
  });
}

function draw(users) {
  document.getElementById("participantCount").textContent =
    `${Object.keys(users).length} PEOPLE`;

  const layers = Object.entries(users).map(([uid, user]) => {
    if (!/^#[0-9a-fA-F]{6}$/.test(user.color)) return null;

    const r = parseInt(user.color.slice(1, 3), 16);
    const g = parseInt(user.color.slice(3, 5), 16);
    const b = parseInt(user.color.slice(5, 7), 16);

    let hash = 0;
    for (let i = 0; i < uid.length; i++) {
      hash = (hash * 31 + uid.charCodeAt(i)) | 0;
    }

    const x = 10 + Math.abs(hash % 80);
    const y = 10 + Math.abs((hash >> 4) % 80);
    const size = 25 + user.intensity * 0.65;
    const opacity = 0.15 + user.intensity / 160;

    return `radial-gradient(ellipse ${size}% ${size * 0.8}% at ${x}% ${y}%, rgba(${r},${g},${b},${opacity}), transparent 72%)`;
  }).filter(Boolean);

  document.getElementById("field").style.backgroundImage = [
    ...layers,
    "radial-gradient(ellipse at center, #24243a, #10111b)"
  ].join(",");
}

export async function join() {
  try {
    const account = await signInAnonymously(auth);
    userRef = ref(db, `${base}/live/participants/${account.user.uid}`);

    await onDisconnect(userRef).remove();

    const color = currentColor();
    const name = currentName();
    const intensity = currentIntensity();

    await set(userRef, {
      color,
      name,
      intensity,
      joinedAt: Date.now(),
      updatedAt: Date.now()
    });

    await history(color, name, intensity);

    listener = onValue(
      ref(db, `${base}/live/participants`),
      snapshot => draw(snapshot.val() || {})
    );

    return true;

  } catch (error) {
    console.error("Join failed:", error);
    return false;
  }
}

export async function changeColor() {
  if (!userRef) return;

  const color = currentColor();
  const name = currentName();
  const intensity = currentIntensity();

  try {
    await update(userRef, {
      color,
      name,
      intensity,
      updatedAt: Date.now()
    });

    await history(color, name, intensity);

  } catch (error) {
    console.error("Colour update failed:", error);
  }
}

export async function leave() {
  if (!userRef) return false;

  try {
    if (listener) listener();

    await remove(userRef);
    await signOut(auth);

    userRef = null;
    listener = null;

    return true;

  } catch (error) {
    console.error("Leave failed:", error);
    return false;
  }
}
