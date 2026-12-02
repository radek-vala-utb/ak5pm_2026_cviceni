import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { parseEnv } from 'node:util';

// Skript uložte do scripts/ v kořeni vlastní aplikace.
const projectRoot = new URL('../', import.meta.url);
let env;
try {
  env = parseEnv(readFileSync(new URL('.env', projectRoot), 'utf8'));
} catch {
  console.error('Nelze načíst .env. Vytvořte jej podle .env.example v kořeni aplikace.');
  process.exit(1);
}

// Do klientské aplikace propustíme pouze webovou konfiguraci Firebase.
const fields = {
  apiKey: 'FIREBASE_API_KEY',
  authDomain: 'FIREBASE_AUTH_DOMAIN',
  projectId: 'FIREBASE_PROJECT_ID',
  storageBucket: 'FIREBASE_STORAGE_BUCKET',
  messagingSenderId: 'FIREBASE_MESSAGING_SENDER_ID',
  appId: 'FIREBASE_APP_ID',
};
const missing = Object.values(fields).filter((key) => !env[key]?.trim());
if (missing.length > 0) {
  console.error(`Doplňte v .env: ${missing.join(', ')}`);
  process.exit(1);
}

const config = Object.fromEntries(
  Object.entries(fields).map(([field, key]) => [field, env[key].trim()]),
);
mkdirSync(new URL('src/app/', projectRoot), { recursive: true });
writeFileSync(
  new URL('src/app/firebase.config.ts', projectRoot),
  '// Generováno z .env. Neupravujte ručně a necommitujte.\n'
    + `export const firebaseConfig = ${JSON.stringify(config, null, 2)};\n`,
  'utf8',
);
console.log('Firebase konfigurace připravena.');
