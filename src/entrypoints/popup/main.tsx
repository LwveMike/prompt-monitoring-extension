import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'

const rootNode = document.getElementById('root')

if (!rootNode) {
  throw new Error('Root node should exist to render the app')
}

ReactDOM
  .createRoot(rootNode)
  .render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  )
