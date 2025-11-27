import { defineConfig } from 'cypress'

export default defineConfig({
  env: {
    baseUrl: 'http://localhost:3000/adeuniseira/#',
    apiPath: '**/EiraSaas-Services-adeunis',
    email: 'demouser@eira.io',
    password: 'Demo@123',
  },
  component: {
    devServer: {
      framework: 'react',
      bundler: 'vite',
    },
  },

  e2e: {
    defaultBrowser: 'chrome',
    setupNodeEvents(on, config) {
      // implement node event listeners here
    },
  },
})
