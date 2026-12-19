import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, test, expect, vi, beforeEach } from 'vitest'
import TodoView from './TodoView'
import apiClient from '../util/apiClient'

vi.mock('../util/apiClient', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}))

describe('TodoView component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  test('shows loading state and then empty state when no todos exist', async () => {
    apiClient.get.mockResolvedValueOnce({ data: [] })

    render(<TodoView />)
    expect(screen.getByRole('status')).toHaveTextContent(/loading todos/i)

    expect(await screen.findByText(/no todos yet/i)).toBeInTheDocument()
  })

  test('shows error alert and allows retry when fetching todos fails', async () => {
    apiClient.get
      .mockRejectedValueOnce(new Error('Network Error'))
      .mockResolvedValueOnce({ data: [{ _id: '1', text: 'Recovered todo', done: false }] })

    render(<TodoView />)

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Network Error')

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByText('Recovered todo')).toBeInTheDocument()
  })

  test('validates blank input and creates a todo on valid submit', async () => {
    apiClient.get.mockResolvedValueOnce({ data: [] })
    apiClient.post.mockResolvedValueOnce({
      data: { _id: '42', text: 'Write tests', done: false },
    })

    render(<TodoView />)
    await screen.findByText(/no todos yet/i)

    fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
    expect(screen.getByRole('alert')).toHaveTextContent(/please enter a todo item/i)
    expect(apiClient.post).not.toHaveBeenCalled()

    const input = screen.getByLabelText('New todo')
    fireEvent.change(input, { target: { value: '  Write tests  ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }))

    await waitFor(() => {
      expect(apiClient.post).toHaveBeenCalledWith('/todos', { text: 'Write tests' })
    })
    expect(await screen.findByText('Write tests')).toBeInTheDocument()
    expect(input).toHaveValue('')
  })
})
