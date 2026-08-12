import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const data = await req.json();

    // 1. Validar Payload Webhook (Pix, Stripe, Crypto)
    const { txId, amountBRL, amountCLP, clientHash, method } = data;

    if (!txId || !clientHash) {
      return NextResponse.json({ error: 'Invalid Payload. txId and clientHash are required.' }, { status: 400 });
    }

    // 2. Oráculo de Conversión (Simulado)
    // En la vida real, llamarías a Binance API o QuickSwap para ver el tipo de cambio
    const BRL_TO_USDT = 0.20; // 1 BRL = 0.20 USDT aprox
    const CLP_TO_USDT = 0.0011; // 1 CLP = 0.0011 USDT aprox

    let amountUSDT = 0;
    if (amountBRL) amountUSDT = amountBRL * BRL_TO_USDT;
    if (amountCLP) amountUSDT = amountCLP * CLP_TO_USDT;

    // 3. Liquidar Deuda en Ledger de shecQR
    // Aquí iría el insert a Supabase
    /*
      await supabase.from('shecqr_payments').insert({
        tx_id: txId,
        client_hash: clientHash,
        amount_usd: amountUSDT,
        method: method || 'PIX',
        status: 'LIQUIDATED'
      });
    */

    console.log(`[SHECQR-BANK] Pago recibido por ${method}. Cliente: ${clientHash}. Equivale a: $${amountUSDT.toFixed(2)} USDT.`);

    return NextResponse.json({
      success: true,
      message: 'Payment received and converted.',
      ledger_update: {
        txId,
        clientHash,
        settledAmountUSDT: amountUSDT.toFixed(2),
        status: 'LIQUIDATED'
      }
    }, { status: 200 });

  } catch (error: any) {
    console.error('[SHECQR-BANK] Webhook Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
