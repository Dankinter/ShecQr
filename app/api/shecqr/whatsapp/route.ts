import { NextRequest, NextResponse } from 'next/server';
import { ShecqrWhatsAppOracle } from '@/lib/shecqr/ShecqrWhatsAppOracle';

const VERIFY_TOKEN = process.env.SHECQR_WHATSAPP_VERIFY_TOKEN || 'shecqr_banking_verification_2026';

export async function GET(req: NextRequest) {
    const searchParams = req.nextUrl.searchParams;
    const mode = searchParams.get('hub.mode');
    const token = searchParams.get('hub.verify_token');
    const challenge = searchParams.get('hub.challenge');

    if (mode === 'subscribe' && token === VERIFY_TOKEN) {
        console.log('🏦 [shecQR Webhook] Verificación de Meta exitosa con challenge:', challenge);
        return new NextResponse(challenge, { status: 200 });
    }
    console.warn('❌ [shecQR Webhook] Token incorrecto o petición inválida:', { mode, token });
    return new NextResponse('Forbidden', { status: 403 });
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        console.log('\n🔵 [shecQR WEBHOOK] Payload recibido de Meta:', JSON.stringify(body, null, 2));

        if (body.object === 'whatsapp_business_account' && body.entry && body.entry.length > 0) {
            for (const entry of body.entry) {
                if (entry.changes && entry.changes.length > 0) {
                    for (const change of entry.changes) {
                        const value = change.value;
                        if (value && value.messages && value.messages.length > 0) {
                            const message = value.messages[0];
                            const fromPhone = message.from;
                            
                            let messageText = '';
                            if (message.type === 'text') {
                                messageText = message.text.body;
                            } else if (message.type === 'button') {
                                messageText = message.button.text;
                            } else if (message.type === 'interactive') {
                                if (message.interactive.type === 'button_reply') {
                                    messageText = message.interactive.button_reply.id;
                                } else if (message.interactive.type === 'list_reply') {
                                    messageText = message.interactive.list_reply.id;
                                }
                            }

                            if (messageText) {
                                // Ejecutar el oráculo de shecQR de manera asíncrona
                                const oracle = new ShecqrWhatsAppOracle();
                                oracle.orchestrateInboundMessage(fromPhone, messageText).catch(e => {
                                    console.error('❌ [shecQR-Oracle] Error de ejecución en background:', e);
                                });
                            }
                        }
                    }
                }
            }
        }

        return NextResponse.json({ status: 'ok', received: true }, { status: 200 });
    } catch (e: any) {
        console.error('❌ [shecQR Webhook] Error interno:', e);
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
