import { firestore } from './firestoreService';

const {
  db,
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
} = firestore;

// Firestore collections
const FORMS = 'submissionForms';
const SUBMISSIONS = 'submissionSubmissions';

function normalizeUsername(u) {
  return (u || '').trim().replace(/^@/, '');
}

function randomId(len = 6) {
  // Reasonably unique for demo purposes.
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let out = '';
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export async function getSubmissionById(formId) {
  const ref = doc(db, FORMS, String(formId));
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
}

// Recruiter creates form + public URL id
export async function createSubmissionForm({
  title,
  companyName,
  description,
  deadline,
  autoCloseAfterDeadline,
  recruiterId,
  id,
}) {
  const formDocId = id || randomId(6);

  const payload = {
    title: title?.trim() || 'Untitled',
    companyName: companyName?.trim() || null,
    description: description?.trim() || null,
    deadline: deadline || null,
    autoCloseAfterDeadline: !!autoCloseAfterDeadline,
    recruiterId: recruiterId || null,
    createdAt: new Date().toISOString(),
  };

  // Use deterministic doc id so the URL works reliably.
  const ref = doc(db, FORMS, formDocId);
  console.log('[createSubmissionForm] Firestore write started', { formDocId, FORMS });
  await setDoc(ref, payload, { merge: false });
  console.log('[createSubmissionForm] Firestore write completed', { formDocId });

  const link = `${window.location.origin}/submit/${formDocId}`;
  const response = {
    success: true,
    id: formDocId,
    link,
    ...payload,
  };

  console.log('[createSubmissionForm] Returned response', response);
  return response;
}

export async function submitGitHubUsername({ formId, githubUsername }) {
  const gh = normalizeUsername(githubUsername);
  if (!formId) throw new Error('Missing formId');
  if (!gh) throw new Error('Missing githubUsername');

  // Prevent duplicate submissions per formId+username.
  const q = query(
    collection(db, SUBMISSIONS),
    where('formId', '==', String(formId)),
    where('githubUsername', '==', gh),
    limit(1)
  );

  const existing = await getDocs(q);
  if (!existing.empty) {
    // Update timestamp/status (optional) instead of throwing.
    const first = existing.docs[0];
    const data = first.data();
    await updateDoc(doc(db, SUBMISSIONS, first.id), {
      submissionTime: new Date().toISOString(),
      status: data?.status || 'Pending Analysis',
      analysisStatus: data?.analysisStatus || 'Not Started',
    });
    return { duplicate: true, message: 'Already submitted. Submission time refreshed.' };
  }

  const payload = {
    formId: String(formId),
    githubUsername: gh,
    submissionTime: new Date().toISOString(),
    status: 'Pending Analysis',
    analysisStatus: 'Not Started',
    recruiterId: null,
    createdAt: new Date().toISOString(),
  };

  const docRef = await addDoc(collection(db, SUBMISSIONS), payload);

  return { duplicate: false, message: 'Submission received.', submissionId: docRef.id };
}

export async function listSubmissionsForRecruiter({ recruiterId }) {
  if (!recruiterId) return [];
  const q = query(
    collection(db, SUBMISSIONS),
    where('recruiterId', '==', recruiterId),
    orderBy('submissionTime', 'desc')
  );

  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function deleteSubmissionById({ submissionId }) {
  if (!submissionId) return;
  await deleteDoc(doc(db, SUBMISSIONS, submissionId));
}

export async function setSubmissionAnalysisResult({ submissionId, analysisPayload }) {
  if (!submissionId) return;
  const ref = doc(db, SUBMISSIONS, submissionId);
  await updateDoc(ref, {
    analysisStatus: 'Analyzed',
    status: 'Analyzed',
    analyzedAt: new Date().toISOString(),
    analysis: analysisPayload || {},
  });
}

export async function getSubmissionByUsernameAndForm({ formId, githubUsername }) {
  const gh = normalizeUsername(githubUsername);
  const q = query(
    collection(db, SUBMISSIONS),
    where('formId', '==', String(formId)),
    where('githubUsername', '==', gh),
    limit(1)
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const first = snap.docs[0];
  return { id: first.id, ...first.data() };
}

