import { PageHeader } from '@/components/ui/page-header'
import { BackupActions } from '@/features/backup/components/BackupActions'
import { DeviceDataSummary } from '@/features/backup/components/DeviceDataSummary'
import { InstallApp } from '@/features/pwa/components/InstallApp'
import { usePageTitle } from '@/hooks/usePageTitle'

export function DataPage() {
  usePageTitle('Seus dados')

  return (
    <div className="container-page pb-16 pt-6 lg:pt-10">
      <PageHeader
        title="Seus dados"
        description="Favoritos, Minha lista, Diário e seus streamings ficam salvos só neste aparelho, sem conta nem login."
      />

      <div className="mt-10 max-w-4xl space-y-12 lg:space-y-14">
        <section aria-labelledby="data-device">
          <h2 id="data-device" className="display text-3xl lg:text-4xl">
            Neste aparelho
          </h2>
          <DeviceDataSummary className="mt-5" />
        </section>

        <section aria-labelledby="data-backup">
          <h2 id="data-backup" className="display text-3xl lg:text-4xl">
            Backup
          </h2>
          <p className="mt-2 max-w-2xl text-pretty text-muted">
            O navegador pode apagar esses dados quando você limpa o histórico, troca de aparelho ou,
            no Safari, passa 7 dias sem abrir o site. Com um arquivo de backup, nada se perde.
          </p>
          <BackupActions className="mt-5" />
        </section>

        <section aria-labelledby="data-install">
          <h2 id="data-install" className="display text-3xl lg:text-4xl">
            Instalar o app
          </h2>
          <InstallApp className="mt-5" />
        </section>
      </div>
    </div>
  )
}
