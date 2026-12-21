export default {
  // Lets phones on the same Wi-Fi (http://192.168.x.x:3000) load the dev server's JavaScript; without it
  // Next.js blocks those requests and the invitation doors never open. Development only.
  allowedDevOrigins: ['192.168.*.*', '10.*.*.*', '172.*.*.*'],
  agentRules: false,
  devIndicators: false,
};
