export interface Project {
  id: string;
  name: string;
  desc: string;
  tags: string[];
  stars?: string;
  stack?: string;
  repo: string;
  featured?: boolean;
}

export const projects: Project[] = [
  {
    id: "p-01",
    name: "nova-ai",
    desc: "Agentic AI framework built from scratch in pure Python: raw LLM tool calling and reasoning loops, no frameworks.",
    tags: ["Python", "LLM", "Agents"],
    stars: "1.2k ★",
    stack: "python / llm / agents",
    repo: "https://github.com/maxxoto/nova-ai",
    featured: true,
  },
  {
    id: "p-02",
    name: "autopr-ai",
    desc: "Automated pull request CLI with AI code review and PR generation straight from the terminal.",
    tags: ["TypeScript", "CLI", "AI"],
    stars: "840 ★",
    repo: "https://github.com/maxxoto/autopr-ai",
  },
  {
    id: "p-03",
    name: "nodeloverust",
    desc: "Experimental FFI bridge between Node.js and Rust via neon-bindings.",
    tags: ["Rust", "Node.js", "FFI"],
    stars: "310 ★",
    repo: "https://github.com/maxxoto/nodeloverust",
  },
  {
    id: "p-04",
    name: "odoo-optimize",
    desc: "Production-ready Docker template for Odoo with HAProxy, Nginx and PostgreSQL.",
    tags: ["Docker", "DevOps", "Odoo"],
    repo: "https://github.com/maxxoto/odoo-optimize",
  },
  {
    id: "p-05",
    name: "ethereum-ecommerce",
    desc: "Blockchain-powered storefront using Ethereum smart contracts.",
    tags: ["Solidity", "Web3"],
    repo: "https://github.com/maxxoto/ethereum-ecommerce",
  },
];

export const featuredProject = projects[0];
export const otherProjects = projects.slice(1);
