import React, { useState } from 'react'

const TodoForm = ({ createTodo, disabled = false }) => {
  const [text, setText] = useState('')
  const [validationError, setValidationError] = useState('')

  const onChange = ({ target }) => {
    setText(target.value)
    if (validationError) setValidationError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) {
      setValidationError('Please enter a todo item.')
      return
    }

    const ok = await createTodo({ text: trimmed })
    if (ok !== false) {
      setText('')
      setValidationError('')
    }
  }

  return (
    <form className="todo-form" onSubmit={handleSubmit} noValidate>
      <div className="todo-form-row">
        <label htmlFor="todo-text-input" className="todo-form-label">
          New todo
        </label>
        <input
          id="todo-text-input"
          className="todo-input"
          type="text"
          name="text"
          value={text}
          onChange={onChange}
          placeholder="What needs to be done?"
          disabled={disabled}
          aria-invalid={Boolean(validationError)}
          aria-describedby={validationError ? 'todo-form-error' : undefined}
        />
        <button type="submit" disabled={disabled}>
          Submit
        </button>
      </div>
      {validationError && (
        <p id="todo-form-error" role="alert" className="form-validation-error">
          {validationError}
        </p>
      )}
    </form>
  )
}

export default TodoForm
