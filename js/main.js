
import { join, changeColor, leave } from "./room.js";
import { buildArchive } from "./archive.js";

let joined = false;

const pages = ["entry", "room", "archive"];

function showPage(id) {
  pages.forEach(page => {
    document.getElementById(page).classList.toggle("active", page === id);
  });
}

function openArchive() {
  showPage("archive");
  buildArchive();
}

function selectTheme(button) {
  document.querySelectorAll(".theme").forEach(item => {
    item.classList.remove("selected");
  });

  button.classList.add("selected");

  const color = button.dataset.color;
  const name = button.dataset.name;

  document.getElementById("color").value = color;
  document.getElementById("colorName").value = name;

  if (joined) changeColor();
}

document.querySelectorAll(".theme").forEach(button => {
  button.addEventListener("click", () => selectTheme(button));
});

document.getElementById("color").addEventListener("input", () => {
  document.querySelectorAll(".theme").forEach(item => {
    item.classList.remove("selected");
  });
});

document.getElementById("addColor").addEventListener("click", () => {
  const color = document.getElementById("color").value;
  const name = document.getElementById("colorName").value.trim() || "無題";

  const button = document.createElement("button");
  button.className = "theme";
  button.dataset.color = color;
  button.dataset.name = name;
  button.style.setProperty("--swatch", color);
  button.textContent = name;

  button.addEventListener("click", () => selectTheme(button));

  document.getElementById("themes").appendChild(button);
  selectTheme(button);
});

document.getElementById("enter").addEventListener("click", async () => {
  const button = document.getElementById("enter");
  button.disabled = true;
  button.textContent = "入室中...";

  try {
    await join();
    joined = true;
    showPage("room");
  } catch (error) {
    console.error(error);
    alert("入室できませんでした。もう一度試してください。");
  } finally {
    button.disabled = false;
    button.textContent = "部屋に入る ↗";
  }
});

document.getElementById("leave").addEventListener("click", async () => {
  await leave();
  joined = false;
  showPage("entry");
});

document.getElementById("intensity").addEventListener("input", event => {
  const labels = ["とても静か", "静か", "ふつう", "強い", "とても強い"];
  document.getElementById("emotionLabel").textContent =
    labels[Number(event.target.value) - 1];
});

document.getElementById("intensity").addEventListener("change", () => {
  if (joined) changeColor();
});

document.getElementById("homeNav").addEventListener("click", event => {
  event.preventDefault();
  showPage("entry");
});

document.getElementById("roomNav").addEventListener("click", () => {
  if (joined) showPage("room");
  else document.getElementById("enter").click();
});

document.getElementById("archiveNav").addEventListener("click", openArchive);
