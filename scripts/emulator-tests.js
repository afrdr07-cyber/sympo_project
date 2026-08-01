/*
Emulator test script
Runs inside `firebase emulators:exec "node scripts/emulator-tests.js"`
It assumes the emulators are started by emulators:exec and the environment variables are set.

This script will:
- Seed users using firebase-admin (participant, coordinator, admin, super-admin)
- Seed a second participant for cross-access tests
- For each role, sign in with custom token and run a set of Firestore/Storage operations to validate security rules
- Print a JSON summary of results to stdout
*/

const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

const { initializeApp: initializeClientApp } = require('firebase/app');
const { getAuth: getClientAuth, signInWithCustomToken, connectAuthEmulator } = require('firebase/auth');
const { getFirestore, doc, setDoc, getDoc, getDocs, collection, query, connectFirestoreEmulator } = require('firebase/firestore');
const { getStorage, ref, uploadBytes, getDownloadURL, connectStorageEmulator } = require('firebase/storage');

async function run() {
  const results = [];
  try {
    // Initialize admin SDK (connects to emulators via env variables set by emulators:exec)
    admin.initializeApp({ projectId: process.env.GCLOUD_PROJECT || 'demo-project' });
    const adminAuth = admin.auth();
    const adminDb = admin.firestore();

    // Create users for roles
    const users = [
      { uid: 'participant1', email: 'participant1@example.com', password: 'pass1234', role: 'participant' },
      { uid: 'participant2', email: 'participant2@example.com', password: 'pass1234', role: 'participant' },
      { uid: 'coordinator1', email: 'coordinator@example.com', password: 'pass1234', role: 'event-coordinator' },
      { uid: 'admin1', email: 'admin@example.com', password: 'pass1234', role: 'admin' },
      { uid: 'super1', email: 'super@example.com', password: 'pass1234', role: 'super-admin' },
    ];

    for (const u of users) {
      try {
        await adminAuth.getUser(u.uid);
      } catch (e) {
        await adminAuth.createUser({ uid: u.uid, email: u.email, password: u.password });
      }
      // Create user profile doc with role
      await adminDb.doc(`users/${u.uid}`).set({
        uid: u.uid,
        email: u.email,
        role: u.role,
        allowedEventIds: [],
        createdAt: admin.firestore.FieldValue.serverTimestamp ? admin.firestore.FieldValue.serverTimestamp() : new Date().toISOString(),
      });
    }

    // Seed a certificate template doc (publicly readable by our rules)
    await adminDb.collection('certificateTemplates').doc('tpl1').set({ title: 'Default Template', createdAt: admin.firestore.FieldValue.serverTimestamp() });

    // Helper to create a firebase client app and sign-in with custom token
    function initClientApp(name) {
      const app = initializeClientApp({ projectId: process.env.GCLOUD_PROJECT || 'demo-project' }, name + '-app');
      const auth = getClientAuth(app);
      const db = getFirestore(app);
      const storage = getStorage(app);

      // Connect to emulators explicitly
      const fsHost = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080');
      const [fsHostName, fsPort] = fsHost.split(':');
      connectFirestoreEmulator(db, fsHostName || '127.0.0.1', Number(fsPort) || 8080);

      const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST || '127.0.0.1:9099';
      connectAuthEmulator(auth, `http://${authHost}`, { disableWarnings: true });

      const storageHost = process.env.FIREBASE_STORAGE_EMULATOR_HOST || '127.0.0.1:9199';
      const [stHost, stPort] = (storageHost || '127.0.0.1:9199').split(':');
      connectStorageEmulator(storage, stHost || '127.0.0.1', Number(stPort) || 9199);

      return { app, auth, db, storage };
    }

    // Function to run tests per role
    async function runRoleTests(userUid) {
      const token = await adminAuth.createCustomToken(userUid);
      const client = initClientApp(userUid);
      try {
        await signInWithCustomToken(client.auth, token);
      } catch (e) {
        // signIn may not be necessary for some tests, but ensure auth state
      }

      const roleResults = { uid: userUid, tests: [] };

      // Test: Create own registration (participant only should pass)
      try {
        const regRef = doc(client.db, 'registrations', userUid);
        await setDoc(regRef, { registrationId: `REG-${userUid}`, userId: userUid, participantName: `P ${userUid}`, createdAt: new Date().toISOString() });
        roleResults.tests.push({ name: 'create_own_registration', ok: true });
      } catch (err) {
        roleResults.tests.push({ name: 'create_own_registration', ok: false, error: err.code || err.message });
      }

      // Test: Read other participant registration
      try {
        const otherRef = doc(client.db, 'registrations', 'participant2');
        await getDoc(otherRef);
        roleResults.tests.push({ name: 'read_other_registration', ok: true });
      } catch (err) {
        roleResults.tests.push({ name: 'read_other_registration', ok: false, error: err.code || err.message });
      }

      // Test: Create payment for self
      try {
        const paymentRef = doc(client.db, 'payments', `pay-${userUid}`);
        await setDoc(paymentRef, { paymentId: `pay-${userUid}`, userId: userUid, amount: 100, createdAt: new Date().toISOString() });
        roleResults.tests.push({ name: 'create_payment_self', ok: true });
      } catch (err) {
        roleResults.tests.push({ name: 'create_payment_self', ok: false, error: err.code || err.message });
      }

      // Test: Write attendance (coordinator or admin)
      try {
        const attendanceRef = doc(client.db, 'attendance', `attendance-test-${userUid}`);
        await setDoc(attendanceRef, { attendanceId: `attendance-test-${userUid}`, eventId: 'evt1', entries: [{ registrationId: `REG-${userUid}`, userId: userUid, status: 'present', updatedAt: new Date().toISOString() }], createdAt: new Date().toISOString() });
        roleResults.tests.push({ name: 'write_attendance', ok: true });
      } catch (err) {
        roleResults.tests.push({ name: 'write_attendance', ok: false, error: err.code || err.message });
      }

      // Test: Write certificate template (admin only)
      try {
        const tplRef = doc(client.db, 'certificateTemplates', `tpl-test-${userUid}`);
        await setDoc(tplRef, { title: 'test template', createdAt: new Date().toISOString() });
        roleResults.tests.push({ name: 'write_certificate_template', ok: true });
      } catch (err) {
        roleResults.tests.push({ name: 'write_certificate_template', ok: false, error: err.code || err.message });
      }

      // Test: Write winner record (admin only)
      try {
        const wRef = doc(client.db, 'winners', `evt-test-${userUid}`);
        await setDoc(wRef, { eventId: `evt-test-${userUid}`, published: false, generatedAt: new Date().toISOString() });
        roleResults.tests.push({ name: 'write_winner', ok: true });
      } catch (err) {
        roleResults.tests.push({ name: 'write_winner', ok: false, error: err.code || err.message });
      }

      // Test: AI KB write (admin only)
      try {
        const kbRef = doc(client.db, 'ai_kb', `kb-${userUid}`);
        await setDoc(kbRef, { title: 'kb test', content: 'hello', createdAt: new Date().toISOString() });
        roleResults.tests.push({ name: 'write_ai_kb', ok: true });
      } catch (err) {
        roleResults.tests.push({ name: 'write_ai_kb', ok: false, error: err.code || err.message });
      }

      // Storage test: upload payment screenshot (participant should upload own)
      try {
        const content = Buffer.from('test');
        const stRef = ref(client.storage, `payment-screenshots/${userUid}/screenshot.txt`);
        await uploadBytes(stRef, content, { customMetadata: { userId: userUid } });
        // read back
        const url = await getDownloadURL(stRef);
        roleResults.tests.push({ name: 'upload_payment_screenshot', ok: true, url });
      } catch (err) {
        roleResults.tests.push({ name: 'upload_payment_screenshot', ok: false, error: err.code || err.message });
      }

      return roleResults;
    }

    // Guest tests
    const guestRes = { uid: 'guest', tests: [] };
    try {
      const client = initClientApp('guest');
      try {
        const tplRef = doc(client.db, 'certificateTemplates', 'tpl1');
        const tpl = await getDoc(tplRef);
        guestRes.tests.push({ name: 'guest_read_certificateTemplates', ok: tpl.exists() });
      } catch (err) {
        guestRes.tests.push({ name: 'guest_read_certificateTemplates', ok: false, error: err.code || err.message });
      }

      try {
        const regs = await getDocs(query(collection(client.db, 'registrations')));
        guestRes.tests.push({ name: 'guest_list_registrations', ok: true, count: regs.size });
      } catch (err) {
        guestRes.tests.push({ name: 'guest_list_registrations', ok: false, error: err.code || err.message });
      }
    } catch (err) {
      guestRes.tests.push({ name: 'guest_initialization', ok: false, error: err.code || err.message });
    }

    results.push(guestRes);

    for (const u of ['participant1', 'coordinator1', 'admin1', 'super1']) {
      const r = await runRoleTests(u);
      results.push(r);
    }

    const summary = { success: true, results };
    console.log('\nEMULATOR_TESTS_SUMMARY_START');
    console.log(JSON.stringify(summary, null, 2));
    console.log('EMULATOR_TESTS_SUMMARY_END\n');
    process.exit(0);
  } catch (err) {
    console.error('Emulator tests failed:', err);
    process.exit(2);
  }
}

run();
