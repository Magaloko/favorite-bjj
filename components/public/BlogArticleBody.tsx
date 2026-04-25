import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import Script from 'next/script'
import type { BlogPost } from '@/app/actions/blog'

const proseClasses =
  '[&_h2]:mt-8 [&_h2]:border-l-[3px] [&_h2]:border-primary [&_h2]:pl-3 [&_h2]:text-sm [&_h2]:font-black [&_h2]:uppercase [&_h2]:tracking-widest [&_p]:mt-4 [&_p]:text-sm [&_p]:leading-relaxed [&_p]:text-foreground [&_blockquote]:mt-6 [&_blockquote]:border-l-[3px] [&_blockquote]:border-primary [&_blockquote]:bg-muted [&_blockquote]:px-4 [&_blockquote]:py-3 [&_blockquote]:italic [&_blockquote]:text-sm [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:text-sm [&_li]:mt-1 [&_a]:text-primary [&_a]:underline [&_iframe]:mt-6 [&_iframe]:w-full [&_iframe]:rounded'

function isHtml(body: string) {
  return body.trimStart().startsWith('<')
}

export function BlogArticleBody({ post }: { post: BlogPost }) {
  const hasInstagram = isHtml(post.body) && post.body.includes('instagram-media')

  return (
    <article>
      {post.cover_image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={post.cover_image_url} alt={post.title} className="mb-8 w-full object-cover" style={{ maxHeight: 360 }} />
      )}

      <div className={proseClasses}>
        {isHtml(post.body) ? (
          // TipTap HTML output
          <div dangerouslySetInnerHTML={{ __html: post.body }} />
        ) : (
          // Legacy Markdown
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.body}</ReactMarkdown>
        )}
      </div>

      {/* Instagram embed script — only loaded when post contains Instagram embeds */}
      {hasInstagram && (
        <Script
          src="https://www.instagram.com/embed.js"
          strategy="lazyOnload"
          onLoad={() => {
            if (typeof window !== 'undefined' && (window as any).instgrm) {
              (window as any).instgrm.Embeds.process()
            }
          }}
        />
      )}

      {post.tags.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-2">
          {post.tags.map(tag => (
            <span key={tag} className="bg-foreground px-3 py-1 text-[9px] font-black uppercase tracking-widest text-background">
              {tag}
            </span>
          ))}
        </div>
      )}
    </article>
  )
}
