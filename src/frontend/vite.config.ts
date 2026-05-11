import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';

const buildInfoPath = path.resolve('./build-info.json');
let buildInfo = { version: 'v0.0.0', commit: 'unknown' };

if (fs.existsSync(buildInfoPath)) {
	buildInfo = JSON.parse(fs.readFileSync(buildInfoPath, 'utf-8'));
}

export default defineConfig({
	define: {
		__APP_VERSION__: JSON.stringify(buildInfo.version),
		__COMMIT_SHA__: JSON.stringify(buildInfo.commit)
	},

	plugins: [tailwindcss(), sveltekit()],
	server: {
		allowedHosts: true,
		proxy: {
			'/api': {
				target: 'http://127.0.0.1:8000',
				changeOrigin: true,
				rewrite: (requestPath) => requestPath.replace(/^\/api/, ''),
				ws: true
			}
		}
	},
	worker: {
		format: 'es'
	},

	build: {
		sourcemap: true,
		minify: 'terser',
		rolldownOptions: {
			output: {
				generatedCode: {
					preset: 'es5',
					symbols: true
				}
			}
		}
	}
});
