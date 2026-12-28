import type { NextConfig } from "next";
import { resolve } from "node:path";

try {
  process.loadEnvFile(resolve(process.cwd(), "../backend/.env"));
} catch (error) {
  if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
}

const config: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
};

export default config;
