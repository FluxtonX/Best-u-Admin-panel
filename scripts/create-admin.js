import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc, serverTimestamp } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyCoNRoI3K53axPR5pv4Iz0jHhGkaywan04',
  authDomain: 'best-u-29f84.firebaseapp.com',
  projectId: 'best-u-29f84',
  storageBucket: 'best-u-29f84.firebasestorage.app',
  messagingSenderId: '584745873347',
  appId: '1:584745873347:web:99c7f758f59047e103d776',
  measurementId: 'G-L20BJGNKDM',
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Read arguments or use defaults
const email = process.argv[2] || 'admin@bestu.com';
const password = process.argv[3] || 'Admin@123456';

console.log('--------------------------------------------------');
console.log('🚀 Best-U Firebase Admin Creation Script');
console.log('--------------------------------------------------');
console.log(`📧 Target Email:    ${email}`);
console.log(`🔑 Password:        ${password}`);
console.log('--------------------------------------------------');

async function createOrPromoteAdmin() {
  let userCredential;

  try {
    console.log('⏳ Attempting to create new Firebase Auth user...');
    userCredential = await createUserWithEmailAndPassword(auth, email, password);
    console.log(`✅ Auth user created successfully! UID: ${userCredential.user.uid}`);
  } catch (error) {
    if (error.code === 'auth/email-already-in-use') {
      console.log('ℹ️  User already exists in Firebase Auth. Signing in to set admin role...');
      try {
        userCredential = await signInWithEmailAndPassword(auth, email, password);
        console.log(`✅ Signed in as existing user! UID: ${userCredential.user.uid}`);
      } catch (signInErr) {
        console.error('❌ Could not sign in with provided password:', signInErr.message);
        console.log('💡 Tip: If you forgot the password, pass the correct password as the 2nd argument:');
        console.log('   node scripts/create-admin.js <email> <password>');
        process.exit(1);
      }
    } else {
      console.error('❌ Error creating user:', error.message);
      process.exit(1);
    }
  }

  // Set admin metadata in Firestore
  const uid = userCredential.user.uid;
  try {
    console.log('⏳ Updating Firestore user record with admin role...');
    await setDoc(
      doc(db, 'users', uid),
      {
        email: email,
        name: 'Super Admin',
        role: 'admin',
        isAdmin: true,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    console.log('--------------------------------------------------');
    console.log('🎉 SUCCESS! Admin user is ready.');
    console.log('--------------------------------------------------');
    console.log('You can now log in to the Admin Panel:');
    console.log(`👉 URL:      http://localhost:5173/login`);
    console.log(`👉 Email:    ${email}`);
    console.log(`👉 Password: ${password}`);
    console.log('--------------------------------------------------');
    process.exit(0);
  } catch (dbErr) {
    console.error('❌ Error updating Firestore:', dbErr.message);
    process.exit(1);
  }
}

createOrPromoteAdmin();
