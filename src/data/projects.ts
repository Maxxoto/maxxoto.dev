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

// Real data pulled from github.com/maxxoto (descriptions and star counts as of Dec 2026).
export const projects: Project[] = [
  {
    id: "p-01",
    name: "nova-ai",
    desc: "A menu-bar AI companion for your screen — box anything, ask, and get an answer that cites the capture. On-device speech, built in Rust.",
    tags: ["Rust", "AI", "Agents"],
    stars: "1 ★",
    stack: "rust / ai",
    repo: "https://github.com/maxxoto/nova-ai",
    featured: true,
  },
  {
    id: "p-02",
    name: "autopr-ai",
    desc: "AI-powered CLI that watches your repo and generates conventional commits and pull request descriptions.",
    tags: ["TypeScript", "CLI", "AI"],
    stars: "1 ★",
    repo: "https://github.com/maxxoto/autopr-ai",
  },
  {
    id: "p-03",
    name: "nodeloverust",
    desc: "Experiment: calling Rust from Node.js with neon-bindings FFI.",
    tags: ["Rust", "Node.js", "FFI"],
    stars: "1 ★",
    repo: "https://github.com/maxxoto/nodeloverust",
  },
  {
    id: "p-04",
    name: "odoo-optimize",
    desc: "Docker template to set up Odoo with reverse proxy, HAProxy/Nginx load balancing and PostgreSQL.",
    tags: ["Docker", "DevOps", "Odoo"],
    stars: "2 ★",
    repo: "https://github.com/maxxoto/odoo-optimize",
  },
  {
    id: "p-05",
    name: "ethereum-ecommerce",
    desc: "Blockchain web application using Ethereum and smart contracts.",
    tags: ["JavaScript", "Ethereum", "Web3"],
    repo: "https://github.com/maxxoto/ethereum-ecommerce",
  },
];

export const featuredProject = projects[0];
export const otherProjects = projects.slice(1);
