import { useLocation, useNavigate } from 'react-router-dom'

export function useGoBack() {
  const navigate = useNavigate()
  const { key } = useLocation()

  return () => void (key === 'default' ? navigate('/') : navigate(-1))
}
