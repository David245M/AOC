import type { APIRoute, GetStaticPaths } from 'astro'
import { getYears, readResults } from '../../lib/years'

// The next deploy downloads this file to time only the solutions that changed since
export const getStaticPaths = (() =>
  getYears().map(({ year }) => ({
    params: { year: String(year) },
  }))) satisfies GetStaticPaths

export const GET: APIRoute = ({ params }) =>
  Response.json(readResults(Number(params.year)))
