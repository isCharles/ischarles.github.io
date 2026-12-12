import { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { blogs } from '../data/blogs';
import { GitHubComments } from '../components/GitHubComments';

export default function Reader({ blog }) {
  const line = useRef(null);
  const article = useRef(null);
  const next = blogs[(blogs.indexOf(blog)+1)%blogs.length];
  useEffect(() => {
    document.title = blog.title + ' · Charles Yang';
    function update() {
      const end = article.current.getBoundingClientRect().bottom + scrollY - innerHeight;
      line.current.style.transform = 'scaleX('+Math.min(1,scrollY / Math.max(1,end))+')';
    }
    const resize = new ResizeObserver(update);
    resize.observe(article.current);
    window.addEventListener('scroll',update,{passive:true});
    window.addEventListener('resize',update);
    return () => {
      resize.disconnect();
      window.removeEventListener('scroll',update);
      window.removeEventListener('resize',update);
    };
  },[blog]);
  return <div className="reader">
    <nav><a href="#thoughts">← Marginalia</a><a href="#contact">Say hello ↗</a><i ref={line}/></nav>
    <main lang="zh-CN">
      <p className="chapter">{blog.date} / {blog.category}</p>
      <h1>{blog.title}</h1>
      <p className="lead">{blog.preview}</p>
      <article className="markdown" ref={article}><ReactMarkdown remarkPlugins={[remarkGfm]}>{blog.body}</ReactMarkdown></article>
      <a className="next" href={'#/blog/'+next.slug}><small>下一篇 ↗</small>{next.title}</a>
      <GitHubComments repo="isCharles/ischarles.github.io" issueTerm="url" theme="github-light" label="blog-comment"/>
    </main>
  </div>;
}
