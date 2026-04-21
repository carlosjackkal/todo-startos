import { setupManifest } from '@start9labs/start-sdk'
import { long, short } from './i18n'

export const manifest = setupManifest({
  id: 'myapp',
  title: 'My App',
  license: 'MIT',
  icon: './icon.svg',
  packageRepo: 'https://github.com/example/myapp-startos',
  upstreamRepo: 'https://github.com/example/myapp',
  marketingUrl: 'https://example.com/',
  donationUrl: null,
  docsUrls: ['https://github.com/example/myapp/blob/main/README.md'],
  description: { short, long },
  volumes: ['main', 'db'],
  images: {
    postgres: {
      source: { dockerTag: 'postgres:16-alpine' },
      arch: ['x86_64', 'aarch64'],
    },
    api: {
      source: { dockerBuild: { workdir: './api' } },
      arch: ['x86_64', 'aarch64'],
    },
    frontend: {
      source: { dockerBuild: { workdir: './frontend' } },
      arch: ['x86_64', 'aarch64'],
    },
  },
  alerts: {
    install: null,
    update: null,
    uninstall: null,
    restore: null,
    start: null,
    stop: null,
  },
  dependencies: {},
})
