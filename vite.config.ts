import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import electron from 'vite-plugin-electron/simple'

export default defineConfig({
     plugins: [
          // The React and Tailwind plugins are both required for Make, even if
          // Tailwind is not being actively used – do not remove them
          react(),
          tailwindcss(),
          electron({
               main: {
                    // Trỏ tới file main của Electron bạn vừa tạo
                    entry: 'electron/main.ts',
               }
          })
     ],
     resolve: {
          alias: {
               // Alias @ to the src directory
               '@': path.resolve(__dirname, './src'),
          },
     },

     // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
     assetsInclude: ['**/*.svg', '**/*.csv'],
})
