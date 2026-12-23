import { NextResponse } from 'next/server';
import { getPortfolioData } from '@/lib/portfolio-service';

export const dynamic = 'force-dynamic';

export async function GET() {
  const data = await getPortfolioData();
  return NextResponse.json(data);
}
