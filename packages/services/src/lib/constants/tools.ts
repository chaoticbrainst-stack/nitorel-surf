import type { AITool } from '@deta/types'

export const AI_TOOLS = [
  {
    id: 'websearch',
    name: 'Web Araması',
    icon: 'world',
    active: true,
    disabled: false
  },
  {
    id: 'surflet',
    name: 'Uygulama Oluşturma',
    icon: 'code',
    active: true,
    disabled: false
  },
  {
    id: 'image-generation',
    name: 'Görsel Oluşturma',
    icon: 'screenshot',
    active: false,
    disabled: true
  }
] as AITool[]
