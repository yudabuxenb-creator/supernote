import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export type ReportType = 'missing' | 'moved';
export type ReportStatus = 'open' | 'resolved' | 'ignored';

export interface ProductReport {
  id: string;
  branch_id: string;
  product_barcode: string;
  product_name: string;
  report_type: ReportType;
  new_aisle_number: number | null;
  note: string;
  status: ReportStatus;
  confirmations: number;
  created_at: string;
  updated_at: string;
}

const RECENT_WINDOW_MS = 48 * 60 * 60 * 1000;

interface ReportRow {
  id: string;
  branch_id: string;
  product_barcode: string;
  product_name: string;
  report_type: string;
  new_aisle_number: number | null;
  note: string;
  status: string;
  confirmations: number;
  created_at: string;
  updated_at: string;
}

function rowToReport(row: ReportRow): ProductReport {
  return {
    id: row.id,
    branch_id: row.branch_id,
    product_barcode: row.product_barcode,
    product_name: row.product_name,
    report_type: row.report_type as ReportType,
    new_aisle_number: row.new_aisle_number,
    note: row.note,
    status: row.status as ReportStatus,
    confirmations: row.confirmations,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function useProductReports(branchId: string) {
  const [reports, setReports] = useState<ProductReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReports = useCallback(async () => {
    const { data, error: fetchError } = await supabase
      .from('product_reports')
      .select('*')
      .eq('branch_id', branchId)
      .order('created_at', { ascending: false })
      .limit(200);
    if (fetchError) {
      setError('לא ניתן לטעון דיווחי קונים כרגע.');
      return;
    }
    setError(null);
    setReports(((data ?? []) as ReportRow[]).map(rowToReport));
  }, [branchId]);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    fetchReports().finally(() => { if (active) setIsLoading(false); });

    const channel = supabase
      .channel(`product-reports-${branchId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'product_reports', filter: `branch_id=eq.${branchId}` }, () => {
        void fetchReports();
      })
      .subscribe();

    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, [branchId, fetchReports]);

  const addReport = useCallback(async (input: {
    productBarcode: string;
    productName: string;
    reportType: ReportType;
    newAisleNumber?: number | null;
    note?: string;
  }): Promise<boolean> => {
    const { error: insertError } = await supabase.from('product_reports').insert({
      branch_id: branchId,
      product_barcode: input.productBarcode,
      product_name: input.productName,
      report_type: input.reportType,
      new_aisle_number: input.newAisleNumber ?? null,
      note: input.note ?? '',
    });
    if (insertError) {
      setError('הדיווח לא נשלח לענן כרגע.');
      return false;
    }
    await fetchReports();
    return true;
  }, [branchId, fetchReports]);

  const confirmReport = useCallback(async (id: string): Promise<boolean> => {
    const current = reports.find((report) => report.id === id);
    if (!current) return false;
    const { error: updateError } = await supabase
      .from('product_reports')
      .update({ confirmations: current.confirmations + 1, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (updateError) return false;
    await fetchReports();
    return true;
  }, [reports, fetchReports]);

  const updateStatus = useCallback(async (id: string, status: ReportStatus): Promise<boolean> => {
    const { error: updateError } = await supabase
      .from('product_reports')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (updateError) return false;
    await fetchReports();
    return true;
  }, [fetchReports]);

  const activeReports = reports.filter((report) => report.status === 'open');
  const recentByBarcode = new Map<string, ProductReport>();
  for (const report of activeReports) {
    if (Date.now() - new Date(report.created_at).getTime() > RECENT_WINDOW_MS) continue;
    const existing = recentByBarcode.get(report.product_barcode);
    if (!existing || new Date(report.created_at) > new Date(existing.created_at)) recentByBarcode.set(report.product_barcode, report);
  }

  return { reports, activeReports, recentByBarcode, isLoading, error, addReport, confirmReport, updateStatus, refetch: fetchReports };
}
