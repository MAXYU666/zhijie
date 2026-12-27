import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: './' 让构建产物在 GitHub Pages 的任意路径下都能正确取到资源
export default defineConfig({
  plugins: [react()],
  base: './',
})
