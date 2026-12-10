import { initializeApp } from 'firebase/app';
import { getAuth, initializeAuth, browserLocalPersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
export const teacherUid='sErP64CF1fQxr71l6tE2C7MCXCb2';
const app=initializeApp({apiKey:'AIzaSyAdRlPDmoEjLn488rM_bIXdX1M85RTiY-Q',authDomain:'alaser-math-skills.firebaseapp.com',projectId:'alaser-math-skills',storageBucket:'alaser-math-skills.firebasestorage.app',messagingSenderId:'855708878652',appId:'1:855708878652:web:c561d816ff2275bbb60039'});
export const auth=initializeAuth(app,{persistence:browserLocalPersistence});
const teacherApp=initializeApp(app.options,'teacher-dashboard');
export const teacherAuth=getAuth(teacherApp);
export const teacherDb=getFirestore(teacherApp); export const db=getFirestore(app);
