import { NextResponse } from 'next/server';
import { getShecqrAdminClient } from '@/lib/shecqr/supabase';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const adminClient = getShecqrAdminClient();

    const { data, error } = await adminClient.from('shecqr_payments').insert({
      amount: body.amount,
      latitude: body.latitude,
      longitude: body.longitude,
      distance_to_client: body.distance_to_client,
      status: body.status
    }).select().single();

    if (error) {
      console.error('Supabase Payment Error:', error);
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
