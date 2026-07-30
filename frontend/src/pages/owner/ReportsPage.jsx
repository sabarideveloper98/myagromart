import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { BarChart3, Download, Printer, Users, FileText, DollarSign } from 'lucide-react';

const ReportsPage = () => {
  const { addToast } = useToast();
  const [reportData, setReportData] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const [repRes, custRes] = await Promise.all([
          api.get('/reports/sales-report'),
          api.get('/reports/customers')
        ]);
        if (repRes.data.success) setReportData(repRes.data);
        if (custRes.data.success) setCustomers(custRes.data.customers);
      } catch (error) {
        console.error('Error fetching reports:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const handleExportCSV = () => {
    if (!reportData?.report) return;

    let csvContent = "data:text/csv;charset=utf-8,Order ID,Customer Name,Date,Status,Items Count,Amount (INR)\n";
    reportData.report.forEach(row => {
      csvContent += `${row.orderId},"${row.customerName}",${new Date(row.date).toLocaleDateString()},${row.status},${row.itemsCount},${row.amount}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `agromart_sales_report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast('Sales report exported as CSV!', 'success');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 print:space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Business Reports</h1>
          <p className="text-xs text-slate-500 mt-1 print:hidden">Download and print sales performance and operational logs</p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 print:hidden">
          <button
            onClick={handlePrint}
            className="w-full sm:w-auto justify-center px-4 py-3 sm:py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-2"
          >
            <Printer className="w-4 h-4 shrink-0" />
            <span>Print Report</span>
          </button>
          <button
            onClick={handleExportCSV}
            className="w-full sm:w-auto justify-center px-4 py-3 sm:py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-2"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs space-y-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Sales Revenue</span>
          <span className="text-2xl font-extrabold text-emerald-700 block">₹{reportData?.totalSales || 0}</span>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs space-y-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Orders Processed</span>
          <span className="text-2xl font-extrabold text-slate-900 block">{reportData?.totalOrders || 0}</span>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs space-y-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Registered Customers</span>
          <span className="text-2xl font-extrabold text-slate-900 block">{customers.length}</span>
        </div>
      </div>

      {/* Detailed Sales Report Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-xs overflow-hidden space-y-4 p-6">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <FileText className="w-5 h-5 text-emerald-600" />
          <span>Completed Orders Sales Log</span>
        </h2>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-100">
                <th className="p-3">Order ID</th>
                <th className="p-3">Customer Name</th>
                <th className="p-3">Date</th>
                <th className="p-3">Items Count</th>
                <th className="p-3">Order Status</th>
                <th className="p-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan="6" className="p-6 text-center text-slate-400">Loading report...</td></tr>
              ) : reportData?.report?.map((row) => (
                <tr key={row.orderId} className="hover:bg-slate-50/80">
                  <td className="p-3 font-mono font-bold text-slate-900">#{row.orderId}</td>
                  <td className="p-3 font-bold text-slate-800">{row.customerName}</td>
                  <td className="p-3 text-slate-500">{new Date(row.date).toLocaleDateString()}</td>
                  <td className="p-3 font-semibold">{row.itemsCount} items</td>
                  <td className="p-3">
                    <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-md text-[10px]">
                      {row.status}
                    </span>
                  </td>
                  <td className="p-3 font-extrabold text-slate-900 text-right">₹{row.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden divide-y divide-slate-100 print:hidden">
          {loading ? (
            <div className="p-6 text-center text-slate-400 text-sm">Loading report...</div>
          ) : reportData?.report?.length === 0 ? (
            <div className="p-6 text-center text-slate-400 text-sm">No report data found.</div>
          ) : (
            reportData?.report?.map((row) => (
              <div key={row.orderId} className="py-3 flex flex-col gap-2">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="font-mono font-bold text-slate-900 block text-xs">#{row.orderId}</span>
                    <span className="text-[10px] text-slate-500">{new Date(row.date).toLocaleDateString()}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-extrabold text-slate-900 text-sm block">₹{row.amount}</span>
                    <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-md text-[10px] mt-1 inline-block">
                      {row.status}
                    </span>
                  </div>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-800">{row.customerName}</span>
                  <span className="font-semibold text-slate-600">{row.itemsCount} items</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
