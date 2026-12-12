import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  doc,
  getDoc,
  getFirestore,
  serverTimestamp,
  setDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBc7bW9eigN8FDOqXXLWoDA9K8VEENHX9Y",
  authDomain: "muath-islamic-app.firebaseapp.com",
  projectId: "muath-islamic-app",
  storageBucket: "muath-islamic-app.firebasestorage.app",
  messagingSenderId: "768417901788",
  appId: "1:768417901788:web:b87482edaaddfb03eb1819"
};

const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const database = getFirestore(firebaseApp);
const syncedKeyPattern = /^(quran-theme|quran-bookmarks|quran-last-surah|muath-tasbeeh|muath-tasks-\d{4}-\d{2}-\d{2})$/;
const ageRanges = new Set(["13-17", "18-24", "25-34", "35-49", "50-plus"]);

const authGate = document.getElementById("authGate");
const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");
const authMessage = document.getElementById("authMessage");
const retrySyncButton = document.getElementById("retrySyncButton");
const toggleAuthModeButton = document.getElementById("toggleAuthMode");
const accountCard = document.getElementById("accountCard");
const syncStatus = document.getElementById("syncStatus");
let registrationPending = false;
let syncReady = false;
let syncTimer;
let syncInFlight = Promise.resolve();

function isSyncedKey(key) {
  return syncedKeyPattern.test(key);
}

function readLocalAppData() {
  return Object.keys(localStorage).reduce((data, key) => {
    if (isSyncedKey(key)) data[key] = localStorage.getItem(key);
    return data;
  }, {});
}

function setAuthMessage(message) {
  authMessage.textContent = message;
}

function friendlyAuthError(error) {
  const messages = {
    "auth/email-already-in-use": "هذا البريد مسجّل بالفعل. سجّل الدخول بدلًا من إنشاء حساب جديد.",
    "auth/invalid-email": "تحقق من كتابة البريد الإلكتروني بصورة صحيحة.",
    "auth/invalid-credential": "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
    "auth/weak-password": "اختر كلمة مرور أقوى لا تقل عن 8 أحرف.",
    "auth/network-request-failed": "تعذر الاتصال. تحقق من الإنترنت ثم حاول مرة أخرى."
  };
  return messages[error.code] || "تعذر إكمال العملية. حاول مرة أخرى بعد قليل.";
}

function showAuthMode(mode) {
  const isRegistering = mode === "register";
  registerForm.hidden = !isRegistering;
  loginForm.hidden = isRegistering;
  toggleAuthModeButton.hidden = false;
  document.getElementById("signOutFromGate").hidden = true;
  toggleAuthModeButton.textContent = isRegistering ? "لديك حساب؟ سجّل الدخول" : "ليس لديك حساب؟ أنشئ حسابًا";
  setAuthMessage("");
  retrySyncButton.hidden = true;
}

function clearSyncedLocalData() {
  Object.keys(localStorage).filter(isSyncedKey).forEach(key => localStorage.removeItem(key));
}

function setSyncMessage(message) {
  syncStatus.textContent = message;
}

function saveRemoteState() {
  const user = auth.currentUser;
  if (!user || !syncReady) return Promise.resolve();

  const userId = user.uid;
  const appData = readLocalAppData();
  syncInFlight = syncInFlight.catch(() => {}).then(async () => {
    if (auth.currentUser?.uid !== userId) return;
    await setDoc(doc(database, "users", userId), {
      appData,
      updatedAt: serverTimestamp()
    }, { merge: true });
  });
  return syncInFlight;
}

function scheduleSync() {
  if (!syncReady || !auth.currentUser) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    saveRemoteState().then(() => setSyncMessage("تمت مزامنة بياناتك"))
      .catch(error => {
        console.error("Muath account sync failed", error);
        setSyncMessage("تعذرت المزامنة الآن؛ بياناتك ما زالت محفوظة على هذا الجهاز.");
      });
  }, 500);
}

