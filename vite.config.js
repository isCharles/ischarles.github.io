import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { story } from './src/data/daybreak.js'

// [https://vitejs.dev/config/](https://vitejs.dev/config/)
export default defineConfig({
  plugins: [react(), {
    name: 'daybreak-print',
    transformIndexHtml(html, ctx) {
      if (ctx.path !== '/index.html' && ctx.path !== '/') return html
      const paragraphs = story.map(line => '<p>' + line.replaceAll('&','&amp;').replaceAll('<','&lt;') + '</p>').join('')
      return html.replace('<!--daybreak-->', paragraphs)
    },
  }],
  base: "/", // 这里的斜杠非常重要
  build: {
    rollupOptions: { input: { portfolio: 'index.html', ardor: 'ardor/index.html' } },
  },
})
