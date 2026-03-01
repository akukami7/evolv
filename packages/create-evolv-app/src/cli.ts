#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import minimist from 'minimist';
import prompts from 'prompts';
import pc from 'picocolors';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function init() {
    const args = minimist(process.argv.slice(2));
    let projectName = args._[0];
    let template = args.template;
    let pkgManager = args['pkg-manager'];

    if (!projectName) {
        const res = await prompts({
            type: 'text',
            name: 'projectName',
            message: 'Project name:',
            initial: 'my-evolv-app'
        });
        projectName = res.projectName;
    }

    if (!template) {
        const res = await prompts({
            type: 'select',
            name: 'template',
            message: 'Select a template:',
            choices: [
                { title: 'Basic React', value: 'basic-react' },
                { title: 'Basic Vue', value: 'basic-vue' },
                { title: 'Basic Svelte', value: 'basic-svelte' },
                { title: 'Blog', value: 'blog' },
                { title: 'API Only', value: 'api-only' }
            ]
        });
        template = res.template;
    }

    if (!pkgManager) {
        const res = await prompts({
            type: 'select',
            name: 'pkgManager',
            message: 'Select a package manager:',
            choices: [
                { title: 'pnpm', value: 'pnpm' },
                { title: 'npm', value: 'npm' },
                { title: 'yarn', value: 'yarn' }
            ]
        });
        pkgManager = res.pkgManager;
    }

    if (!projectName || !template || !pkgManager) {
        console.log(pc.red('Operation cancelled'));
        return;
    }

    const targetDir = path.resolve(process.cwd(), projectName);

    if (fs.existsSync(targetDir)) {
        console.log(pc.red(`Directory ${projectName} already exists.`));
        process.exit(1);
    }

    fs.mkdirSync(targetDir, { recursive: true });

    const templateDir = path.resolve(__dirname, '../templates', template);

    const copyDir = (src: string, dest: string) => {
        fs.mkdirSync(dest, { recursive: true });
        for (const file of fs.readdirSync(src)) {
            const srcFile = path.resolve(src, file);
            const destFile = path.resolve(dest, file);
            if (fs.statSync(srcFile).isDirectory()) {
                copyDir(srcFile, destFile);
            } else {
                let content = fs.readFileSync(srcFile, 'utf-8');
                content = content.replace(/__APP_NAME__/g, projectName);
                fs.writeFileSync(destFile, content);
            }
        }
    };

    if (fs.existsSync(templateDir)) {
        copyDir(templateDir, targetDir);
    } else {
        console.log(pc.yellow(`Template files not found at ${templateDir}. Proceeding to generate package configuration only.`));
    }

    const gitignore = `node_modules\ndist\n.evolv\n.env\n`;
    fs.writeFileSync(path.join(targetDir, '.gitignore'), gitignore);

    const pkg: any = {
        name: projectName,
        version: '0.0.0',
        private: true,
        scripts: {
            dev: 'evolv dev',
            build: 'evolv build',
            start: 'evolv start'
        },
        dependencies: {
            '@evolv/core': 'workspace:*',
            '@evolv/cli': 'workspace:*'
        }
    };

    if (template === 'basic-react' || template === 'blog') {
        pkg.dependencies['react'] = '^18.2.0';
        pkg.dependencies['react-dom'] = '^18.2.0';
        pkg.dependencies['@evolv/react'] = 'workspace:*';
        pkg.devDependencies = {
            '@types/react': '^18.2.0',
            '@types/react-dom': '^18.2.0',
            'typescript': '^5.0.0'
        };
    } else if (template === 'basic-vue') {
        pkg.dependencies['vue'] = '^3.0.0';
        pkg.dependencies['@vue/server-renderer'] = '^3.0.0';
        pkg.dependencies['@evolv/vue'] = 'workspace:*';
        pkg.devDependencies = {
            '@vitejs/plugin-vue': '^5.0.0',
            '@evolv/build': 'workspace:*',
            'typescript': '^5.0.0'
        };
    } else if (template === 'basic-svelte') {
        pkg.dependencies['svelte'] = '^4.0.0';
        pkg.dependencies['@evolv/svelte'] = 'workspace:*';
        pkg.devDependencies = {
            '@sveltejs/vite-plugin-svelte': '^3.0.0',
            '@evolv/build': 'workspace:*',
            'typescript': '^5.0.0'
        };
    } else {
        pkg.devDependencies = {
            'typescript': '^5.0.0'
        };
    }

    fs.writeFileSync(path.join(targetDir, 'package.json'), JSON.stringify(pkg, null, 2));

    try {
        spawnSync('git', ['init'], { cwd: targetDir, stdio: 'ignore' });
    } catch (e) {
        // Ignore git init failure
    }

    console.log(`\n${pc.green('Success!')} Created ${projectName} at ${targetDir}`);
    console.log('\nInside that directory, you can run several commands:\n');
    console.log(`  ${pc.cyan(`${pkgManager} install`)}`);
    console.log(`  ${pc.cyan(`${pkgManager} run dev`)}`);
    console.log('\nGet started by typing:\n');
    console.log(`  ${pc.cyan(`cd ${projectName}`)}`);
    console.log(`  ${pc.cyan(`${pkgManager} install`)}`);
    console.log(`  ${pc.cyan(`${pkgManager} run dev`)}`);
    console.log();
}

init().catch(console.error);
