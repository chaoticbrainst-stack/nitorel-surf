<script lang="ts">
  import { Dropdown, type DropdownItem } from '@deta/ui'

  let {
    disabled = false,
    onFileSelect,
    onMentionSelect,
    side = 'bottom',
    align = 'start',
  }: {
    disabled?: boolean
    onFileSelect: () => void
    onMentionSelect?: () => void,
    side?: 'top' | 'right' | 'bottom' | 'left',
    align?: 'start' | 'center' | 'end',
  } = $props()

  const items = [
    {
      id: 'add-file',
      label: 'Yerel Dosya İçe Aktar (PDF, Görsel)',
      icon: 'folder.open',
      action: onFileSelect
    },
    { type: 'separator' },
    {
      id: 'mentions',
      label: 'Sekmelerden, Defterlerden ve Kaynaklardan Bahset',
      icon: 'note',
      description:
        'Sekmelerinden, defterlerinden ya da kayıtlı kaynaklarından bahsetmek ve onları bağlamda kullanmak için @ yaz.',
      action: onMentionSelect
    }
  ] as DropdownItem[]
</script>

<Dropdown {items} triggerText="Bağlam Ekle" triggerIcon="add" {side} {align} {disabled} />
