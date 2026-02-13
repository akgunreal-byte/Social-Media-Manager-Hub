import { db } from "@/lib/firebase/firebase-config";

import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  serverTimestamp,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  increment
} from "firebase/firestore";


/* =====================================================
   BASIC HELPERS (SDK v10+ SAFE)
===================================================== */

export const getDocByPath = async (path: string[]) => {
  if (path.length < 2) {
    throw new Error("Invalid Firestore path");
  }

  const ref = doc(db, path.join("/"));
  const snap = await getDoc(ref);

  return snap.exists() ? snap.data() : null;
};

export const setDocByPath = async (path: string[], data: any) => {
  if (path.length < 2) {
    throw new Error("Invalid Firestore path");
  }

  const ref = doc(db, path.join("/"));
  await setDoc(ref, data, { merge: true });
};

export const incrementField = async (path: string[], field: string) => {
  if (path.length < 2) {
    throw new Error("Invalid Firestore path");
  }

  const ref = doc(db, path.join("/"));

  await updateDoc(ref, {
    [field]: increment(1),
    lastUpdated: serverTimestamp(),
  });
};

/* =====================================================
   USERS
===================================================== */

export const ensureUserDocument = async (
  userId: string,
  data: any = {}
) => {
  const ref = doc(db, "users", userId);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    await setDoc(ref, {
      ...data,
      createdAt: serverTimestamp(),
    });
  }
};

/* =====================================================
   ARTICLES
===================================================== */

export const fetchArticlesByUser = async (
  userId: string
) => {
  try {
    const q = query(
      collection(db, "articles"),
      where("userId", "==", userId)
    );

    const snapshot = await getDocs(q);

    // Group by groupId to avoid duplicates
    const articlesMap = new Map<string, any>();

    snapshot.docs.forEach((docSnap) => {
      const data = docSnap.data();
      const groupId = data.groupId || "";

      if (!articlesMap.has(groupId)) {
        articlesMap.set(groupId, {
          id: docSnap.id,
          groupId,
          title: data.title || "Untitled",
          ...data,
        });
      }
    });

    return Array.from(articlesMap.values());
  } catch (error) {
    console.error("fetchArticlesByUser error:", error);
    return [];
  }
};

export const addDataToFirestore = async (
  collectionName: string,
  data: any
) => {
  try {
    const ref = await addDoc(collection(db, collectionName), {
      ...data,
      createdAt: serverTimestamp(),
    });

    return ref.id;
  } catch (error) {
    console.error("addDataToFirestore error:", error);
    throw error;
  }
};

/* =====================================================
   TEXT CHUNKS (WORKFLOW SYSTEM)
===================================================== */

export async function getOriginalTextFromChunks(articleId: string) {
  // Fetch main article document
  const articleQuery = query(
    collection(db, "articles"),
    where("id", "==", articleId)
  );

  const articleSnap = await getDocs(articleQuery);

  let articleData: any = null;

  articleSnap.forEach(doc => {
    articleData = { id: doc.id, ...doc.data() };
  });

  // Fetch chunks in correct order
  const chunksQuery = query(
    collection(db, "articleChunks"),
    where("articleId", "==", articleId),
    orderBy("index")
  );

  const chunkSnap = await getDocs(chunksQuery);

  let fullText = "";

  chunkSnap.forEach(doc => {
    fullText += doc.data().text;
  });

  return {
    ...articleData,
    originalText: fullText
  };
}
