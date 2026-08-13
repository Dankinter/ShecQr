'use client';

import { useState, useEffect } from 'react';
import { shecqrBrowserClient } from '@/lib/shecqr/supabase';

export default function AuditTable() {
  const [payments, setPayments] = useState<any[]>([]);
  const [filteredPayments, setFilteredPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filtros
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [amountFilter, setAmountFilter] = useState('ALL');
  const [clientTypeFilter, setClientTypeFilter] = useState('ALL');
  const [workerFilter, setWorkerFilter] = useState('ALL');
  const [zonaFilter, setZonaFilter] = useState('ALL');

  const [workers, setWorkers] = useState<any[]>([]);

  useEffect(() => {
    async function fetchData() {
      // 1. Obtener pagos con datos relacionados de cliente y trabajador
      const { data, error } = await shecqrBrowserClient
        .from('shecqr_payments')
        .select(`
          *,
          shecqr_loans (
            shecqr_clients (
              document_type,
              address,
              full_name
            )
          ),
          shecqr_profiles (
            full_name
          )
        `)
        .order('created_at', { ascending: false })
        .limit(100);

      if (data) {
        setPayments(data);
        setFilteredPayments(data);
        
        // Extraer lista única de trabajadores para el filtro
        const uniqueWorkers = Array.from(new Set(
          data.filter(p => p.shecqr_profiles).map(p => p.shecqr_profiles.full_name)
        ));
        setWorkers(uniqueWorkers);
      }
      setLoading(false);
    }
    fetchData();
  }, []);

  // Lógica de filtrado en cliente
  useEffect(() => {
    let result = payments;

    if (statusFilter !== 'ALL') {
      result = result.filter(p => p.status === statusFilter);
    }

    if (amountFilter === 'HIGH') {
      result = result.filter(p => Number(p.amount) > 500000);
    } else if (amountFilter === 'LOW') {
      result = result.filter(p => Number(p.amount) <= 500000);
    }

    if (clientTypeFilter !== 'ALL') {
      result = result.filter(p => p.shecqr_loans?.shecqr_clients?.document_type === clientTypeFilter);
    }

    if (workerFilter !== 'ALL') {
      result = result.filter(p => p.shecqr_profiles?.full_name === workerFilter);
    }

    if (zonaFilter !== 'ALL') {
      const term = zonaFilter.toLowerCase();
      result = result.filter(p => 
        p.shecqr_loans?.shecqr_clients?.address?.toLowerCase().includes(term)
      );
    }

    setFilteredPayments(result);
  }, [payments, statusFilter, amountFilter, clientTypeFilter, workerFilter, zonaFilter]);


  return (
    <div className="bg-[#121214]/80 backdrop-blur-3xl rounded-[2rem] border border-white/10 overflow-hidden shadow-[0_30px_60px_-10px_rgba(0,0,0,0.8)] mt-8">
      {/* Header */}
      <div className="px-8 py-6 border-b border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-emerald-900/10 to-transparent">
        <h2 className="text-xl font-bold text-white flex items-center gap-3">
          <svg className="w-6 h-6 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>
          Auditoría Maestra de Transacciones
        </h2>
        <span className="text-gray-400 text-sm font-mono bg-white/5 px-3 py-1 rounded-full border border-white/10">
          {filteredPayments.length} registros filtrados
        </span>
      </div>

      {/* Barra de Filtros */}
      <div className="px-8 py-4 border-b border-white/5 bg-black/20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* Provincia / Zona */}
        <div>
          <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Provincia / Zona</label>
          <select 
            value={zonaFilter} 
            onChange={(e) => setZonaFilter(e.target.value)}
            className="w-full bg-[#030712] border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-emerald-500 outline-none"
          >
            <option value="ALL">Todas las Zonas</option>
            <option value="Centro">Zona Centro</option>
            <option value="Norte">Zona Norte</option>
            <option value="Sur">Zona Sur</option>
            <option value="Este">Zona Este</option>
            <option value="Oeste">Zona Oeste</option>
            <option value="Sao Paulo">São Paulo (BR)</option>
            <option value="Rio">Rio de Janeiro (BR)</option>
            <option value="Santiago">Santiago (CL)</option>
          </select>
        </div>

        {/* Trabajador */}
        <div>
          <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Trabajador</label>
          <select 
            value={workerFilter} 
            onChange={(e) => setWorkerFilter(e.target.value)}
            className="w-full bg-[#030712] border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-emerald-500 outline-none"
          >
            <option value="ALL">Todos los trabajadores</option>
            {workers.map(w => (
              <option key={w} value={w}>{w}</option>
            ))}
            <option value="UNKNOWN">Sin asignar</option>
          </select>
        </div>

        {/* Tipo de Cliente */}
        <div>
          <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Tipo de Cliente</label>
          <select 
            value={clientTypeFilter} 
            onChange={(e) => setClientTypeFilter(e.target.value)}
            className="w-full bg-[#030712] border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-emerald-500 outline-none"
          >
            <option value="ALL">Todos</option>
            <option value="CPF">CPF (Brasil)</option>
            <option value="RUT">RUT (Chile)</option>
            <option value="DNI">DNI (Latam)</option>
          </select>
        </div>

        {/* Montos */}
        <div>
          <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Rango de Monto</label>
          <select 
            value={amountFilter} 
            onChange={(e) => setAmountFilter(e.target.value)}
            className="w-full bg-[#030712] border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-emerald-500 outline-none"
          >
            <option value="ALL">Cualquier monto</option>
            <option value="HIGH">Montos Altos (&gt; $500k)</option>
            <option value="LOW">Montos Bajos (&le; $500k)</option>
          </select>
        </div>

        {/* Estado Auditoría */}
        <div>
          <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Auditoría GPS</label>
          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full bg-[#030712] border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-emerald-500 outline-none"
          >
            <option value="ALL">Todos los estados</option>
            <option value="SUSPICIOUS">🔴 SOSPECHOSOS (Riesgo)</option>
            <option value="COMPLETED">🟢 SEGUROS (En Rango)</option>
          </select>
        </div>
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-white/[0.02] text-gray-400 uppercase text-[10px] tracking-wider font-bold">
            <tr>
              <th className="px-6 py-4 whitespace-nowrap">Fecha / Hora</th>
              <th className="px-6 py-4">Monto Recaudado</th>
              <th className="px-6 py-4">Cliente (Comuna)</th>
              <th className="px-6 py-4">Trabajador</th>
              <th className="px-6 py-4">Estado GPS</th>
              <th className="px-6 py-4 text-right">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-500">Cargando inteligencia de datos...</td></tr>
            ) : filteredPayments.length === 0 ? (
              <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-500">No hay transacciones que coincidan con los filtros</td></tr>
            ) : filteredPayments.map((p) => {
              const clientData = p.shecqr_loans?.shecqr_clients || {};
              const workerName = p.shecqr_profiles?.full_name || 'Desconocido';
              const isSuspicious = p.status === 'SUSPICIOUS';

              return (
                <tr key={p.id} className={`hover:bg-white/[0.02] transition-colors ${isSuspicious ? 'bg-red-500/[0.03]' : ''}`}>
                  <td className="px-6 py-4 text-gray-300 font-mono text-xs">
                    {new Date(p.created_at).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 font-mono text-white font-bold text-base">
                    ${Number(p.amount).toLocaleString('es-CL')}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-bold text-emerald-50">{clientData.full_name || 'N/A'}</div>
                    <div className="text-[10px] text-gray-500 truncate max-w-[200px]" title={clientData.address || ''}>
                      <span className="bg-white/10 px-1 rounded mr-1 font-mono text-emerald-400">{clientData.document_type || 'N/A'}</span>
                      {clientData.address || 'Sin dirección'}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-300">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded bg-gray-800 border border-gray-700 flex items-center justify-center text-[10px] font-bold">
                        W
                      </div>
                      {workerName}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {isSuspicious ? (
                      <div>
                        <span className="bg-red-500/20 text-red-400 px-2 py-1 rounded-md text-[10px] font-bold border border-red-500/30 flex items-center gap-1 w-max">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span> SOSPECHOSO
                        </span>
                        <div className="text-[10px] text-red-500/70 mt-1 font-mono">{Number(p.distance_to_client).toLocaleString(undefined, {maximumFractionDigits:1})}m desvío</div>
                      </div>
                    ) : (
                      <div>
                        <span className="bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded-md text-[10px] font-bold border border-emerald-500/20">
                          SEGURO
                        </span>
                        <div className="text-[10px] text-gray-500 mt-1 font-mono">{p.distance_to_client ? Number(p.distance_to_client).toLocaleString(undefined, {maximumFractionDigits:1}) + 'm' : 'Auditado'}</div>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-emerald-500 hover:text-white transition-colors font-bold text-xs uppercase tracking-wider">
                      Detalle
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
