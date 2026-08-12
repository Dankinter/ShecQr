import { getShecqrAdminClient } from './supabase';

export class ShecqrWhatsAppOracle {
  private waToken: string;
  private waPhoneId: string;

  constructor() {
    this.waToken = process.env.SHECQR_META_WA_ACCESS_TOKEN || process.env.META_WA_ACCESS_TOKEN || '';
    this.waPhoneId = process.env.SHECQR_META_WA_PHONE_ID || process.env.META_WA_PHONE_ID || '';
  }

  public async orchestrateInboundMessage(fromPhone: string, messageText: string): Promise<void> {
    const textNormalized = messageText.toLowerCase().trim();

    console.log(`🏦 [shecQR-Oracle] Recibiendo mensaje de ${fromPhone}: "${textNormalized}"`);

    // 1. Comando: Resumen general
    if (textNormalized.includes('estado') || textNormalized.includes('resumen') || textNormalized.includes('filiales')) {
      const supabase = getShecqrAdminClient();
      const { data: branches } = await supabase.from('shecqr_branches').select('*, shecqr_loans(count)');
      
      let totalCalle = 0;
      let branchesText = '';

      if (branches) {
        branches.forEach((b: any, index: number) => {
          totalCalle += Number(b.wallet_balance_clp);
          branchesText += `${index + 1}️⃣ *${b.name}:* $${Number(b.wallet_balance_clp).toLocaleString('es-CL')} disp. | ${b.shecqr_loans[0]?.count || 0} Créditos\n`;
        });
      }

      const msg = `🏢 *Banca shecQR - Resumen Ejecutivo*\n\n` +
                  `💸 *Capital Total Asignado (Liquidez de Filiales):* $${totalCalle.toLocaleString('es-CL')}\n\n` +
                  `📊 *Estado por Filial:*\n` +
                  branchesText + `\n` +
                  `_Para auditar una filial en particular, escribe "auditar [nombre de filial]"_`;
      await this.dispatchWhatsAppReply(fromPhone, msg);
      return;
    }

    // 2. Comando: Auditar una filial
    if (textNormalized.includes('auditar')) {
      // Extraer el nombre de la filial de forma simple
      const targetName = textNormalized.replace('auditar', '').trim();
      if (!targetName) {
        await this.dispatchWhatsAppReply(fromPhone, `❌ Debes especificar el nombre de la filial. Ejemplo: "auditar santiago"`);
        return;
      }

      const supabase = getShecqrAdminClient();
      // Buscar la filial con un ILIKE
      const { data: branch } = await supabase.from('shecqr_branches')
        .select('id, name')
        .ilike('name', `%${targetName}%`)
        .maybeSingle();

      if (branch) {
        const { data: loans } = await supabase.from('shecqr_loans').select('*, shecqr_clients(*)').eq('branch_id', branch.id);
        
        let morosos = 0;
        let deudoresText = '';

        if (loans && loans.length > 0) {
          loans.forEach((l: any) => {
            if (l.status === 'DEFAULTED') {
              morosos++;
              deudoresText += `🔴 ${l.shecqr_clients?.full_name} - $${Number(l.principal_amount).toLocaleString('es-CL')} - MOROSO\n`;
            } else {
              deudoresText += `🟢 ${l.shecqr_clients?.full_name} - $${Number(l.principal_amount).toLocaleString('es-CL')} - AL DÍA\n`;
            }
          });
        } else {
          deudoresText = `No hay créditos activos.\n`;
        }

        const msg = `🔍 *Auditoría de Cartera: ${branch.name}*\n\n` +
                    (morosos > 0 ? `⚠️ *Alerta:* Tienes ${morosos} cliente(s) en mora.\n\n` : `✅ *Sano:* No hay morosidad.\n\n`) +
                    `📋 *Detalle de Deudores:*\n` + deudoresText;
        await this.dispatchWhatsAppReply(fromPhone, msg);
      } else {
        await this.dispatchWhatsAppReply(fromPhone, `❌ No se encontró ninguna filial que coincida con "${targetName}".`);
      }
      return;
    }

    // Comando desconocido
    const helpMsg = `🤖 *Asistente shecQR*\n\nSoy tu IA bancaria aislada. Solo manejo cuadratura de filiales y préstamos.\n\nComandos disponibles:\n- *"Estado de filiales"*\n- *"Auditar [nombre de filial]"*`;
    await this.dispatchWhatsAppReply(fromPhone, helpMsg);
  }

  private async dispatchWhatsAppReply(to: string, text: string): Promise<void> {
    if (!this.waToken || !this.waPhoneId) {
      console.warn('⚠️ [shecQR-Oracle] No hay token o phone ID configurado. Mensaje simulado en consola:');
      console.log(`>> PARA ${to}:\n${text}\n`);
      return;
    }

    try {
      const url = `https://graph.facebook.com/v19.0/${this.waPhoneId}/messages`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.waToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: to.replace('+', ''),
          type: 'text',
          text: {
            preview_url: false,
            body: text
          }
        })
      });

      const data = await response.json();
      if (!response.ok) {
        console.error('❌ [shecQR-Oracle] Error de Meta API:', data);
      } else {
        console.log(`✅ [shecQR-Oracle] Respuesta enviada a ${to}`);
      }
    } catch (e: any) {
      console.error('❌ [shecQR-Oracle] Excepción enviando WhatsApp:', e.message);
    }
  }
}
