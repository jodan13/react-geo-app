import { pluginLess } from '@rsbuild/plugin-less';
import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';

export default defineConfig({
  plugins: [
    pluginLess({ lessLoaderOptions: { lessOptions: { math: 'always' } } }),
    pluginReact({ swcReactOptions: { runtime: 'classic' } }),
  ],
  html: { template: './index.html' },
  source: {
    define: {
      'process.env.PUBLIC_URL': JSON.stringify(''),
    },
  },
  output: { distPath: { root: 'build' } },
  server: { host: '127.0.0.1', historyApiFallback: true },
});
