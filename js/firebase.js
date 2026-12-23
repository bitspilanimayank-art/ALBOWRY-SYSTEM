/* ============================================================
   Al Bowry Carpentry — HR & Payroll Management
   firebase.js — Optional cloud sync (Firebase Firestore)
   Connect from Settings → Cloud Sync by pasting your
   firebaseConfig. Without it, the app runs 100% offline.
   ============================================================ */
(function () {
  'use strict';

  var SDK_BASE = 'https://www.gstatic.com/firebasejs/10.12.2/';
  var SDKS = [
    SDK_BASE + 'firebase-app-compat.js',
    SDK_BASE + 'firebase-auth-compat.js',
    SDK_BASE + 'firebase-firestore-compat.js'
  ];
  var CFG_KEY = 'albowry_fb_cfg';

  /* Pre-seeded default config (author's project). Falls back to this in the
     Settings box if the browser has no saved config yet. The Firebase web
     config is designed to be public — real access control is Firestore rules. */
  var DEFAULT_CONFIG = {
    apiKey: "AIzaSyAl8Ss3HTk8jrigEDB1aJBcZai-kskJl_Q",
    authDomain: "albowry-hr.firebaseapp.com",
    projectId: "albowry-hr",
    storageBucket: "albowry-hr.firebasestorage.app",
    messagingSenderId: "871252851733",
    appId: "1:871252851733:web:d5d9c28f03810050fb221c",
    measurementId: "G-3C372STYMV"
  };

  /* accept JSON, "const firebaseConfig = {...}" and full ``` fenced code blocks */
  function parseConfig(cfgStr) {
    if (cfgStr && typeof cfgStr === 'object') return cfgStr;
    if (typeof cfgStr !== 'string') return null;
    var s = cfgStr.trim();
    s = s.replace(/^```[a-zA-Z]*\s*/, '').replace(/```\s*$/, '').trim();
    s = s.replace(/^(export\s+)?(const|let|var)\s+[A-Za-z0-9_$]+\s*=\s*/, '').replace(/;+\s*$/, '').trim();
    try { return JSON.parse(s); } catch (e1) {}
    try { return (new Function('return (' + s + ');'))(); } catch (e2) {}
    return null;
  }

  var app = null, auth = null, db = null;
  var connected = false, sdkLoaded = false;
  var statusCb = null;
  var saveTimer = null, suppressNotify = false;
  var lastError = '';

  function status() {
    return { connected: connected, sdkLoaded: sdkLoaded, error: lastError };
  }
  function emit(st, msg) {
    if (statusCb) { try { statusCb(status(), msg || ''); } catch (e) {} }
  }
  function onStatus(cb) { statusCb = cb; emit(connected ? 'Connected to cloud' : ''); }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var done = false;
      var s = document.createElement('script');
      s.src = src;
      s.onload = function () { if (!done) { done = true; resolve(); } };
      s.onerror = function () { if (!done) { done = true; reject(new Error('Failed to load ' + src + ' (network/CDN blocked?)')); } };
      document.head.appendChild(s);
      setTimeout(function () { if (!done) { done = true; reject(new Error('Timed out loading ' + src)); } }, 12000);
    });
  }
  function loadSDK() {
    if (sdkLoaded) return Promise.resolve();
    var p = Promise.resolve();
    SDKS.forEach(function (src) { p = p.then(function () { return loadScript(src); }); });
    return p.then(function () { sdkLoaded = true; });
  }

  function validConfig(cfg) {
    return cfg && cfg.apiKey && cfg.projectId && cfg.authDomain;
  }
  function savedCfg() {
    try { var raw = localStorage.getItem(CFG_KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }
  function saveCfg(cfg) { try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch (e) {} }
  function clearCfg() { try { localStorage.removeItem(CFG_KEY); } catch (e) {} }

  function connect(cfgStr, email, pass) {
    var cfg = parseConfig(cfgStr);
    if (!validConfig(cfg)) return Promise.reject(new Error('Config is not valid. Paste the whole firebaseConfig object (JSON or "const firebaseConfig = {...}").'));
    emit(false, 'Loading Firebase SDK...');
    return loadSDK().then(function () {
      if (!app) app = firebase.initializeApp(cfg);
      auth = firebase.auth();
      db = firebase.firestore();
      emit(false, 'Signing in ' + email + '...');
      return auth.signInWithEmailAndPassword(email, pass);
    }).then(function () {
      connected = true;
      lastError = '';
      saveCfg(cfg);
      try { localStorage.setItem('albowry_fb_email', email); } catch (e) {}
      emit(true, 'Cloud sync active — ' + email);
      return true;
    }).catch(function (err) {
      connected = false;
      lastError = (err && err.message) ? err.message : String(err);
      emit(false, lastError);
      throw err;
    });
  }

  /* auto-restore session on page load (auth persistence keeps the login) */
  function restore() {
    var cfg = savedCfg();
    if (!cfg || !validConfig(cfg)) return Promise.resolve(false);
    return loadSDK().then(function () {
      if (!app) app = firebase.initializeApp(cfg);
      auth = firebase.auth();
      db = firebase.firestore();
      return new Promise(function (resolve) {
        var done = false;
        auth.onAuthStateChanged(function (user) {
          if (done) return;
          done = true;
          if (user) { connected = true; emit(true, 'Cloud sync active — ' + user.email); resolve(true); }
          else { connected = false; emit(false, 'Saved cloud config found — sign in again from Settings.'); resolve(false); }
        });
        setTimeout(function () { if (!done) { done = true; resolve(false); } }, 8000);
      });
    }).catch(function () { return false; });
  }

  function push() {
    if (!connected || !db) return Promise.reject(new Error('Not connected'));
    var payload = JSON.parse(window.HR.exportJSON());
    suppressNotify = true;
    return db.collection('hr').doc('main').set({ updated: Date.now(), by: (auth && auth.currentUser && auth.currentUser.email) || '', data: payload })
      .then(function () { suppressNotify = false; emit(true, 'Uploaded to cloud'); return true; })
      .catch(function (err) { suppressNotify = false; lastError = err && err.message; emit(true, lastError); throw err; });
  }
  function pull() {
    if (!connected || !db) return Promise.reject(new Error('Not connected'));
    return db.collection('hr').doc('main').get().then(function (doc) {
      if (!doc.exists) throw new Error('No cloud data found — upload first.');
      var payload = doc.data().data;
      suppressNotify = true;
      window.HR.importJSON(JSON.stringify(payload));
      setTimeout(function () { suppressNotify = false; }, 300);
      emit(true, 'Downloaded from cloud');
      return true;
    });
  }
  function disconnect() {
    clearCfg();
    try { localStorage.removeItem('albowry_fb_email'); } catch (e) {}
    var p = (auth && auth.currentUser) ? auth.signOut() : Promise.resolve();
    return p.then(function () {
      connected = false;
      emit(false, 'Disconnected from cloud (data stays in this browser)');
      return true;
    });
  }
  function notifyChange() {
    if (suppressNotify || !connected) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      push().catch(function () {});
    }, 1800);
  }
  function userEmail() { return (auth && auth.currentUser && auth.currentUser.email) || ''; }

  window.HRCloud = {
    status: status,
    onStatus: onStatus,
    connect: connect,
    restore: restore,
    push: push,
    pull: pull,
    disconnect: disconnect,
    notifyChange: notifyChange,
    userEmail: userEmail,
    savedCfg: savedCfg,
    defaultConfig: function () { return DEFAULT_CONFIG; }
  };
})();
