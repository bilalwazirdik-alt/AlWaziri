// Paste your Firebase web app config here (Firebase console > Project settings > Your apps).
// While apiKey starts with YOUR_, AlWaziri runs in offline demo mode with sample data.
export default {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_PROJECT.firebaseapp.com',
  projectId: 'YOUR_PROJECT',
  storageBucket: 'YOUR_PROJECT.appspot.com',
  messagingSenderId: 'YOUR_SENDER_ID',
  appId: 'YOUR_APP_ID',
  // Public pages from the /site folder, deployed with `firebase deploy --only hosting`.
  legal: {
    privacy: 'https://YOUR_PROJECT.web.app/privacy.html',
    terms: 'https://YOUR_PROJECT.web.app/terms.html',
    deleteAccount: 'https://YOUR_PROJECT.web.app/delete-account.html'
  }
};
