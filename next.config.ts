import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Travel was removed from the site; old links land on the checkout (Traveling is an add-on there)
  async redirects() {
    return [{ source: "/travel", destination: "/", permanent: true }];
  },
};

export default nextConfig;
