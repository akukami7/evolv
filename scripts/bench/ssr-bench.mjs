import { execSync } from 'child_process';
import path from 'path';

console.log(`[SSR Bench] Running 100 SSR queries to Basic React Example...`);

const start = Date.now();
let success = 0;

for (let i = 0; i < 100; i++) {
    try {
        execSync(`curl -s http://localhost:3000 > /dev/null`);
        success++;
    } catch (e) {
        // failed
    }
}

const elapsed = (Date.now() - start);
const avg = elapsed / 100;

console.log(`\n--- SSR Benchmark Results ---`);
console.log(`Successful Req: ${success}`);
console.log(`Total Time:     ${elapsed} ms`);
console.log(`Avg Route Time: ${avg} ms`);
