import './app.js';

    import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
    import { getDatabase, ref, set, update, onValue, runTransaction, connectDatabaseEmulator } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";
    import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged, sendPasswordResetEmail, connectAuthEmulator } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

    const COACH_UID = "YLwmcJsGGTU766nGzLJTztJaZZT2";   // must match database.rules.json

    const firebaseConfig = {
      apiKey: "AIzaSyBJNt-6CNVJiViCsUR3U52U2JEm3myg8r8",
      authDomain: "joga-bonito-fa-2dc72.firebaseapp.com",
      databaseURL: "https://joga-bonito-fa-2dc72-default-rtdb.firebaseio.com",
      projectId: "joga-bonito-fa-2dc72",
      storageBucket: "joga-bonito-fa-2dc72.firebasestorage.app",
      messagingSenderId: "930594271966",
      appId: "1:930594271966:web:e4544436ba6564e79c084f",
      measurementId: "G-LSS4X18XL9"
    };

    // Explicitly opt in only on localhost. Never connect a demo test session to production.
    const useEmulators = ['localhost','127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).get('emulator') === '1';
    const app = initializeApp(useEmulators ? {
      apiKey: 'demo-joga-bonito', authDomain: 'demo-joga-bonito.firebaseapp.com',
      databaseURL: 'https://demo-joga-bonito-default-rtdb.firebaseio.com', projectId: 'demo-joga-bonito'
    } : firebaseConfig);
    const db = getDatabase(app);
    const auth = getAuth(app);
    if (useEmulators) {
      connectDatabaseEmulator(db, '127.0.0.1', 9000);
      connectAuthEmulator(auth, 'http://127.0.0.1:9099', {disableWarnings:true});
    }
    const P = (path) => ref(db, 'jogaBonitoFA/' + path);
    window.fbOnValue = (path, ok, fail) => onValue(P(path), ok, fail);   // returns an unsubscribe function
    window.fbUpdate = (changes) => update(P(""),changes);
    window.fbSet = (path, data) => set(P(path), data);
    window.fbTransaction = (path, fn) => runTransaction(P(path), fn, {applyLocally:false});
    window.fbLogin = (email, pw) => signInWithEmailAndPassword(auth, email, pw);
    window.fbLogout = () => signOut(auth);
    window.fbReset = (email) => sendPasswordResetEmail(auth, email);

    onAuthStateChanged(auth, (user) => window.onAuthChange(user, !!user && user.uid === COACH_UID));
    window.initRealtimeSync();
  