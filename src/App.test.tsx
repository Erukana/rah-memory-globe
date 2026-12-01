import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import App from './App'

vi.mock('./utils/globe', async (importOriginal) => ({
  ...await importOriginal<typeof import('./utils/globe')>(),
  supportsWebGL: () => false,
}))

async function explore() {
  render(<App />)
  const welcome = screen.getByRole('dialog', { name: 'Welcome' })
  fireEvent.click(within(welcome).getByRole('button', { name: 'Explore Your World' }))
  await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Welcome' })).not.toBeInTheDocument(), { timeout: 3000 })
}

test('semester filtering opens a photo with only its event title and semester', async () => {
  await explore()
  expect(screen.getByText(/3D globe is unavailable/)).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /^Gallery$/ })).not.toBeInTheDocument()
  expect(screen.queryByRole('combobox', { name: 'Chapter' })).not.toBeInTheDocument()
  fireEvent.change(screen.getByRole('combobox', { name: 'Semester' }), { target: { value: 'Fall 2024' } })
  expect(screen.getByText('6 events', { exact: true })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: /The People Beside You/ }))
  const panel = screen.getByRole('dialog', { name: 'The People Beside You' })
  expect(within(panel).getByRole('heading', { name: 'The People Beside You' })).toBeInTheDocument()
  expect(within(panel).getByText('Fall 2024', { exact: true })).toBeInTheDocument()
  expect(within(panel).getAllByRole('img')).toHaveLength(1)
  expect(panel.querySelector('.memory-copy')?.textContent).toBe('The People Beside YouFall 2024')
  expect(panel.querySelector('audio, video, blockquote')).toBeNull()
  expect(within(panel).getByRole('button', { name: /^Next$/ })).toBeInTheDocument()
  fireEvent.click(within(panel).getByRole('button', { name: 'Close memory' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
})

test('the guided journey can be paused, advanced and exited in the fallback', async () => {
  await explore()
  fireEvent.click(screen.getByRole('button', { name: 'Take a Journey' }))
  expect(screen.getByRole('dialog', { name: 'The First Night' })).toBeInTheDocument()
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
