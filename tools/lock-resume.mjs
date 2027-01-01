// Locks the résumé. The readable version never goes in this repo, because the repo is public: it's kept privately, and this
// writes only a scrambled copy (AES-256-GCM) to resume/resume.json. The page opens it with the key in the private link:
//   https://papamabotja.com/resume/#<key>      (the part after # is never sent to any server)
// RESUME_KEY=<key> node tools/lock-resume.mjs <readable.html>     lock it again after an edit, same link
// node tools/lock-resume.mjs --new-key                            print a fresh key; using it stops the old link working
import fs from 'node:fs';
import { randomBytes, createCipheriv } from 'node:crypto';
if (process.argv[2] === '--new-key') { console.log(randomBytes(32).toString('base64url')); process.exit(); }
const key = Buffer.from(process.env.RESUME_KEY || '', 'base64url'), file = process.argv[2];
if (key.length !== 32 || !file) { console.error('Needs RESUME_KEY (32 bytes) and the readable file'); process.exit(1); }
const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', key, iv), body = Buffer.concat([c.update(fs.readFileSync(file)), c.final(), c.getAuthTag()]);
fs.writeFileSync(new URL('../resume/resume.json', import.meta.url), JSON.stringify({ iv: iv.toString('base64'), data: body.toString('base64') }) + '\n');
console.log('locked', body.length, 'bytes');
