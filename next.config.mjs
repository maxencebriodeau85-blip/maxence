/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["exceljs", "@react-pdf/renderer"],
  },
};

export default nextConfig;
