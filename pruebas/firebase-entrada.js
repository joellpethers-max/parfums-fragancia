export {initializeApp} from 'firebase/app';
export {getAuth,GoogleAuthProvider,signInWithPopup,signInWithCredential,signOut,onAuthStateChanged,connectAuthEmulator} from 'firebase/auth';
export {initializeFirestore,persistentLocalCache,persistentMultipleTabManager,connectFirestoreEmulator,doc,collection,getDoc,getDocFromCache,setDoc,updateDoc,deleteDoc,onSnapshot,runTransaction,query,orderBy,limit,serverTimestamp} from 'firebase/firestore';
