#!/usr/bin/env node

import { cac } from 'cac';
import pc from 'picocolors';

const cli = cac('evolv');

cli.version('0.1.0');

cli
  .command('dev', 'Start development server')
  .option('-p, --port <port>', 'Port to listen on', { default: 3000 })
  .option('-H, --host <host>', 'Host to bind to', { default: 'localhost' })
  .option('--root <dir>', 'App root directory (default: cwd)', { default: '' })
  .action(async (options: { port: number; host: string; root: string }) => {
    console.log(pc.cyan('Starting Evolv dev server...'));
    const { startDevServer } = await import('./commands/dev.js');
    await startDevServer({
      port: options.port,
      host: options.host,
      root: options.root || process.cwd(),
    });
  });

cli
  .command('build', 'Build for production')
  .option('--json', 'Print full build result JSON')
  .option('--debug', 'Verbose debug output')
  .option('--outDir <dir>', 'Output directory', { default: 'dist' })
  .option('--root <dir>', 'App root directory (default: cwd)', { default: '' })
  .option('--report', 'Generate bundle insights report')
  .action(async (options: { outDir: string; root: string; report?: boolean }) => {
    console.log(pc.cyan('Building for production...'));
    const { buildProduction } = await import('./commands/build.js');
    await buildProduction({
      outDir: options.outDir,
      root: options.root || process.cwd(),
      report: options.report,
    });
  });

cli
  .command('start', 'Start production server')
  .option('-p, --port <port>', 'Port to listen on', { default: 3000 })
  .option('--root <dir>', 'App root directory (default: cwd)', { default: '' })
  .action(async (options: { port: number; root: string }) => {
    console.log(pc.cyan('Starting production server...'));
    const { startProductionServer } = await import('./commands/start.js');
    await startProductionServer({
      port: options.port,
      root: options.root || process.cwd(),
    });
  });

cli.help();

cli.parse();
