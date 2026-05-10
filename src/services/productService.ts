import { 
  collection, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  orderBy, 
  increment, 
  setDoc,
  serverTimestamp,
  getDocFromServer,
  onSnapshot
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { Product } from '../types';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const ProductService = {
  async testConnection() {
    try {
      await getDocFromServer(doc(db, 'test', 'connection'));
    } catch (error) {
      if(error instanceof Error && error.message.includes('the client is offline')) {
        console.error("Please check your Firebase configuration.");
      }
    }
  },

  async getAll(): Promise<Product[]> {
    const path = 'products';
    try {
      const q = query(collection(db, path), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      return [];
    }
  },

  subscribe(callback: (products: Product[]) => void) {
    const path = 'products';
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
      callback(products);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  },

  async add(product: Omit<Product, 'id'>): Promise<string> {
    const path = 'products';
    try {
      const docRef = await addDoc(collection(db, path), {
        ...product,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
      return '';
    }
  },

  async delete(id: string): Promise<void> {
    const path = `products/${id}`;
    try {
      await deleteDoc(doc(db, 'products', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  async hide(id: string): Promise<void> {
    const path = `products/${id}`;
    try {
      await setDoc(doc(db, 'products', id), {
        hidden: true,
        updatedAt: serverTimestamp()
      }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async update(id: string, product: Partial<Omit<Product, 'id'>>, isNew: boolean = false): Promise<void> {
    const path = `products/${id}`;
    try {
      const data: any = {
        ...product,
        updatedAt: serverTimestamp(),
      };
      
      if (isNew) {
        data.createdAt = serverTimestamp();
      }

      await setDoc(doc(db, 'products', id), data, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }
};

export const AnalyticsService = {
  async trackVisit() {
    const path = 'stats/visitors';
    try {
      await setDoc(doc(db, 'stats', 'visitors'), {
        count: increment(1),
        lastVisit: serverTimestamp()
      }, { merge: true });
    } catch (error) {
      // Silently fail for analytics to not disturb user experience
      console.warn('Analytics tracking failed', error);
    }
  },

  async getVisitorCount(): Promise<number> {
    const path = 'stats/visitors';
    try {
      const snap = await getDoc(doc(db, 'stats', 'visitors'));
      return snap.exists() ? snap.data().count : 0;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
      return 0;
    }
  }
};

export interface PaymentSettings {
  maxInstallments: number;
  interestRate: number;
}

export const PaymentSettingsService = {
  async get(): Promise<PaymentSettings> {
    const path = 'settings/payment';
    try {
      const snap = await getDoc(doc(db, 'settings', 'payment'));
      if (snap.exists()) {
        return snap.data() as PaymentSettings;
      }
      return { maxInstallments: 12, interestRate: 0 };
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
      return { maxInstallments: 12, interestRate: 0 };
    }
  },

  async update(settings: PaymentSettings): Promise<void> {
    const path = 'settings/payment';
    try {
      await setDoc(doc(db, 'settings', 'payment'), settings);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  subscribe(callback: (settings: PaymentSettings) => void) {
    const path = 'settings/payment';
    return onSnapshot(doc(db, 'settings', 'payment'), (snap) => {
      if (snap.exists()) {
        callback(snap.data() as PaymentSettings);
      } else {
        callback({ maxInstallments: 12, interestRate: 0 });
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
  }
};
