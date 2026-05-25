import { defineConfig } from "vitepress";

export default defineConfig({
  title: "SoftModeler",
  description: "Flowable-first BPMN 2.0 Modeler",

  themeConfig: {
    nav: [
      { text: "Guide", link: "/guide/getting-started" },
      { text: "API", link: "/api/modeler-core" },
      { text: "Examples", link: "/examples/basic-modeler" },
    ],

    sidebar: {
      "/guide/": [
        {
          text: "Guide",
          items: [
            { text: "Getting Started", link: "/guide/getting-started" },
            {
              text: "Flowable Extensions",
              link: "/guide/flowable-extensions",
            },
          ],
        },
      ],
      "/api/": [
        {
          text: "API Reference",
          items: [
            { text: "Modeler Core", link: "/api/modeler-core" },
            { text: "Validators", link: "/api/validators" },
            { text: "Properties Panel", link: "/api/properties-panel" },
          ],
        },
      ],
      "/examples/": [
        {
          text: "Examples",
          items: [
            { text: "Basic Modeler", link: "/examples/basic-modeler" },
            { text: "Custom Palette", link: "/examples/custom-palette" },
          ],
        },
      ],
    },

    socialLinks: [
      { icon: "github", link: "https://github.com/softmodeler/softmodeler" },
    ],
  },
});
