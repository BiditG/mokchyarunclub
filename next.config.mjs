const nextConfig = {
  distDir: process.env.NEXT_BUILD_CHECK === "1" ? ".next-build-check" : ".next",
};
export default nextConfig;
