import { fileURLToPath } from 'node:url';

export default {
  // Lets phones on the same Wi-Fi (http://192.168.x.x:3000) load the dev server's JavaScript; without it
  // Next.js blocks those requests and the invitation doors never open. Development only.
  allowedDevOrigins: ['192.168.*.*', '10.*.*.*', '172.*.*.*'],
  agentRules: false,
  devIndicators: false,
  // Needs webpack, which is why the scripts in package.json pass --webpack.
  webpack(config, { dev, isServer }) {
    if (!dev && !isServer) {
      config.module.rules.push({
        test: /\.m?js$/,
        include: /node_modules/,
        exclude: /polyfill-nomodule/,
        enforce: 'post',
        use: fileURLToPath(new URL('./legacy-js-loader.cjs', import.meta.url)),
      });
    }
    return config;
  },
};
