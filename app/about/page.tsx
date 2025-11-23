/**
 * About Page
 *
 * Simple about page with personal information.
 */

import { Github, Twitter, Linkedin, Mail } from 'lucide-react'

export default function AboutPage() {
  return (
    <div className="container mx-auto max-w-4xl px-4">
      <header className="mb-12">
        <h1 className="font-playfair mb-4 text-5xl font-bold text-white md:text-6xl">
          About Me
        </h1>
        <p className="text-xl text-gray-300">
          Full-Stack Developer & UI/UX Enthusiast
        </p>
      </header>

      <div className="prose prose-invert prose-lg max-w-none">
        <p className="text-gray-300">
          Hi! I'm a passionate full-stack developer with a keen eye for design and user experience.
          I specialize in building modern web applications using cutting-edge technologies.
        </p>

        <h2 className="font-playfair mt-8 text-3xl font-semibold text-white">
          What I Do
        </h2>

        <ul className="text-gray-300">
          <li>Build performant, accessible web applications</li>
          <li>Design intuitive user interfaces with modern frameworks</li>
          <li>Optimize for speed, SEO, and user experience</li>
          <li>Share knowledge through blog posts and open source</li>
        </ul>

        <h2 className="font-playfair mt-8 text-3xl font-semibold text-white">
          Tech Stack
        </h2>

        <p className="text-gray-300">
          I work with a variety of technologies including Next.js, React, TypeScript, Node.js,
          PostgreSQL, and more. Always learning and exploring new tools to build better products.
        </p>

        <h2 className="font-playfair mt-8 text-3xl font-semibold text-white">
          Get in Touch
        </h2>

        <div className="mt-6 flex flex-wrap gap-4">
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white transition-colors hover:bg-white/10"
          >
            <Github className="h-5 w-5" />
            GitHub
          </a>

          <a
            href="https://twitter.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white transition-colors hover:bg-white/10"
          >
            <Twitter className="h-5 w-5" />
            Twitter
          </a>

          <a
            href="https://linkedin.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white transition-colors hover:bg-white/10"
          >
            <Linkedin className="h-5 w-5" />
            LinkedIn
          </a>

          <a
            href="mailto:hello@example.com"
            className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white transition-colors hover:bg-white/10"
          >
            <Mail className="h-5 w-5" />
            Email
          </a>
        </div>
      </div>
    </div>
  )
}
