import http from 'http';

const urlArg = process.argv[2] || 'http://localhost:3000';
const url = new URL(urlArg);

const DURATION_MS = 5000;
const CONCURRENCY = 50;

console.log(`[Bench] Starting benchmark against ${url.href}... (Concurrency: ${CONCURRENCY}, Duration: ${DURATION_MS / 1000}s)`);

let reqCount = 0;
let errCount = 0;
const start = Date.now();
const latencies = [];

function request() {
    return new Promise((resolve) => {
        const reqStart = Date.now();
        const req = http.get({
            hostname: url.hostname,
            port: url.port || 80,
            path: url.pathname + url.search,
            agent: false
        }, (res) => {
            res.on('data', () => { });
            res.on('end', () => {
                reqCount++;
                latencies.push(Date.now() - reqStart);
                resolve();
            });
        });

        req.on('error', () => {
            errCount++;
            resolve();
        });

        req.end();
    });
}

async function worker() {
    while (Date.now() - start < DURATION_MS) {
        await request();
    }
}

async function run() {
    const workers = [];
    for (let i = 0; i < CONCURRENCY; i++) {
        workers.push(worker());
    }
    await Promise.all(workers);

    const elapsed = (Date.now() - start) / 1000;
    latencies.sort((a, b) => a - b);

    const reqSec = (reqCount / elapsed).toFixed(2);
    const avgLatency = (latencies.reduce((a, b) => a + b, 0) / latencies.length).toFixed(2);
    const p95 = latencies[Math.floor(latencies.length * 0.95)] || 0;

    console.log(`\n--- Benchmark Results ---`);
    console.log(`Total Requests: ${reqCount}`);
    console.log(`Errors:         ${errCount}`);
    console.log(`Req/Sec:        ${reqSec}`);
    console.log(`Avg Latency:    ${avgLatency} ms`);
    console.log(`P95 Latency:    ${p95} ms`);
}

run();
