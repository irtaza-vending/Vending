// app/api/contacts/route.js
import { NextResponse } from 'next/server';
import { collectContactStats } from '@/lib/ghl';
import { mockContacts } from '@/lib/mock';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  if (!process.env.GHL_API_KEY || !process.env.GHL_LOCATION_ID) {
    return NextResponse.json(mockContacts());
  }
  try {
    const data = await collectContactStats();
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: err.message, fallback: mockContacts() }, { status: 200 });
  }
}
