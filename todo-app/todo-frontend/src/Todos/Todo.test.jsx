import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { describe, test, expect, vi } from 'vitest'
import Todo from './Todo'

describe('Todo component', () => {
  test('renders the todo text', () => {
    render(<Todo todo={{ text: 'Write code', done: true }} deleteTodo={() => {}} completeTodo={() => {}} />)

    expect(screen.getByText('Write code')).toBeInTheDocument()
  })

  test('shows done info and only the Delete button when the todo is done', () => {
    render(<Todo todo={{ text: 'Done todo', done: true }} deleteTodo={() => {}} completeTodo={() => {}} />)

    expect(screen.getByText('This todo is done')).toBeInTheDocument()
    expect(screen.queryByText('This todo is not done')).toBeNull()
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Set as done' })).toBeNull()
  })

  test('shows not done info and calls completeTodo when "Set as done" is clicked', () => {
    const completeTodo = vi.fn()
    render(<Todo todo={{ text: 'Pending', done: false }} deleteTodo={() => {}} completeTodo={completeTodo} />)

    expect(screen.getByText('This todo is not done')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Set as done' }))
    expect(completeTodo).toHaveBeenCalledTimes(1)
  })

  test('calls deleteTodo with the todo when Delete is clicked', () => {
    const deleteTodo = vi.fn()
    const todo = { text: 'To delete', done: false }
    render(<Todo todo={todo} deleteTodo={deleteTodo} completeTodo={() => {}} />)

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
    expect(deleteTodo).toHaveBeenCalledWith(todo)
  })
})
