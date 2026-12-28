import { openings, prepare } from './openings'

const canvas = document.querySelector('canvas')!
const g = canvas.getContext('2d')!
const play = document.querySelector<HTMLButtonElement>('#play')!
const slider = document.querySelector('input')!
const time = document.querySelector('output')!
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const duration = Number(slider.max)
let selected = 0
let position = 0
let start = 0
let frame = 0

function draw(t: number) {
  position = Math.min(duration, t)
  slider.value = String(position)
  time.value = `${position.toFixed(2)} / ${duration}s`
  g.save()
  g.scale(canvas.width / 1200, canvas.height / 650)
  openings[selected].draw(g, position)
  g.restore()
}

function pause() {
  cancelAnimationFrame(frame)
  frame = 0
  play.textContent = 'Play'
}

function tick() {
  draw((performance.now() - start) / 1000)
  if (position === duration) pause()
  else frame = requestAnimationFrame(tick)
}

function run(from: number) {
  pause()
  start = performance.now() - from * 1000
  play.textContent = 'Pause'
  tick()
}

const buttons = openings.map(({ name }, i) => {
  const button = document.createElement('button')
  button.textContent = `0${i + 1}  ${name}`
  button.onclick = () => select(i)
  document.querySelector('nav')!.append(button)
  return button
})

function select(i: number) {
  selected = i
  buttons.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)))
  pause()
  if (reduced.matches) draw(3.4)
  else run(0)
}

play.onclick = () => frame ? pause() : run(position === duration ? 0 : position)
document.querySelector<HTMLButtonElement>('#replay')!.onclick = () => run(0)
slider.oninput = () => { pause(); draw(slider.valueAsNumber) }
document.onvisibilitychange = () => { if (document.hidden) pause() }
prepare()
canvas.width = devicePixelRatio > 1 ? 2400 : 1200
canvas.height = canvas.width * 650 / 1200
select(0)
