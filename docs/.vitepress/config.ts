import { defineConfig } from "vitepress";

const REPO_URL = "https://github.com/umn-aigw/documentation";

export default defineConfig({
  lang: "en-US",
  title: "University of Minnesota AI Gateway Documentation",
  description: "AI Gateway platform at the University of Minnesota.",
  base: "/",
  cleanUrls: true,
  vite: {
    resolve: {
      alias: [
        {
          find: /^@umn-latis\/cla-vue-template$/,
          replacement: "@umn-latis/cla-vue-template/dist/index.js"
        }
      ]
    }
  },
  lastUpdated: true,
  sitemap: {
    hostname: "https://aigateway.umn.edu"
  },
  themeConfig: {
    aside: false,
    logo: "/images/logo.png",
    siteTitle: "AI Gateway",
    nav: [
      { text: "Home", link: "/" },
      { text: "Documentation", link: "/gateway/getting-started" },
      {
        text: "Request Access",
        link: "https://tdx.umn.edu/TDClient/31/Portal/Requests/Service/710/AI-Gateway-Request/Request"
      },
      { text: "Gateway UI", link: "https://api.aigateway.umn.edu/ui/" },  
      { text: "AI Hub", link: "https://ai.umn.edu" }
    ],
    sidebar: {
      "/": [
        {
          text: "AI Gateway",
          items: [
            { text: "Overview", link: "/" },
            { text: "Getting Started", link: "/gateway/getting-started" },
            { text: "API Keys and Access", link: "/gateway/using-api-keys" },
            { text: "Sign In With Entra ID (Coming Soon)", link: "/gateway/keyless-access" },
            { text: "How to Get a Token (Coming Soon)", link: "/gateway/how-to-get-a-token" },
            { text: "Models, Pricing, and Limits", link: "/gateway/models-and-costs" },
            { text: "Coding Tools Integration", link: "/gateway/coding-tools" },
            { text: "Support and Roadmap", link: "/gateway/support-and-roadmap" },
            { text: "Privacy and Data Collection", link: "/gateway/privacy" },
            { text: "Course Access", link: "/gateway/courses" },
            { text: "Change Log", link: "/gateway/changelog" }
          ]
        }
      ]
    },
    socialLinks: [{ icon: "github", link: REPO_URL }],
    editLink: {
      pattern: `${REPO_URL}/edit/main/docs/:path`,
      text: "Edit this page on GitHub"
    },
    footer: {
      message: "The University of Minnesota's AI Gateway supports research, teaching, learning, and administration.",
      copyright: "Copyright 2026 Regents of the University of Minnesota"
    },
    search: {
      provider: "local"
    }
  }
});
