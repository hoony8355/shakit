import { auth, db, storage, googleProvider } from "./firebase";
import { signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, setDoc, getDocs, collection, query, orderBy, limit, updateDoc, where } from "firebase/firestore";
import { ref, uploadString, getDownloadURL } from "firebase/storage";
import { ShakitDoc, UserDoc } from "../types";
import { generateId } from "./utils";

const COLLECTION_USERS = "users";
const COLLECTION_SHAKITS = "shakits";

export const authService = {
  login: async (): Promise<UserDoc> => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      const userRef = doc(db, COLLECTION_USERS, user.uid);
      const snapshot = await getDoc(userRef);
      
      let userDoc: UserDoc;
      
      if (snapshot.exists()) {
        userDoc = snapshot.data() as UserDoc;
      } else {
        userDoc = {
          uid: user.uid,
          handle: `@${user.email?.split('@')[0] || 'user'}_${generateId().slice(0,4)}`,
          displayName: user.displayName || "Anonymous",
          photoURL: user.photoURL || "",
          createdAt: Date.now(),
        };
        await setDoc(userRef, userDoc);
      }
      return userDoc;
    } catch (error) {
      console.error("Login failed", error);
      throw error;
    }
  },
  
  logout: async () => {
    await signOut(auth);
  },

  onUserChange: (callback: (user: UserDoc | null) => void) => {
    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userRef = doc(db, COLLECTION_USERS, firebaseUser.uid);
        // We use a simple fetch here. For real-time user updates, use onSnapshot.
        try {
          const snapshot = await getDoc(userRef);
          if (snapshot.exists()) {
             callback(snapshot.data() as UserDoc);
          } else {
             // Fallback if doc creation is lagging
             const fallbackUser: UserDoc = {
              uid: firebaseUser.uid,
              handle: `@${firebaseUser.email?.split('@')[0] || 'user'}`,
              displayName: firebaseUser.displayName || "Anonymous",
              photoURL: firebaseUser.photoURL || "",
              createdAt: Date.now(),
             };
             callback(fallbackUser);
          }
        } catch (e) {
          console.error("Error fetching user details", e);
          callback(null);
        }
      } else {
        callback(null);
      }
    });
  }
};

export const dbService = {
  getPublicShakits: async (): Promise<ShakitDoc[]> => {
    try {
      const q = query(
        collection(db, COLLECTION_SHAKITS), 
        where("isPublic", "==", true),
        orderBy("createdAt", "desc"), 
        limit(20)
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => doc.data() as ShakitDoc);
    } catch (e) {
      console.error("Error fetching public shakits:", e);
      return [];
    }
  },

  getShakit: async (id: string): Promise<ShakitDoc | null> => {
    try {
      const docRef = doc(db, COLLECTION_SHAKITS, id);
      const snapshot = await getDoc(docRef);
      return snapshot.exists() ? (snapshot.data() as ShakitDoc) : null;
    } catch(e) {
      console.error("Error fetching shakit:", e);
      return null;
    }
  },

  createShakit: async (user: UserDoc): Promise<ShakitDoc> => {
    const newDocRef = doc(collection(db, COLLECTION_SHAKITS));
    const newDoc: ShakitDoc = {
      id: newDocRef.id,
      ownerId: user.uid,
      handle: user.handle,
      title: `${user.displayName}'s Shakit`,
      isPublic: true,
      items: [],
      backgroundColor: "#ffffff",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      likeCount: 0,
    };
    await setDoc(newDocRef, newDoc);
    return newDoc;
  },

  saveShakit: async (shakit: ShakitDoc): Promise<void> => {
    const docRef = doc(db, COLLECTION_SHAKITS, shakit.id);
    await updateDoc(docRef, { ...shakit, updatedAt: Date.now() });
  },

  getUserShakits: async (userId: string): Promise<ShakitDoc[]> => {
    try {
      const q = query(
        collection(db, COLLECTION_SHAKITS),
        where("ownerId", "==", userId),
        orderBy("updatedAt", "desc")
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(d => d.data() as ShakitDoc);
    } catch(e) {
      console.error("Error fetching user shakits:", e);
      return [];
    }
  }
};

export const storageService = {
  uploadImage: async (dataUrl: string, userId: string): Promise<string> => {
    // dataUrl is "data:image/png;base64,..."
    const refPath = `images/${userId}/${Date.now()}_pixel.png`;
    const storageRef = ref(storage, refPath);
    await uploadString(storageRef, dataUrl, 'data_url');
    return getDownloadURL(storageRef);
  }
};
