import { Link } from 'react-router-dom'

import { buttonVariants } from '@/components/ui/button-variants'
import { CurtainMessage } from '@/components/ui/curtain-message'
import { usePageTitle } from '@/hooks/usePageTitle'

export function NotFoundPage() {
  usePageTitle('Página não encontrada')

  return (
    <CurtainMessage
      title="Página não encontrada"
      description="O link pode estar errado ou a página pode ter mudado de lugar."
    >
      <Link to="/" className={buttonVariants({ variant: 'inverted', size: 'lg' })}>
        Voltar para o início
      </Link>
      <Link to="/explore" className={buttonVariants({ size: 'lg' })}>
        Explorar filmes
      </Link>
    </CurtainMessage>
  )
}
