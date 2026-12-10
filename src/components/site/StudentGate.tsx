import { useEffect,useState,type ReactNode } from 'react';
import { onAuthStateChanged,signInAnonymously,signOut } from 'firebase/auth';
import { doc,getDoc,setDoc,onSnapshot,collection } from 'firebase/firestore';
import { auth,db } from '../../lib/firebase';
export function StudentGate({children}:{children:ReactNode}){
 const [name,N]=useState(''),[grade,G]=useState(''),[ready,R]=useState(false),[loading,L]=useState(true),[error,E]=useState(''),[closed,C]=useState<boolean|null>(null);
 const [stats,T]=useState({total:0,right:0});
 useEffect(()=>{if(!ready||!auth.currentUser?.isAnonymous)return;return onSnapshot(collection(db,'students',auth.currentUser.uid,'results'),s=>T({total:s.size,right:s.docs.filter(d=>d.data().correct===true).length}),()=>E('تعذر تحميل التقدم'));},[ready]);
 useEffect(()=>onSnapshot(doc(db,'settings','platform'),s=>C(s.data()?.closed===true),()=>{C(null);E('تعذر التحقق من حالة المنصة');}),[]);
 useEffect(()=>onAuthStateChanged(auth,async u=>{R(false);L(true);try{if(u?.isAnonymous){const s=await getDoc(doc(db,'students',u.uid));if(s.exists()){N(s.data().name);G(s.data().grade);R(true);}}}catch{E('تعذر تحميل الحساب');}finally{L(false);}}),[]);
 async function start(){L(true);E('');try{if(auth.currentUser&&!auth.currentUser.isAnonymous)await signOut(auth);const u=auth.currentUser??(await signInAnonymously(auth)).user;await setDoc(doc(db,'students',u.uid),{name:name.trim(),grade});R(true);}catch{E('تعذر التسجيل. تحقق من الاتصال.');}finally{L(false);}}
 if(closed===null||closed)return <div className="surface mx-auto my-12 max-w-lg p-8 text-center">{closed?'المنصة مغلقة حالياً':error||'جاري الاتصال...'}</div>;
 if(loading)return <div className="surface mx-auto my-12 max-w-lg p-8 text-center">جاري استعادة حسابك...</div>;
 if(ready)return <><div className="mx-auto flex max-w-6xl justify-between p-3"><span>مرحباً {name} — {grade}<br/>محاولاتك المحفوظة: {stats.total} | الصحيحة: {stats.right}</span><button onClick={async()=>{if(window.confirm("هل تريد تبديل المستخدم؟ لن تتمكن من استعادة الحساب السابق على هذا الجهاز تلقائياً.")){await signOut(auth);N('');G('');T({total:0,right:0});}}}>تبديل المستخدم</button></div>{children}</>;
 return <form className="surface mx-auto my-12 grid max-w-lg gap-4 p-8" onSubmit={e=>{e.preventDefault();void start();}}><h1 className="text-2xl font-black">مرحباً بك في معمل الرياضيات</h1><p>أدخل اسمك وصفك لحفظ تقدمك لدى المعلمة.</p><label>الاسم<input className="w-full rounded-xl border p-3" required maxLength={80} value={name} onChange={e=>N(e.target.value)}/></label><label>الصف<select className="w-full rounded-xl border p-3" required value={grade} onChange={e=>G(e.target.value)}><option value="">اختر الصف</option>{['أول متوسط','ثاني متوسط','ثالث متوسط'].map(g=><option key={g}>{g}</option>)}</select></label><button disabled={loading||!name.trim()||!grade} className="rounded-xl bg-primary p-3 text-primary-foreground">{loading?'جاري التحميل':'ابدأ التعلم'}</button><p role="alert">{error}</p></form>;
}
