import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
import './App.css'

function App() {
  const [todos, setTodos] = useState([])
  const [input, setInput] = useState('')

  useEffect(() => {
    fetchTodos()
  }, [])

  const fetchTodos = async () => {
    const { data } = await supabase
      .from('todos')
      .select('*')
      .order('created_at', { ascending: true })
    if (data) setTodos(data)
  }

  const addTodo = async () => {
    const trimmed = input.trim()
    if (!trimmed) return
    const { data } = await supabase
      .from('todos')
      .insert({ text: trimmed, completed: false })
      .select()
      .single()
    if (data) setTodos([...todos, data])
    setInput('')
  }

  const toggleTodo = async (id, completed) => {
    const { data } = await supabase
      .from('todos')
      .update({ completed: !completed })
      .eq('id', id)
      .select()
      .single()
    if (data) setTodos(todos.map((t) => (t.id === id ? data : t)))
  }

  const deleteTodo = async (id) => {
    await supabase.from('todos').delete().eq('id', id)
    setTodos(todos.filter((t) => t.id !== id))
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') addTodo()
  }

  return (
    <div className="container">
      <h1>Todo App</h1>

      <div className="input-row">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="할 일을 입력하세요"
        />
        <button onClick={addTodo}>추가</button>
      </div>

      <ul className="todo-list">
        {todos.map((todo) => (
          <li key={todo.id} className={todo.completed ? 'completed' : ''}>
            <span onClick={() => toggleTodo(todo.id, todo.completed)}>{todo.text}</span>
            <button className="delete-btn" onClick={() => deleteTodo(todo.id)}>
              삭제
            </button>
          </li>
        ))}
      </ul>

      <p className="count">
        {todos.filter((t) => !t.completed).length} / {todos.length} 남음
      </p>
    </div>
  )
}

export default App
