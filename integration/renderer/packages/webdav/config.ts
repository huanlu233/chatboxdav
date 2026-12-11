import platform from '@/platform'
import { webDavUrls } from './client'
import type { WebDavConfig } from './types'

const CONFIG_KEY = 'webdav-connection-v1'
let sessionPassword: string | undefined

export const emptyWebDavConfig: WebDavConfig = {
  serverUrl: '',
  remotePath: 'Chatbox',
  username: '',
  password: '',
  rememberPassword: false,
}

export async function loadWebDavConfig(): Promise<WebDavConfig> {
  const stored = await platform.getStoreValue(CONFIG_KEY)
  if (!stored || typeof stored !== 'object') return { ...emptyWebDavConfig }
  const values = stored as Record<string, unknown>
  return {
    serverUrl: typeof values.serverUrl === 'string' ? values.serverUrl : '',
    remotePath: typeof values.remotePath === 'string' ? values.remotePath : 'Chatbox',
    username: typeof values.username === 'string' ? values.username : '',
    password: sessionPassword ?? (typeof values.password === 'string' ? values.password : ''),
    rememberPassword: values.rememberPassword === true,
  }
}

export async function saveWebDavConfig(config: WebDavConfig): Promise<void> {
  webDavUrls(config)
  await platform.setStoreValue(CONFIG_KEY, {
    ...config,
    serverUrl: config.serverUrl.trim(),
    remotePath: config.remotePath.trim(),
    password: config.rememberPassword ? config.password : '',
  })
  sessionPassword = config.password
}

export async function forgetWebDavConfig(): Promise<void> {
  await platform.delStoreValue(CONFIG_KEY)
  sessionPassword = undefined
}
