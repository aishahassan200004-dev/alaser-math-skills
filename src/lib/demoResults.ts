import { auth,db } from './firebase';
import { addDoc,collection,serverTimestamp } from 'firebase/firestore';
export async function recordAttempt(skill:string,correct:boolean,question:string,answer:string,expected:string){
 const user=auth.currentUser;
 if(!user?.isAnonymous){alert('يرجى تسجيل الدخول كمتعلم أولاً');return;}
 try{await addDoc(collection(db,'students',user.uid,'results'),{skill,correct,question:question.slice(0,500),answer:answer.slice(0,500),expected:expected.slice(0,500),date:serverTimestamp()});}catch{alert('تعذر حفظ النتيجة. تحقق من الاتصال وحاول مجدداً.');}
}
