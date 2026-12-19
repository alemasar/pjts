import './styles.scss'
import { createRouter } from '../../cat'
import { mountGridDemo } from './grid-demo'

const target = document.querySelector<HTMLElement>('#app')
if (!target) throw new Error('Falta el contenidor #app')

const router = createRouter({
  target,
  onRoute({ params }) {
    mountGridDemo(target)
    const id = target.querySelector('[data-user-id]')
    if (id) id.textContent = params.id ?? ''
  },
})

void router.start()
import.meta.hot?.dispose(() => router.stop())
document.documentElement.dataset.client = 'ready'
