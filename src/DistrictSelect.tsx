import { useId, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { districts } from './districts'

type Props = { value: string, bangla: boolean, onChange: (district: string) => void }

export function DistrictSelect({ value, bangla, onChange }: Props) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(-1)
  const column = bangla ? 1 : 0
  const selected = districts.find(([name]) => name === value)?.[column] ?? value
  const search = query.normalize().trim().toLowerCase()
  const matches = districts.filter(names => names.some(name => name.normalize().toLowerCase().includes(search)))
    .sort((a, b) => a[column].localeCompare(b[column], bangla ? 'bn' : 'en'))

  function close() {
    setOpen(false)
    setQuery('')
    setActive(-1)
  }
  function select(name: string) {
    onChange(name)
    close()
  }
  function highlight(index: number) {
    setActive(index)
    requestAnimationFrame(() => document.getElementById(id + '-' + index)?.scrollIntoView({ block: 'nearest' }))
  }

  return <div className="relative">
    <label id={id + '-label'} htmlFor={id} className="font-bold">{bangla ? 'জেলা' : 'District'}</label>
    <div className="relative">
      <input id={id} ref={input} role="combobox" autoComplete="off" aria-autocomplete="list"
        aria-expanded={open} aria-controls={id + '-list'}
        aria-activedescendant={open && active >= 0 ? id + '-' + active : undefined}
        className="field pr-12" value={open ? query : selected}
        placeholder={bangla ? 'জেলার নাম লিখুন…' : 'Search districts…'}
        onFocus={() => setOpen(true)} onClick={() => setOpen(true)} onBlur={close}
        onChange={event => { setQuery(event.target.value); setOpen(true); setActive(-1) }}
        onKeyDown={event => {
          if (event.nativeEvent.isComposing) return
          if (event.key === 'Escape') { close(); return }
          if (event.key === 'Enter' && open) {
            event.preventDefault()
            const choice = matches[active >= 0 ? active : 0]
            if (choice) select(choice[0])
          }
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            setOpen(true)
            if (matches.length) highlight(event.key === 'ArrowDown' ? Math.min(active + 1, matches.length - 1)
              : active < 0 ? matches.length - 1 : Math.max(0, active - 1))
          }
        }}/>
      <button type="button" tabIndex={-1} aria-label={bangla ? 'জেলার তালিকা' : 'District list'}
        className="absolute inset-y-0 right-0 grid w-12 place-items-center"
        onMouseDown={event => event.preventDefault()}
        onClick={() => { if (open) close(); else { input.current?.focus(); setOpen(true) } }}>
        <ChevronDown size={18}/>
      </button>
    </div>
    <div hidden={!open} className="absolute inset-x-0 z-10 mt-1 overflow-hidden rounded-xl border border-[#b9cfc3] bg-white shadow-lg">
      <ul id={id + '-list'} role="listbox" aria-labelledby={id + '-label'}
        className="max-h-56 overflow-y-auto">
        {matches.map(([name, bnName], index) => <li key={name} id={id + '-' + index} role="option"
          aria-selected={name === value} className={`flex min-h-11 cursor-pointer items-center justify-between px-3 hover:bg-[#edf6ef] ${index === active ? 'bg-[#e0eee4]' : ''}`}
          onMouseDown={event => event.preventDefault()} onClick={() => select(name)}>
          {bangla ? bnName : name}{name === value && <Check size={16}/>}
        </li>)}
      </ul>
      {matches.length === 0 && <p role="status" className="p-3">{bangla ? 'এই নামে কোনো জেলা পাওয়া যায়নি।' : 'No matching districts.'}</p>}
    </div>
  </div>
}
