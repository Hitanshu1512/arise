/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The app was renamed from ARISE to Uprank. Old addresses forward to the new
  // one, keeping the path, so bookmarks and installed apps still work and
  // sign-in stays on a single address.
  async redirects() {
    return ["arise-hitanshu.vercel.app", "arise-eosin-seven.vercel.app", "arise-hitanshu1512.vercel.app"].map((host) => ({
      source: "/:path*",
      has: [{ type: "host", value: host }],
      destination: "https://uprank-hitanshu.vercel.app/:path*",
      permanent: false,
    }));
  },
};

export default nextConfig;
