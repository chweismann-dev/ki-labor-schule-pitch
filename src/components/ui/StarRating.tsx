interface StarRatingProps {
  value: number
  max?: number
}

export function StarRating({ value, max = 5 }: StarRatingProps) {
  return (
    <span className="text-bw-yellow text-sm" aria-label={`${value} von ${max} Sternen`}>
      {'★'.repeat(value)}
      <span className="text-bw-gray3">{'★'.repeat(max - value)}</span>
    </span>
  )
}
