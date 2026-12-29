import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import config from "./firebase-config.js";
import universities from "./universities.js";

const $ = (id) => document.getElementById(id);
const say = (text) => ($("msg").textContent = text);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const allowed = (d) => universities.some((u) => d === u || d.endsWith("." + u));
let clicked = false;

// Full-screen result with three animated steps
async function show(ok, email) {
  const box = $("verify");
  box.className = "";
  $("v-title").textContent = "Checking your email";
  $("v-text").textContent = email;
  if (!box.open) box.showModal();
  const steps = box.querySelectorAll("li");
  steps.forEach((li) => (li.className = ""));
  for (let i = 0; i < 3; i++) {
    steps[i].className = "now";
    await wait(650);
    steps[i].className = i === 2 && !ok ? "bad" : "done";
    if (i === 1 && !ok) { steps[2].className = "bad"; break; }
  }
  box.className = ok ? "ok" : "no";
  $("v-title").textContent = ok ? "Email confirmed" : "Not on our list yet";
  $("v-text").textContent = ok ? email : email + " is not from a listed university. You can still browse all perks.";
}

if (config.apiKey === "PASTE_HERE") {
  say("Add your Firebase values in firebase-config.js to turn on sign-in.");
} else {
  const auth = getAuth(initializeApp(config));
  const google = new GoogleAuthProvider();
  google.setCustomParameters({ prompt: "select_account" });
  $("signin").disabled = false;
  say("Use your university Google account.");

  $("signin").onclick = () => {
    clicked = true;
    signInWithPopup(auth, google).catch(() =>
      say("Sign-in did not finish. Allow pop-ups and use Chrome or Safari."));
  };
  $("signout").onclick = () => signOut(auth).then(() => say("Signed out."));

  onAuthStateChanged(auth, async (user) => {
    $("signin").hidden = !!user;
    $("signout").hidden = !user;
    if (!user) return;
    const domain = (user.email || "").split("@")[1]?.toLowerCase() || "";
    const ok = user.emailVerified && allowed(domain);
    $("check").classList.toggle("confirmed", ok);
    if (ok) say("✓ Confirmed: " + user.email);
    if (clicked) await show(ok, user.email);
    clicked = false;
    if (!ok) {
      // remove the rejected account so its email is not kept
      await user.delete().catch(() => signOut(auth));
      say("That email is not on our university list yet. You can still browse the perks.");
    }
  });
}
