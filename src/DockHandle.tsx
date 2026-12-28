import { useEffect, useRef, type PointerEvent, type KeyboardEvent } from 'react'
import { GripVertical } from 'lucide-react'

export function DockHandle() {
  const handle = useRef<HTMLButtonElement>(null)
  const drag = useRef<{ x: number; y: number; right: number; bottom: number } | null>(null)

  function position(right: number, bottom: number) {
    const tools = handle.current?.closest<HTMLElement>('.window-tools')
    if (!tools) return
    const margin = 12
    tools.style.right = Math.max(margin, Math.min(right, innerWidth - tools.offsetWidth - margin)) + 'px'
    tools.style.bottom = Math.max(margin, Math.min(bottom, innerHeight - tools.offsetHeight - margin)) + 'px'
  }
  useEffect(() => {
    const tools = handle.current!.closest<HTMLElement>('.window-tools')!
    function constrain() {
      if (tools.style.right) position(parseFloat(tools.style.right), parseFloat(tools.style.bottom))
    }
    const observer = new ResizeObserver(constrain)
    observer.observe(tools)
    window.addEventListener('resize', constrain)
    return () => { observer.disconnect(); window.removeEventListener('resize', constrain) }
  }, [])
  function start(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0 || !event.isPrimary) return
    const box = event.currentTarget.closest('.window-tools')!.getBoundingClientRect()
    drag.current = { x:event.clientX, y:event.clientY, right:innerWidth-box.right, bottom:innerHeight-box.bottom }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  function move(event: PointerEvent<HTMLButtonElement>) {
    const from = drag.current
    if (from && event.isPrimary) position(from.right+from.x-event.clientX, from.bottom+from.y-event.clientY)
  }
  function key(event: KeyboardEvent<HTMLButtonElement>) {
    const box = event.currentTarget.closest('.window-tools')!.getBoundingClientRect()
    const offsets: Record<string,number[]> = {ArrowLeft:[24,0],ArrowRight:[-24,0],ArrowUp:[0,24],ArrowDown:[0,-24]}
    const step = offsets[event.key]
    if (!step) return
    event.preventDefault()
    position(innerWidth-box.right+step[0],innerHeight-box.bottom+step[1])
  }
  return <button ref={handle} className="dock-handle" aria-label="Move toolbar" title="Drag to move, or use the arrow keys"
    onPointerDown={start} onPointerMove={move} onLostPointerCapture={()=>{drag.current=null}} onKeyDown={key}><GripVertical size={18}/></button>
}

