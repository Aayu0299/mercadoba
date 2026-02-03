import createNextIntlPlugin from "next-intl/plugin";
import withPWA from "next-pwa";

const withNextIntl = createNextIntlPlugin();

// PWA plugin config
const withPWAPlugin = withPWA({
  dest: "public",
  register: true,
  skipWaiting: true,
});

const remotePatterns = JSON.parse(
  process.env.NEXT_PUBLIC_IMAGE_REMOTE_PATTERNS || "[]"
);

// /* @type {import('next').NextConfig} /
// const nextConfig = {
//   images: {
//     remotePatterns: remotePatterns,
//   },
// };

const baseConfig = {
  images: {
    remotePatterns: remotePatterns,
  },
};

// export default withNextIntl(nextConfig);
export default withNextIntl(withPWAPlugin(baseConfig));
