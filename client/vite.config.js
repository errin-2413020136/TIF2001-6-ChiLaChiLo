import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Tailwind plugin is temporarily disabled so Vite can start
// even when npm cannot reach registry.npmjs.org.
export default defineConfig({ plugins: [react()] })
