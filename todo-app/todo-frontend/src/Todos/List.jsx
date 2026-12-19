import React from 'react'
import Todo from './Todo'

const TodoList = ({ todos, deleteTodo, completeTodo }) => {
  return (
    <ul className="todo-list">
      {todos.map(todo => (
        <li key={todo._id} className="todo-list-item">
          <Todo todo={todo} deleteTodo={deleteTodo} completeTodo={completeTodo} />
        </li>
      ))}
    </ul>
  )
}

export default TodoList