async function handleAuthenticatedUser(user) {
  if (!user) {
    syncReady = false;
    accountCard.hidden = true;
    authGate.hidden = false;
    document.body.classList.add("auth-locked");
    document.documentElement.classList.remove("auth-pending");
    showAuthMode("register");
    return;
  }

  syncReady = false;
  authGate.hidden = false;
  registerForm.hidden = true;
  loginForm.hidden = true;
  toggleAuthModeButton.hidden = true;
  retrySyncButton.hidden = true;
  setAuthMessage("جارٍ تحميل ملفك ومزامنة بياناتك...");
  document.getElementById("signOutFromGate").hidden = true;
  document.body.classList.add("auth-locked");

  try {
    const storedOwner = localStorage.getItem("muath-local-owner");
    if (storedOwner && storedOwner !== user.uid) clearSyncedLocalData();
    localStorage.setItem("muath-local-owner", user.uid);

    const userRef = doc(database, "users", user.uid);
    const snapshot = await getDoc(userRef);
    if (auth.currentUser?.uid !== user.uid) return;
    const remote = snapshot.exists() ? snapshot.data() : {};
    const remoteAppData = remote.appData && typeof remote.appData === "object" ? remote.appData : {};
    const localAppData = readLocalAppData();
    const mergedAppData = { ...localAppData };

    Object.entries(remoteAppData).forEach(([key, value]) => {
      if (isSyncedKey(key) && typeof value === "string") mergedAppData[key] = value;
    });
    Object.entries(mergedAppData).forEach(([key, value]) => {
      if (isSyncedKey(key) && typeof value === "string") localStorage.setItem(key, value);
    });

    const storedProfile = remote.profile && typeof remote.profile === "object" ? remote.profile : {};
    const profileName = typeof storedProfile.name === "string" && storedProfile.name.trim()
      ? storedProfile.name.trim().slice(0, 60)
      : (user.displayName || user.email?.split("@")[0] || "مُعاذ").trim().slice(0, 60);
    const profileAge = ageRanges.has(storedProfile.ageRange) ? storedProfile.ageRange : "";

    await setDoc(userRef, {
      profile: { name: profileName, ageRange: profileAge },
      appData: mergedAppData,
      updatedAt: serverTimestamp()
    }, { merge: true });
    if (auth.currentUser?.uid !== user.uid) return;

    document.getElementById("accountDisplayName").textContent = profileName;
    document.getElementById("accountEmail").textContent = user.email || "";
    setSyncMessage("تمت مزامنة بياناتك");
    accountCard.hidden = false;
    syncReady = true;
    authGate.hidden = true;
    document.body.classList.remove("auth-locked");
    document.documentElement.classList.remove("auth-pending");
    window.dispatchEvent(new Event("muath:remote-restore"));
  } catch (error) {
    console.error("Muath account data could not be loaded", error);
    setAuthMessage("تعذر تحميل بيانات الحساب. تحقق من اتصال الإنترنت وإعدادات Firebase ثم أعد المحاولة.");
    retrySyncButton.hidden = false;
    toggleAuthModeButton.hidden = true;
    document.getElementById("signOutFromGate").hidden = false;
    document.documentElement.classList.remove("auth-pending");
  }
}

registerForm.addEventListener("submit", async event => {
  event.preventDefault();
  const name = document.getElementById("registerName").value.trim();
  const email = document.getElementById("registerEmail").value.trim();
  const password = document.getElementById("registerPassword").value;
  const ageRange = document.getElementById("registerAge").value;
  if (!name) {
    setAuthMessage("اكتب الاسم الذي تحب أن يظهر.");
    return;
  }
  if (password.length < 8) {
    setAuthMessage("كلمة المرور يجب ألا تقل عن 8 أحرف.");
    return;
  }

  registrationPending = true;
  setAuthMessage("جارٍ إنشاء حسابك...");
  toggleAuthModeButton.disabled = true;
  registerForm.querySelector('button[type="submit"]').disabled = true;
  try {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, { displayName: name });
    await setDoc(doc(database, "users", credential.user.uid), {
      profile: { name, ageRange: ageRanges.has(ageRange) ? ageRange : "" },
      appData: readLocalAppData(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    }, { merge: true });
  } catch (error) {
    console.error("Muath account registration failed", error);
    setAuthMessage(friendlyAuthError(error));
  } finally {
    registrationPending = false;
    toggleAuthModeButton.disabled = false;
    registerForm.querySelector('button[type="submit"]').disabled = false;
    if (auth.currentUser) await handleAuthenticatedUser(auth.currentUser);
  }
});

loginForm.addEventListener("submit", async event => {
  event.preventDefault();
  setAuthMessage("جارٍ تسجيل الدخول...");
  toggleAuthModeButton.disabled = true;
  loginForm.querySelector('button[type="submit"]').disabled = true;
  try {
    await signInWithEmailAndPassword(
      auth,
      document.getElementById("loginEmail").value.trim(),
      document.getElementById("loginPassword").value
    );
  } catch (error) {
    console.error("Muath sign-in failed", error);
    setAuthMessage(friendlyAuthError(error));
  } finally {
    toggleAuthModeButton.disabled = false;
    loginForm.querySelector('button[type="submit"]').disabled = false;
  }
});

document.getElementById("resetPasswordButton").addEventListener("click", async () => {
  const email = document.getElementById("loginEmail").value.trim();
  if (!email) {
    setAuthMessage("اكتب بريدك الإلكتروني أولًا لإرسال رابط إعادة التعيين.");
    return;
  }
  try {
    await sendPasswordResetEmail(auth, email);
    setAuthMessage("أرسلنا رابط إعادة تعيين كلمة المرور إلى بريدك.");
  } catch (error) {
    console.error("Muath password reset failed", error);
    setAuthMessage(friendlyAuthError(error));
  }
});

toggleAuthModeButton.addEventListener("click", () => {
  showAuthMode(registerForm.hidden ? "register" : "login");
});

retrySyncButton.addEventListener("click", () => {
  if (auth.currentUser) void handleAuthenticatedUser(auth.currentUser);
});

document.getElementById("signOutFromGate").addEventListener("click", async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Muath sign-out failed", error);
    setAuthMessage("تعذر تسجيل الخروج. تحقق من اتصال الإنترنت وحاول مرة أخرى.");
  }
});

document.getElementById("signOutButton").addEventListener("click", async () => {
  setSyncMessage("جارٍ حفظ بياناتك قبل تسجيل الخروج...");
  try {
    clearTimeout(syncTimer);
    await saveRemoteState();
    await signOut(auth);
  } catch (error) {
    console.error("Muath sign-out could not complete its final sync", error);
    setSyncMessage("تعذر حفظ آخر التغييرات؛ تحقق من الإنترنت وحاول تسجيل الخروج مجددًا.");
  }
});

window.addEventListener("muath:state-change", scheduleSync);
window.addEventListener("online", scheduleSync);
onAuthStateChanged(auth, user => {
  if (!registrationPending) void handleAuthenticatedUser(user);
});
