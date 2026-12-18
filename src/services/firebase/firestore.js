import { getFirestore } from 'firebase/firestore';

import app from './firebaseConfig';

// INITIALISATION DE CLOUD FIRESTORE
const db = getFirestore(app);

export default db;
