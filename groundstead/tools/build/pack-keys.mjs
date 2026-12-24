#!/usr/bin/env node
// Generates the Ed25519 key pair for signed offline packs (GS-H12, D-30). Run once by the owner; the pair is printed
// to the terminal only - nothing is written to disk and nothing is committed. Then set, on the hosting provider:
//   GROUNDSTEAD_PACK_PRIVATE_KEY   = the PKCS8 PEM block (build secret, never public)
//   NEXT_PUBLIC_GROUNDSTEAD_PACK_PUBLIC_KEY = the base64url raw public key (build env, embedded in pages)
// The build refuses to sign when only one of the two is set, and refuses a pair whose keys do not match.
import { generateKeyPairSync } from 'node:crypto';

const { privateKey, publicKey } = generateKeyPairSync('ed25519');
const publicRaw = Buffer.from(publicKey.export({ format: 'jwk' }).x ?? '', 'base64url').toString('base64');
const privatePem = privateKey.export({ format: 'pem', type: 'pkcs8' }).toString();

console.log('Offline pack signing keys (Ed25519) - shown once, not stored anywhere:');
console.log('');
console.log('GROUNDSTEAD_PACK_PRIVATE_KEY=');
console.log(privatePem.trimEnd());
console.log('');
console.log(`NEXT_PUBLIC_GROUNDSTEAD_PACK_PUBLIC_KEY=${publicRaw}`);
console.log('');
console.log('Set the private key as a build SECRET and the public key as a build ENV VAR, then rebuild.');
console.log('After the deploy, check that postbuild logs "signed" (not UNSIGNED) for both locales.');
