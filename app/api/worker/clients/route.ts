import { NextResponse } from 'next/server';
import { getShecqrAdminClient } from '@/lib/shecqr/supabase';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const adminClient = getShecqrAdminClient();

    // Buscar una sucursal por defecto (para no fallar si no hay)
    const { data: branchData } = await adminClient.from('shecqr_branches').select('id').limit(1).maybeSingle();

    const cleanDoc = body.document_number.replace(/[^a-zA-Z0-9]/g, '');
    const identityQR = `SHECQR-${body.document_type}-${cleanDoc}-${Date.now().toString().slice(-6)}`;

    // Insertar cliente saltándose RLS (Service Role)
    const { data, error } = await adminClient.from('shecqr_clients').insert({
      document_type: body.document_type,
      document_number: body.document_number,
      full_name: body.full_name,
      phone: body.phone,
      address: body.address || 'N/A',
      latitude: body.latitude,
      longitude: body.longitude,
      qr_identity: identityQR,
      branch_id: branchData?.id || null
    }).select().single();

    if (error) {
      console.error('Supabase Admin Error:', error);
      return NextResponse.json({ error: error.message, details: error }, { status: 400 });
    }

    return NextResponse.json(data);
  } catch (err: any) {
    console.error('Server Error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
