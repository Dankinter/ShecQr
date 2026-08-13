# 🏦 Onboarding shecQR - Sistema Bancario Autónomo B2B2C

Bienvenido al código fuente independiente de **shecQR**. 
Este proyecto nació como un módulo interno de **Synaptic Space ERPC** pero ahora ha evolucionado a ser una plataforma autónoma, diseñada específicamente para el negocio bancario (prestamistas, matrices y filiales), operando bajo el paraguas y las órdenes del ERPC de Synaptic vía API, pero manteniendo sus propios datos de forma privada.

## 🚀 Arquitectura y Naturaleza
shecQR **no** es un software contable fiscal. Su responsabilidad está limitada a:
1. **Administrar Préstamos y Filiales**: Gestión de la liquidez por cada sucursal (Matriz y Calle).
2. **Cuadratura Mensual Pura**: Mantener la partida doble cuadradísima para la salud del negocio bancario.
3. **Reportes Transparentes**: Entregar a fin de mes los "números listos para declarar en cualquier país" pero sin reglas impositivas duras.
4. **Agente de WhatsApp Aislado**: Cuenta con el `ShecqrWhatsAppOracle`, una IA bancaria que **no tiene conexión** con el Identity Vault ni el Tax Architect de Synaptic MVM. Todo esto ocurre mediante webhooks dedicados (`/api/whatsapp`).

## 🔗 Relación con Synaptic Space ERPC
Aunque shecQR tiene su propia base de datos (Supabase independiente) y no mezcla datos con MVM, está pensado para ser **comandado y auditado por Synaptic**.
- En el futuro, Synaptic ERPC se conectará a shecQR mediante APIs cifradas para extraer la cuadratura y ofrecerle a este cliente B2B servicios adicionales (ej. preparar sus impuestos reales si el cliente contrata a los contadores de Synaptic).
- Si el dueño del banco shecQR decide que Synaptic maneje su tributación, se creará un puente API de un solo sentido para enviar los Balances Financieros desde aquí hacia el Cerebro Fiscal de MVM.

## 📦 Estructura del Proyecto
- `app/login`: Autenticación satelital.
- `app/dashboard`: Centro de Comando B2B.
- `lib/shecqr/ShecqrWhatsAppOracle.ts`: El cerebro de la IA encapsulado.
- `app/api/whatsapp`: Webhook para la API de Meta Graph (independiente de Synaptic).

## 💡 Flujo de Trabajo
Este repositorio ya está listo para ser desplegado en Vercel. 
Las variables de entorno (`.env.local`) que necesitas son únicas para este proyecto (URL de Supabase, Anon Key y Tokens de Meta). Asegúrate de no usar jamás las credenciales de Synaptic aquí adentro.
