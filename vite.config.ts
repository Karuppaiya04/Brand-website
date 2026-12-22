import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type HtmlTagDescriptor } from 'vite'
import { site } from './src/config/site.ts'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'studio-metadata',
      transformIndexHtml() {
        const tags: HtmlTagDescriptor[] = [
          { tag: 'title', children: site.title },
          { tag: 'link', attrs: { rel: 'icon', href: site.favicon } },
          { tag: 'meta', attrs: { name: 'description', content: site.description } },
          { tag: 'meta', attrs: { property: 'og:title', content: site.title } },
          { tag: 'meta', attrs: { property: 'og:description', content: site.description } },
          { tag: 'meta', attrs: { property: 'og:type', content: 'website' } },
        ]
        if (site.canonicalUrl) {
          tags.push({ tag: 'link', attrs: { rel: 'canonical', href: site.canonicalUrl } })
        }
        return tags
      },
    },
  ],
})
