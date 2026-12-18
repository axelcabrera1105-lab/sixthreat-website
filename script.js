// SIXTHREAT website settings
// Replace the Discord URL below with your real server invite.
const DISCORD_INVITE = "https://discord.com/";

const menuToggle = document.getElementById("menuToggle");
const nav = document.querySelector(".desktop-nav");
menuToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));

document.getElementById("discordLink").href = DISCORD_INVITE;
document.getElementById("year").textContent = new Date().getFullYear();


// Discord member sync: the bot token stays on Netlify, never in this file.
const memberGrid = document.getElementById("memberGrid");
const memberCount = document.getElementById("memberCount");
const memberSyncNote = document.getElementById("memberSyncNote");
function escapeHtml(value) { return String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", "\"":"&quot;", "'":"&#39;"})[char]); }
function renderDiscordMembers(members) {
  if (!Array.isArray(members) || members.length === 0) { memberGrid.innerHTML = '<p class="members-error">NO MEMBERS FOUND IN THE DISCORD SERVER.</p>'; memberCount.textContent = "00 MEMBERS"; return; }
  memberCount.textContent = `${String(members.length).padStart(2, "0")} MEMBERS`;
  memberGrid.innerHTML = members.map((member, index) => {
    const name=escapeHtml(member.displayName || member.username || "Discord Member"); const username=escapeHtml(member.username || ""); const role=escapeHtml(member.role || "MEMBER"); const avatar=escapeHtml(member.avatarUrl || ""); const number=String(index+1).padStart(2,"0");
    return `<article class="member-card"><div class="member-photo discord-photo"><img src="${avatar}" alt="${name} Discord avatar" loading="lazy" onerror="this.style.display='none'"><b>${number}</b></div><div class="member-info"><span>${role}</span><h3>${name}</h3><small class="discord-tag">@${username}</small></div></article>`;
  }).join("");
}
async function loadDiscordMembers() {
  try { const response=await fetch("/.netlify/functions/members", {headers:{"Accept":"application/json"}, cache:"no-store"}); if(!response.ok) throw new Error(`Sync service returned ${response.status}`); const data=await response.json(); renderDiscordMembers(data.members); memberSyncNote.textContent="LIVE MEMBER DATA FROM THE SIXTHREAT DISCORD SERVER · REFRESHES PERIODICALLY."; }
  catch(error) { console.error("Discord member sync failed:",error); memberGrid.innerHTML='<p class="members-error">DISCORD SYNC IS NOT CONFIGURED YET. PLEASE CHECK THE NETLIFY FUNCTION AND BOT SETTINGS.</p>'; memberCount.textContent="SYNC PENDING"; memberSyncNote.textContent="DISCORD MEMBER SYNC SETUP IN PROGRESS."; }
}
loadDiscordMembers();
setInterval(loadDiscordMembers, 5 * 60 * 1000);

const audio = document.getElementById("audio");
const upload = document.getElementById("audioUpload");
const uploadBtn = document.getElementById("uploadBtn");
const playBtn = document.getElementById("playBtn");
const seekBar = document.getElementById("seekBar");
const title = document.getElementById("trackTitle");
const status = document.getElementById("trackStatus");
const current = document.getElementById("currentTime");
const duration = document.getElementById("duration");
const player = document.getElementById("musicPlayer");
const toggle = document.getElementById("playerToggle");
let objectUrl = null;

function timeString(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
}
uploadBtn.addEventListener("click", () => upload.click());
upload.addEventListener("change", () => {
  const file = upload.files && upload.files[0];
  if (!file) return;
  if (!file.type.startsWith("audio/")) {
    status.textContent = "PLEASE SELECT AN AUDIO FILE";
    return;
  }
  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = URL.createObjectURL(file);
  audio.src = objectUrl;
  title.textContent = file.name.replace(/\.[^/.]+$/, "").toUpperCase();
  status.textContent = "READY TO PLAY";
  audio.load();
  audio.play().then(() => {
    playBtn.textContent = "Ⅱ";
    status.textContent = "NOW PLAYING";
  }).catch(() => {
    playBtn.textContent = "▶";
    status.textContent = "PRESS PLAY TO START";
  });
});
playBtn.addEventListener("click", () => {
  if (!audio.src) {
    upload.click();
    return;
  }
  if (audio.paused) {
    audio.play().then(() => { playBtn.textContent = "Ⅱ"; status.textContent = "NOW PLAYING"; }).catch(() => {});
  } else {
    audio.pause();
    playBtn.textContent = "▶";
    status.textContent = "PAUSED";
  }
});
audio.addEventListener("loadedmetadata", () => { duration.textContent = timeString(audio.duration); });
audio.addEventListener("timeupdate", () => {
  current.textContent = timeString(audio.currentTime);
  seekBar.value = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
});
seekBar.addEventListener("input", () => {
  if (audio.duration) audio.currentTime = (Number(seekBar.value) / 100) * audio.duration;
});
audio.addEventListener("ended", () => {
  playBtn.textContent = "▶";
  status.textContent = "TRACK FINISHED";
});
toggle.addEventListener("click", () => {
  player.classList.toggle("minimized");
  toggle.textContent = player.classList.contains("minimized") ? "+" : "−";
});
