import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

// Resolve Server/.env relative to this module so `node Server/dist/index.js`
// works when launched from either the Server folder or the project root.
dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });
