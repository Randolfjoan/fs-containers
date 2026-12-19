import { useCallback, useEffect, useState } from 'react'
import axios from '../util/apiClient'

import List from './List'
import Form from './Form'

const getErrorMessage = (err, fallback) =>
  err?.response?.data?.error || err?.message || fallback

const TodoView = () => {
  const [todos, setTodos] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  const refreshTodos = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { data } = await axios.get('/todos')
      setTodos(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load todos.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    const loadInitialTodos = async () => {
      try {
        const { data } = await axios.get('/todos')
        if (active) {
          setTodos(Array.isArray(data) ? data : [])
          setError(null)
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, 'Failed to load todos.'))
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadInitialTodos()
    return () => {
      active = false
    }
  }, [])

  const createTodo = async (todo) => {
    setSubmitting(true)
    setError(null)
    try {
      const { data } = await axios.post('/todos', todo)
      setTodos((prev) => [...prev, data])
      return true
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to create todo.'))
      return false
    } finally {
      setSubmitting(false)
    }
  }

  const deleteTodo = async (todo) => {
    setError(null)
    try {
      await axios.delete(`/todos/${todo._id}`)
      await refreshTodos()
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete todo.'))
    }
  }

  const completeTodo = async (todo) => {
    setError(null)
    try {
      await axios.put(`/todos/${todo._id}`, {
        text: todo.text,
        done: true,
      })
      await refreshTodos()
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update todo.'))
    }
  }

  return (
    <section aria-labelledby="todos-heading" className="todo-view">
      <h1 id="todos-heading">Todos</h1>
      <Form createTodo={createTodo} disabled={submitting} />

      {error && (
        <div role="alert" className="status-error">
          <span>{error}</span>
          <button type="button" onClick={refreshTodos}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <p role="status" className="status-loading">
          Loading todos...
        </p>
      ) : todos.length === 0 && !error ? (
        <p className="empty-state">
          No todos yet. Add one above to get started.
        </p>
      ) : (
        <List todos={todos} deleteTodo={deleteTodo} completeTodo={completeTodo} />
      )}
    </section>
  )
}

export default TodoView
