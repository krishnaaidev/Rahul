import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { db } from '../firebase';
import { portfolioData as defaultPortfolioData } from '../data/portfolioData';

const PORTFOLIO_COLLECTION = 'portfolio';
const PORTFOLIO_DOC_ID = 'main';
const MESSAGES_COLLECTION = 'messages';

export async function fetchPortfolioData() {
  try {
    const docRef = doc(db, PORTFOLIO_COLLECTION, PORTFOLIO_DOC_ID);
    const snapshot = await getDoc(docRef);
    if (snapshot.exists()) {
      return {
        data: { ...defaultPortfolioData, ...snapshot.data() },
        source: 'firebase',
      };
    }
    return { data: defaultPortfolioData, source: 'default' };
  } catch (err) {
    console.warn('Could not load portfolio from Firestore, using defaults:', err.message);
    return { data: defaultPortfolioData, source: 'default', error: err.message };
  }
}

export async function savePortfolioData(data) {
  const docRef = doc(db, PORTFOLIO_COLLECTION, PORTFOLIO_DOC_ID);
  await setDoc(
    docRef,
    {
      ...data,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function submitContactMessage({ name, email, subject, message }) {
  const messagesRef = collection(db, MESSAGES_COLLECTION);
  await addDoc(messagesRef, {
    name: name.trim(),
    email: email.trim(),
    subject: (subject || 'Portfolio Inquiry').trim(),
    message: message.trim(),
    createdAt: serverTimestamp(),
  });
}

export async function fetchContactMessages() {
  const messagesRef = collection(db, MESSAGES_COLLECTION);
  const q = query(messagesRef, orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  }));
}

export async function deleteContactMessage(id) {
  const docRef = doc(db, MESSAGES_COLLECTION, id);
  await deleteDoc(docRef);
}
