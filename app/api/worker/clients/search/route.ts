import { NextResponse } from 'next/server';
import { getShecqrAdminClient } from '@/lib/shecqr/supabase';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const qrCode = searchParams.get('qr');

    if (!qrCode) {
      return NextResponse.json({ error: 'QR code is required' }, { status: 400 });
    }

    const adminClient = getShecqrAdminClient();

    const { data, error } = await adminClient
      .from('shecqr_clients')
      .select('*')
      .eq('qr_identity', qrCode)
      .single();

    if (error) {
      return NextResponse.json({ error: 'Cliente no encontrado' }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
