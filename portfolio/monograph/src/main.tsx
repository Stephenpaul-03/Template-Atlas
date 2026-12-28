import { StrictMode } from 'react'
import { mountPortfolio } from '../../mount-portfolio'
import content from './data/content.json'
import './index.css'
import App from './App.tsx'

mountPortfolio(content, () => (
  <StrictMode>
    <App />
  </StrictMode>
))
