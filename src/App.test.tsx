import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import App from './App'

vi.mock('./utils/globe', async (importOriginal) => ({
  ...await importOriginal<typeof import('./utils/globe')>(),
  supportsWebGL: () => false,
}))

async function explore() {
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Skip introduction' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Explore Your World' }, { timeout: 3000 }))
  await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Cinematic introduction' })).not.toBeInTheDocument(), { timeout: 3000 })
}

test('the WebGL fallback applies both filters and opens a memory', async () => {
  await explore()
  expect(screen.getByText(/3D globe is unavailable/)).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /^Gallery$/ })).not.toBeInTheDocument()
  fireEvent.change(screen.getByRole('combobox', { name: 'Chapter' }), { target: { value: 'The RAH Family' } })
  fireEvent.change(screen.getByRole('combobox', { name: 'Semester' }), { target: { value: 'Fall 2024' } })
  expect(screen.getByText('1 memory', { exact: true })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: /The People Beside You/ }))
  const panel = screen.getByRole('dialog', { name: 'The People Beside You' })
  expect(within(panel).getByRole('heading', { name: 'The People Beside You' })).toBeInTheDocument()
  expect(within(panel).getByRole('button', { name: /^Next$/ })).toBeInTheDocument()
  fireEvent.click(within(panel).getByRole('button', { name: 'Close memory' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
})

test('the guided journey can be paused, advanced and exited in the fallback', async () => {
  await explore()
  fireEvent.click(screen.getByRole('button', { name: 'Take a Journey' }))
  expect(screen.getByRole('dialog', { name: 'The First Chapter' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Pause tour' }))
  expect(screen.getByRole('button', { name: 'Resume tour' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Skip to next memory' }))
  expect(screen.getByRole('dialog', { name: 'A Night to Remember' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Exit tour' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
})

test('the golden tile opens the tribute with reduced motion', async () => {
  await explore()
  fireEvent.click(screen.getByRole('button', { name: 'Pause motion' }))
  fireEvent.click(screen.getByRole('button', { name: /One Last Memory/ }))
  const tribute = screen.getByRole('dialog', { name: 'Final tribute' })
  expect(within(tribute).getByText('Once RAH, Always RAH.')).toBeInTheDocument()
  expect(within(tribute).getByRole('heading', { name: /With Gratitude,.*Your RAH Family/ })).toBeInTheDocument()
})
