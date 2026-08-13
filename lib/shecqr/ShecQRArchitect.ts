import { Pool } from 'pg';

const LendingArchitect = {
    calculateFrenchAmortization: (principalAmount: number, monthlyInterestRate: number, termMonths: number) => {
        return [];
    }
};

export interface ShecQRLoanParams {
    clientId: string;
    branchId: string;
    principalAmount: number;
    monthlyInterestRate: number;
    openingCommission: number;
    termMonths: number;
    paymentDay: number;
}

export class ShecQRArchitect {
    private pool: Pool;

    constructor(pool: Pool) {
        this.pool = pool;
    }

    /**
     * Matriz transfiere saldo virtual a una filial para que opere en la calle.
     */
    public async allocateBranchWallet(branchId: string, amount: number): Promise<void> {
        const query = `
            UPDATE shecqr_core.shecqr_branches
            SET wallet_balance = wallet_balance + $1
            WHERE id = $2
            RETURNING wallet_balance;
        `;
        const result = await this.pool.query(query, [amount, branchId]);
        if (result.rowCount === 0) {
            throw new Error(`Branch ${branchId} not found`);
        }
    }

    /**
     * Una filial emite un préstamo a un cliente final.
     * Consume el motor LendingArchitect the Synaptic, pero descuenta el saldo the la billetera filial.
     */
    public async issueLoanFromBranch(params: ShecQRLoanParams): Promise<any> {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');

            // 1. Verificar y descontar wallet the la filial
            const checkWallet = `
                UPDATE shecqr_core.shecqr_branches
                SET wallet_balance = wallet_balance - $1
                WHERE id = $2 AND wallet_balance >= $1
                RETURNING wallet_balance;
            `;
            const walletResult = await client.query(checkWallet, [params.principalAmount, params.branchId]);
            
            if (walletResult.rowCount === 0) {
                throw new Error(`Fondos insuficientes en la billetera de la filial para emitir un crédito de ${params.principalAmount}`);
            }

            // 2. Crear registro the Préstamo en shecqr_core
            const insertLoan = `
                INSERT INTO shecqr_core.shecqr_loans 
                (client_id, branch_id, principal_amount, monthly_interest_rate, opening_commission, term_months, payment_day)
                VALUES ($1, $2, $3, $4, $5, $6, $7)
                RETURNING id;
            `;
            const loanResult = await client.query(insertLoan, [
                params.clientId, params.branchId, params.principalAmount, 
                params.monthlyInterestRate, params.openingCommission, params.termMonths, params.paymentDay
            ]);
            
            const loanId = loanResult.rows[0].id;

            // 3. Generar la tabla the amortización con el motor core
            const amortizationTable = LendingArchitect.calculateFrenchAmortization(
                params.principalAmount,
                params.monthlyInterestRate,
                params.termMonths
            );

            await client.query('COMMIT');

            return {
                loanId,
                schedule: amortizationTable,
                remainingBranchWallet: walletResult.rows[0].wallet_balance
            };
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Cajero recibe efectivo, escanea QR del cliente y toma foto del dinero.
     */
    public async registerPhysicalPayment(
        loanId: string, 
        amount: number, 
        cashierId: string, 
        photoUrl: string, 
        qrSignature: string
    ): Promise<string> {
        const query = `
            INSERT INTO shecqr_core.shecqr_payments 
            (loan_id, amount_paid, cash_photo_url, client_qr_signature, cashier_id)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING id;
        `;
        const result = await this.pool.query(query, [loanId, amount, photoUrl, qrSignature, cashierId]);
        return result.rows[0].id;
    }
}
