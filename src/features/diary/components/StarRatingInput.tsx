import { useId, useState } from 'react'

import { Stars } from '@/features/diary/components/Stars'
import { formatStars, MAX_STARS, RATING_STEPS } from '@/features/diary/lib/rating'

type StarRatingInputProps = {
  value: number | null
  onChange: (value: number | null) => void
}

export function StarRatingInput({ value, onChange }: StarRatingInputProps) {
  const name = useId()
  const [preview, setPreview] = useState<number | null>(null)
  const shownValue = preview ?? value

  return (
    <fieldset>
      <legend className="text-sm font-medium text-muted">Sua nota</legend>
      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
        <div
          className="relative flex rounded-md outline-2 outline-offset-2 outline-frame has-[:focus-visible]:outline"
          onPointerLeave={() => setPreview(null)}
        >
          <Stars value={shownValue ?? 0} className="text-[2.75rem]" />
          <div className="absolute inset-0 grid grid-cols-10">
            {RATING_STEPS.map((step) => (
              <label
                key={step}
                className="relative cursor-pointer"
                onPointerEnter={() => setPreview(step)}
              >
                <input
                  type="radio"
                  name={name}
                  checked={value === step}
                  onChange={() => onChange(step)}
                  className="sr-only"
                />
                <span className="sr-only">{`${formatStars(step)} de ${MAX_STARS}`}</span>
              </label>
            ))}
          </div>
        </div>

        <span aria-hidden="true" className="text-lg font-semibold">
          {shownValue === null ? null : formatStars(shownValue)}
        </span>
        {value === null ? null : (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="rounded text-sm font-medium text-muted underline underline-offset-4 hover:text-fg"
          >
            Tirar nota
          </button>
        )}
      </div>
    </fieldset>
  )
}
