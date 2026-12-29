import { downloadFile } from '@/lib/downloadFile'

export function downloadJson(fileName: string, data: unknown) {
  downloadFile(new File([JSON.stringify(data, null, 2)], fileName, { type: 'application/json' }))
}
