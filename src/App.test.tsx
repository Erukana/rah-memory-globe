import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import App from './App'

const firstEvent = "RAH Kickoff Weekend: Dec' Your Dorm"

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

test('semester filtering opens a photo with its event title, semester, and date', async () => {
  await explore()
  expect(screen.getByText('Explore the world of memories you helped create.')).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'A Journey Worth Remembering.' })).toBeInTheDocument()
  expect(screen.getByText(/3D globe is unavailable/)).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /^Gallery$/ })).not.toBeInTheDocument()
  expect(screen.queryByRole('combobox', { name: 'Chapter' })).not.toBeInTheDocument()
  const semester = screen.getByRole('combobox', { name: 'Semester' })
  expect(semester).toHaveValue('Fall 2023')
  expect(screen.getByText('28 events', { exact: true })).toBeInTheDocument()
  fireEvent.change(semester, { target: { value: 'Fall 2024' } })
  expect(screen.getByText('33 events', { exact: true })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: /Haunted Student Center 2024/ })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: /RAHloween Weekend: Classic Halloween/ })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /Ice Cream Social/ })).not.toBeInTheDocument()
  fireEvent.change(semester, { target: { value: 'Fall 2023' } })
  fireEvent.click(screen.getByRole('button', { name: /Dec' Your Dorm/ }))
  const panel = screen.getByRole('dialog', { name: firstEvent })
  expect(within(panel).getByRole('heading', { name: firstEvent })).toBeInTheDocument()
  expect(within(panel).getByText('Fall 2023', { exact: true })).toBeInTheDocument()
  expect(within(panel).getByText('September 7, 2023')).toHaveAttribute('datetime', '2023-09-07')
  expect(within(panel).getAllByRole('img')).toHaveLength(1)
  expect(within(panel).getByRole('img')).toHaveAttribute('src', expect.stringMatching(/\/(photo-pending\.svg|fall-2023-0907\.jpg)$/))
  expect(panel.querySelector('.memory-copy')?.textContent).toBe(`${firstEvent}Fall 2023September 7, 2023`)
  expect(panel.querySelector('audio, video, blockquote')).toBeNull()
  expect(within(panel).getByRole('button', { name: /^Next$/ })).toBeInTheDocument()
  fireEvent.click(within(panel).getByRole('button', { name: 'Close memory' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
})

test('the guided journey can be paused, advanced and exited in the fallback', async () => {
  await explore()
  fireEvent.click(screen.getByRole('button', { name: 'Take a Journey' }))
  expect(screen.getByRole('dialog', { name: firstEvent })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Pause tour' }))
  expect(screen.getByRole('button', { name: 'Resume tour' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Skip to next memory' }))
  expect(screen.getByRole('dialog', { name: 'RAH Kickoff Weekend: Ice Cream Social' })).toBeInTheDocument()
  expect(within(screen.getByRole('dialog', { name: 'RAH Kickoff Weekend: Ice Cream Social' })).getByText('September 8, 2023')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Exit tour' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
})

test('Fall 2026 keeps a multi-day event together', async () => {
  await explore()
  fireEvent.change(screen.getByRole('combobox', { name: 'Semester' }), { target: { value: 'Fall 2026' } })
  expect(screen.getByText('35 events', { exact: true })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: /Welcome Week Poster Sale 2026/ }))
  const panel = screen.getByRole('dialog', { name: 'Welcome Week Poster Sale 2026' })
  expect(within(panel).getByText(/September 1\s*–\s*3, 2026/)).toBeInTheDocument()
})

test('Spring 2026 keeps events on the same date on separate tiles', async () => {
  await explore()
  fireEvent.change(screen.getByRole('combobox', { name: 'Semester' }), { target: { value: 'Spring 2026' } })
  expect(screen.getByText('27 events', { exact: true })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: /NPR Tiny Desk Edition/ })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: /Hollybash Promo/ }))
  const panel = screen.getByRole('dialog', { name: 'SUP & RAH: Hollybash Promo' })
  expect(within(panel).getByText('April 9, 2026')).toHaveAttribute('datetime', '2026-04-09')
})

test('the golden tile opens the tribute with reduced motion', async () => {
  await explore()
  fireEvent.click(screen.getByRole('button', { name: 'Pause motion' }))
  fireEvent.click(screen.getByRole('button', { name: /One Last Memory/ }))
  const tribute = screen.getByRole('dialog', { name: 'Final tribute' })
  expect(within(tribute).getByRole('heading', { name: 'The End of a Chapter, Not the End of Your Impact.' })).toBeInTheDocument()
  expect(within(tribute).getByRole('heading', { name: 'You Helped Create a World of Memories.' })).toBeInTheDocument()
  expect(within(tribute).getByText('Every event had an ending, but your impact never will.')).toBeInTheDocument()
  expect(within(tribute).getByText('Erwin Wambi')).toBeInTheDocument()
})
