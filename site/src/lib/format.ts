import { formatTime } from '../../../commands/measure.js'

export const formatPartTime = (time: number | null | undefined) =>
  time == null ? '—' : formatTime(time)

export const padDay = (day: number) => String(day).padStart(2, '0')
