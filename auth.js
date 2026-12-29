import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import config from "./firebase-config.js";
import universities from "./universities.js";

const $ = (id) => document.getElementById(id);
const say = (text) => ($("msg").textContent = text);

if (config.apiKey === "PASTE_HERE") {
  say("Add your Firebase values in firebase-config.js to turn on sign-in.");
} else {
  const auth = getAuth(initializeApp(config));
  const google = new GoogleAuthProvider();
  google.setCustomParameters({ prompt: "select_account" });
  $("signin").disabled = false;
  say("Use your university Google account.");

  $("signin").onclick = () =>
    signInWithPopup(auth, google).catch(() =>
      say("Sign-in did not finish. Allow pop-ups and use Chrome or Safari."));
  $("signout").onclick = () => signOut(auth).then(() => say("Signed out."));

  onAuthStateChanged(auth, async (user) => {
    $("signin").hidden = !!user;
    $("signout").hidden = !user;
    if (!user) return;
    const domain = (user.email || "").split("@")[1]?.toLowerCase();
    if (user.emailVerified && universities.includes(domain)) {
      say("University email confirmed: " + domain);
      window.ripple?.($("signout"));
    } else {
      // remove the rejected account so its email is not kept
      await user.delete().catch(() => signOut(auth));
      say("This account is not on our university list yet. You can still browse the perks.");
    }
  });
}
