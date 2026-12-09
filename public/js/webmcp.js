/** WebMCP tool registration — loaded from BaseLayout. */
(function () {
  function register() {
    var mc = navigator.modelContext;
    if (!mc || typeof mc.registerTool !== 'function') return;
    try {
      mc.registerTool({
        name: 'cybercon_site_info',
        description: 'Return Cybercon Solutions identity and agent discovery URLs.',
        inputSchema: { type: 'object', properties: {} },
        async execute() {
          return {
            name: 'Cybercon Solutions',
            url: 'https://cybercon-solutions.com',
            llms: 'https://cybercon-solutions.com/llms.txt',
            sitemap: 'https://cybercon-solutions.com/sitemap.txt',
            privacy: 'https://cybercon-solutions.com/privacy/',
            apiCatalog: 'https://cybercon-solutions.com/.well-known/api-catalog',
            auth: 'https://cybercon-solutions.com/auth.md',
          };
        },
      });
      mc.registerTool({
        name: 'cybercon_open_path',
        description: 'Navigate to a site-relative path such as /privacy/ or /es/.',
        inputSchema: {
          type: 'object',
          properties: { path: { type: 'string' } },
          required: ['path'],
        },
        async execute(args) {
          var path = (args && args.path) || '/';
          if (!path.startsWith('/')) path = '/' + path;
          window.location.assign(path);
          return { navigated: path };
        },
      });
      mc.registerTool({
        name: 'cybercon_list_services',
        description: 'List Cybercon Solutions service categories.',
        inputSchema: { type: 'object', properties: {} },
        async execute() {
          return {
            services: [
              'Managed IT Services',
              'Cybersecurity & Compliance',
              'AI Security',
              'AI Consulting & Strategy',
              'AI Integration & Automation',
              'Conversational AI & Voice',
              'Cloud Services & Architecture',
              'IT Consulting & Strategic Leadership',
              'Backup & Disaster Recovery',
              'Web Design & Development',
            ],
          };
        },
      });
    } catch (e) {}
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', register);
  } else {
    register();
  }
})();
