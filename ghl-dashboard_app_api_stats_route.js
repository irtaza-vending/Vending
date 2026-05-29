// app/api/stats/route.js
import { NextResponse } from 'next/server';
import { collectMessageStats } from '@/lib/ghl';
import { mockStats } from '@/lib/mock';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const days = Math.min(parseInt(searchParams.get('days') || '30', 10), 90);

  if (!process.env.GHL_API_KEY || !process.env.GHL_LOCATION_ID) {
    return NextResponse.json(mockStats(days));
  }

  try {
    const data = await collectMessageStats({ days });
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: err.message, fallback: mockStats(days) },
      { status: 200 }
    );
  }
}
