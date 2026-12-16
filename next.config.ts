import type { NextConfig } from "next";

// Product photos uploaded from the admin dashboard are served from Supabase Storage.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseHost = supabaseUrl ? new URL(supabaseUrl) : null;
const supabaseIsLocal =
  !!supabaseHost && ["localhost", "127.0.0.1"].includes(supabaseHost.hostname);

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
      ...(supabaseHost
        ? [
            {
              protocol: supabaseHost.protocol.replace(":", "") as "http" | "https",
              hostname: supabaseHost.hostname,
              port: supabaseHost.port,
              pathname: "/storage/v1/object/public/**",
            },
          ]
        : []),
    ],
    // Only needed when developing against a local Supabase stack (supabase start).
    dangerouslyAllowLocalIP: supabaseIsLocal,
  },
  experimental: {
    serverActions: {
      // Prescription uploads at checkout go through a Server Action (photos are shrunk in the
      // browser first; files are capped at 4 MB). Admin product photos upload straight to Supabase.
      bodySizeLimit: "5mb",
    },
  },
};

export default nextConfig;
