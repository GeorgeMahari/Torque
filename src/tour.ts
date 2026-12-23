/**
 * Guided walkthrough for screen recordings, started with ?tour in the address.
 * It clicks and types on the real page, so what it shows is what the site does.
 * Escape, the stop button or any real click ends it.
 */
import { layOutEverything, prefersReducedMotion } from './app-context'
import { languages, tour as copy, type Lang, type Text } from './content'

class Stopped extends Error {}

export async function start() {
  const calm = prefersReducedMotion()
  const lang = languages.find((l) => l === document.documentElement.lang) ?? ('en' satisfies Lang)
  const stop = new AbortController()
  const { signal } = stop

  const layer = document.createElement('div')
  layer.dataset.tourLayer = ''
  layer.style.cssText = 'position:fixed;inset:0;z-index:60;pointer-events:none'
  layer.innerHTML = `
    <svg data-cursor width="34" height="34" viewBox="0 0 24 24" style="position:absolute;left:0;top:0;filter:drop-shadow(0 3px 6px rgb(0 0 0/.55))"><path d="M4 2.5 20 11l-7 2.2L9.6 20Z" fill="var(--color-paper)" stroke="var(--color-ink)" stroke-width="1.5" stroke-linejoin="round"/></svg>
    <div style="position:absolute;left:0;right:0;top:80px;display:flex;justify-content:center;padding:0 16px">
      <div style="display:flex;align-items:center;gap:14px;pointer-events:auto;background:var(--color-paper);color:var(--color-ink);border-radius:4px;padding:8px 8px 8px 18px;font-weight:600;box-shadow:0 12px 32px rgb(0 0 0/.5)">
        <span data-caption role="status"></span><button type="button" data-stop style="min-height:36px;padding:0 12px;border:1px solid var(--color-ink);border-radius:4px;font-size:14px"></button>
      </div>
    </div>`
  document.body.append(layer)
  const part = <T extends Element>(name: string) => layer.querySelector(`[data-${name}]`) as T
  const cursor = part<SVGElement>('cursor')
  const caption = part<HTMLElement>('caption')
  part<HTMLElement>('stop').textContent = copy.stop[lang]
  part<HTMLElement>('stop').addEventListener('click', () => stop.abort())
  addEventListener('keydown', (e) => { if (e.isTrusted && e.key === 'Escape') stop.abort() }, { signal })
  addEventListener('pointerdown', (e) => { if (e.isTrusted) stop.abort() }, { signal })

  const wait = (ms: number) => new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(new Stopped())
    const timer = setTimeout(resolve, ms)
    signal.addEventListener('abort', () => { clearTimeout(timer); reject(new Stopped()) }, { once: true })
  })
  const say = (text: Text) => { caption.textContent = text[lang] }

  async function until(selector: string): Promise<HTMLElement> {
    for (let i = 0; i < 100; i++) {
      const el = [...document.querySelectorAll<HTMLElement>(selector)].find((e) => e.offsetParent && !e.matches(':disabled'))
      if (el) return el
      await wait(100)
    }
    throw new Error(`Tour: ${selector} did not appear`)
  }

  const ease = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2)
  async function run(ms: number, frame: (progress: number) => void) {
    if (calm) { frame(1); return wait(200) }
    const begin = performance.now()
    for (let p = 0; p < 1;) {
      await new Promise(requestAnimationFrame)
      if (signal.aborted) throw new Stopped()
      p = Math.min(1, (performance.now() - begin) / ms)
      frame(ease(p))
    }
  }

  async function scrollTo(el: Element, at = 0.5) {
    const box = el.getBoundingClientRect()
    const wanted = box.top + Math.min(box.height, innerHeight * 0.8) / 2 - innerHeight * at
    const from = scrollY
    const to = Math.max(0, Math.min(from + wanted, document.documentElement.scrollHeight - innerHeight))
    if (Math.abs(to - from) < 40) return
    await run(Math.min(2200, 700 + Math.abs(to - from) * 0.35), (p) => window.scrollTo({ top: from + (to - from) * p, behavior: 'instant' }))
  }

  let x = innerWidth * 0.7
  let y = innerHeight * 0.75
  const place = () => { cursor.style.transform = `translate(${x}px,${y}px)` }
  place()
  async function point(el: Element) {
    const box = el.getBoundingClientRect()
    if (box.top < 90 || box.bottom > innerHeight - 90) await scrollTo(el)
    const target = el.getBoundingClientRect()
    const [fromX, fromY] = [x, y]
    const toX = target.left + Math.min(target.width / 2, 160)
    const toY = target.top + target.height / 2
    await run(Math.min(900, 380 + Math.hypot(toX - x, toY - y) * 0.5), (p) => {
      x = fromX + (toX - fromX) * p
      y = fromY + (toY - fromY) * p
      place()
    })
  }
  async function click(selector: string) {
    const el = await until(selector)
    await point(el)
    await wait(180)
    cursor.animate([{ scale: 1 }, { scale: 0.8 }, { scale: 1 }], 220)
    ;(el.querySelector('input') ?? el).click()
    await wait(620)
  }
  /** React listens to the native setter plus an input or change event. */
  function setValue(el: HTMLElement, value: string) {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value')?.set?.call(el, value)
    el.dispatchEvent(new Event(el instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true }))
  }
  async function choose(selector: string, value: string) {
    const el = await until(selector)
    await point(el)
    setValue(el, value)
    await wait(700)
  }
  async function type(selector: string, text: string) {
    const el = await until(selector)
    await point(el)
    el.focus({ preventScroll: true })
    for (let i = 1; i <= text.length; i++) {
      setValue(el, text.slice(0, i))
      await wait(38)
    }
    await wait(260)
  }

  layOutEverything()
  try {
    window.scrollTo({ top: 0, behavior: 'instant' })
    say(copy.hero)
    await wait(3400)

    say(copy.calculator)
    await scrollTo(await until('#prices'), 0.52)
    await click('[data-tour="class-suv"]')
    await click('[data-tour="calc-brakes"]')
    await click('[data-tour="calc-tires"]')
    await wait(900)

    say(copy.service)
    await click('[data-tour="calc-book"]')
    await wait(1500)

    say(copy.car)
    await choose('#make', 'Toyota')
    await choose('#model', 'RAV4')
    await wait(500)
    await click('[data-tour="continue"]')

    say(copy.time)
    await click('[data-tour="first-day"]')
    await click('[data-tour="slot"]')
    await wait(500)
    await click('[data-tour="continue"]')

    say(copy.contact)
    await type('#contact-name', 'Dana Demo')
    await type('#contact-phone', '+00 000 000 000')
    await type('#contact-email', 'dana@example.com')
    await click('[data-tour="continue"]')

    const done = await until('[data-tour="confirmation"]')
    say(copy.done)
    await scrollTo(done, 0.55)
    await point(await until('[data-tour="calendar"]'))
    await wait(4000)
  } catch (error) {
    if (!(error instanceof Stopped)) console.error(error)
  } finally {
    stop.abort()
    layer.remove()
  }
}
