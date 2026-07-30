import React from 'react';

export const ProductCardSkeleton = () => {
  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs space-y-4 animate-pulse">
      <div className="w-full h-48 bg-slate-200 rounded-xl"></div>
      <div className="space-y-2">
        <div className="h-4 bg-slate-200 rounded-sm w-3/4"></div>
        <div className="h-3 bg-slate-200 rounded-sm w-1/2"></div>
      </div>
      <div className="flex items-center justify-between pt-2">
        <div className="h-6 bg-slate-200 rounded-sm w-1/3"></div>
        <div className="h-8 bg-slate-200 rounded-xl w-1/3"></div>
      </div>
    </div>
  );
};

export const TableRowSkeleton = () => {
  return (
    <tr className="animate-pulse border-b border-slate-100">
      <td className="p-4"><div className="h-4 bg-slate-200 rounded-sm w-24"></div></td>
      <td className="p-4"><div className="h-4 bg-slate-200 rounded-sm w-32"></div></td>
      <td className="p-4"><div className="h-4 bg-slate-200 rounded-sm w-16"></div></td>
      <td className="p-4"><div className="h-4 bg-slate-200 rounded-sm w-20"></div></td>
      <td className="p-4"><div className="h-4 bg-slate-200 rounded-sm w-12"></div></td>
    </tr>
  );
};
