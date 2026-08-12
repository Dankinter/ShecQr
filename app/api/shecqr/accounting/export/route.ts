import { NextResponse } from 'next/server';
import { getShecqrAdminClient } from '@/lib/shecqr/supabase';

// API KEY Estática simple para la primera versión B2B
// En producción, podrías migrar a tokens JWT con claims por filial.
const VALID_API_KEY = process.env.SHECQR_API_KEY || 'synaptic-banking-key-2026';

export async function GET(request: Request) {
  try {
    // 1. Verificación de Seguridad API KEY
    const apiKey = request.headers.get('x-api-key');
    if (apiKey !== VALID_API_KEY) {
      return NextResponse.json({ error: 'Unauthorized Access. Invalid API Key.' }, { status: 401 });
    }

    // 2. Extraer parámetros de filtro (Opcional)
    const { searchParams } = new URL(request.url);
    const branchId = searchParams.get('branch_id');
    const startDate = searchParams.get('start_date');
    const endDate = searchParams.get('end_date');

    // 3. Conectar a la DB dedicada de shecQR en modo admin
    const supabase = getShecqrAdminClient();

    // 4. Construir la query del libro mayor de pagos
    let query = supabase
      .from('shecqr_payments')
      .select(`
        id,
        amount_paid,
        payment_method,
        created_at,
        shecqr_loans (
          id,
          branch_id,
          shecqr_clients (
            rut,
            full_name
          )
        )
      `)
      .order('created_at', { ascending: false });

    // Aplicar filtros
    if (startDate) query = query.gte('created_at', startDate);
    if (endDate) query = query.lte('created_at', endDate);

    const { data: payments, error } = await query;

    if (error) {
      throw error;
    }

    // Opcional: Filtrar en memoria si es por sucursal específica
    // (En una query avanzada se haría con inner join, pero para demo es suficiente)
    let finalData = payments;
    if (branchId) {
      finalData = payments.filter((p: any) => p.shecqr_loans?.branch_id === branchId);
    }

    // 5. Transformar a formato contable (Partida doble estructurada)
    const accountingLedger = finalData.map((p: any) => ({
      transaction_id: p.id,
      date: p.created_at,
      concept: `Abono de cuota - Cliente ${p.shecqr_loans?.shecqr_clients?.rut}`,
      payment_method: p.payment_method,
      amount: p.amount_paid,
      branch_id: p.shecqr_loans?.branch_id,
    }));

    return NextResponse.json({
      status: 'success',
      total_transactions: accountingLedger.length,
      ledger: accountingLedger
    }, { status: 200 });

  } catch (error: any) {
    console.error('API Error /shecqr/accounting/export:', error);
    return NextResponse.json({ error: 'Internal Server Error', details: error.message }, { status: 500 });
  }
}
