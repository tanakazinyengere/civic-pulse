import './load-env.mjs';
import { migrate } from './schema.mjs';

await migrate();
console.log('[migrate] schema is up to date.');
process.exit(0);
