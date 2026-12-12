import type { SlashMenuItem } from './types'

export const BUILT_IN_SLASH_COMMANDS = [
  {
    id: 'plain-text',
    icon: 'paragraph',
    title: 'Düz Metin',
    section: 'Ekle',
    keywords: ['plain', 'text', 'paragraph', 'p'],
    command: (_, editor, range) => {
      editor.chain().focus().deleteRange(range).setParagraph().run()
    }
  },
  {
    id: 'heading-1',
    icon: 'h1',
    title: 'Başlık 1',
    section: 'Ekle',
    keywords: ['1', 'first', 'heading', 'title', 'header', '#'],
    tagline: '#',
    command: (_, editor, range) => {
      editor.chain().focus().deleteRange(range).setNode('heading', { level: 1 }).run()
    }
  },
  {
    id: 'heading-2',
    icon: 'h2',
    title: 'Başlık 2',
    section: 'Ekle',
    keywords: ['2', 'second', 'heading', 'title', 'header', '##'],
    tagline: '##',
    command: (_, editor, range) => {
      editor.chain().focus().deleteRange(range).setNode('heading', { level: 2 }).run()
    }
  },
  {
    id: 'heading-3',
    icon: 'h3',
    title: 'Başlık 3',
    section: 'Ekle',
    keywords: ['3', 'third', 'heading', 'title', 'header', '###'],
    tagline: '###',
    command: (_, editor, range) => {
      editor.chain().focus().deleteRange(range).setNode('heading', { level: 3 }).run()
    }
  },
  {
    id: 'list-bulleted',
    icon: 'list',
    title: 'Madde İşaretli Liste',
    section: 'Ekle',
    keywords: ['list', 'bullet', '-', 'unordered', '•'],
    tagline: '‒',
    command: (_, editor, range) => {
      editor.chain().deleteRange(range).focus().toggleBulletList().run()
    }
  },
  {
    id: 'list-numbered',
    icon: 'list-numbered',
    title: 'Numaralı Liste',
    section: 'Ekle',
    keywords: [
      'list',
      'numbered',
      'ordered',
      '1.',
      '2.',
      '3.',
      '4.',
      '5.',
      '6.',
      '7.',
      '8.',
      '9.',
      '10.'
    ],
    tagline: '1.',
    command: (_, editor, range) => {
      editor.chain().deleteRange(range).focus().toggleOrderedList().run()
    }
  },
  {
    id: 'list-tasks',
    icon: 'list-check',
    title: 'Yapılacaklar Listesi',
    section: 'Ekle',
    keywords: ['list', 'tasks', 'to do', 'checked', 'unchecked', '[]'],
    tagline: '[]',
    command: (_, editor, range) => {
      editor.chain().deleteRange(range).focus().toggleTaskList().run()
    }
  },
  {
    id: 'details-block',
    icon: 'list-details',
    title: 'Açılır Liste',
    section: 'Ekle',
    keywords: ['list', 'block', '>', 'details', 'summary'],
    tagline: '>',
    command: (_, editor, range) => {
      editor.chain().deleteRange(range).focus().setDetails().run()
    }
  },
  {
    id: 'table-block',
    icon: 'table',
    title: 'Tablo',
    section: 'Ekle',
    keywords: ['table', 'grid', '|'],
    tagline: '',
    command: (_, editor, range) => {
      editor.chain().deleteRange(range).focus().insertTable().run()
    }
  },
  {
    id: 'blockquote',
    icon: 'quote',
    title: 'Alıntı',
    section: 'Ekle',
    keywords: ['quote', '|'],
    tagline: '|',
    command: (_, editor, range) => {
      editor.chain().deleteRange(range).focus().toggleBlockquote().run()
    }
  },
  {
    id: 'code-block',
    icon: 'code-block',
    title: 'Kod Bloğu',
    section: 'Ekle',
    keywords: ['code', 'block', '```'],
    tagline: '```',
    command: (_, editor, range) => {
      editor.chain().deleteRange(range).focus().toggleCodeBlock().run()
    }
  },
  {
    id: 'divider',
    icon: 'minus',
    title: 'Ayırıcı',
    section: 'Ekle',
    keywords: ['divider', 'horizontal rule', 'line', '---'],
    tagline: '---',
    command: (_, editor, range) => {
      editor.chain().deleteRange(range).focus().setHorizontalRule().run()
    }
  }
] as SlashMenuItem[]
