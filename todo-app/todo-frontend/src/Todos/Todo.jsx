import React from 'react'

const Todo = ({ todo, deleteTodo, completeTodo }) => {
  const onClickDelete = () => {
    deleteTodo(todo)
  }

  const onClickComplete = () => {
    completeTodo(todo)
  }

  const doneInfo = (
    <>
      <span className="todo-status todo-status-done">This todo is done</span>
      <span className="todo-actions">
        <button type="button" className="btn-danger" onClick={onClickDelete}>
          Delete
        </button>
      </span>
    </>
  )

  const notDoneInfo = (
    <>
      <span className="todo-status todo-status-pending">This todo is not done</span>
      <span className="todo-actions">
        <button type="button" className="btn-danger" onClick={onClickDelete}>
          Delete
        </button>
        <button type="button" className="btn-primary" onClick={onClickComplete}>
          Set as done
        </button>
      </span>
    </>
  )

  return (
    <div className="todo-item">
      <span className={todo.done ? 'todo-text todo-text-done' : 'todo-text'}>
        {todo.text}
      </span>
      {todo.done ? doneInfo : notDoneInfo}
    </div>
  )
}

export default Todo
