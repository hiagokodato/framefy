import { Button } from '@/components/ui/button'
import { CurtainMessage } from '@/components/ui/curtain-message'
import { usePageTitle } from '@/hooks/usePageTitle'

export function RootErrorPage() {
  usePageTitle('Algo deu errado')

  return (
    <CurtainMessage
      title="Algo deu errado"
      description="A página travou no meio da sessão. Recarregar costuma resolver."
    >
      <Button size="lg" variant="inverted" onClick={() => window.location.reload()}>
        Recarregar a página
      </Button>
      <Button size="lg" onClick={() => window.location.assign('/')}>
        Ir para o início
      </Button>
    </CurtainMessage>
  )
}
