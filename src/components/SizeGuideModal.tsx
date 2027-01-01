import { X } from 'lucide-react';
import { SIZE_GUIDE_ROWS } from '../data/catalog.ts';

interface SizeGuideModalProps {
  open: boolean;
  onClose: () => void;
}

export function SizeGuideModal({ open, onClose }: SizeGuideModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141312]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="size-guide-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#FAF8F5] p-6 sm:p-8 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-[#E3DBD0] pb-4">
          <div>
            <h2 id="size-guide-title" className="font-serif text-2xl font-medium text-[#141312]">
              Garment Size Guide
            </h2>
            <p className="mt-1 text-xs text-[#665E56]">
              Standard Fashion&amp;Fashion stitched Pakistani suit measurements (in inches)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer p-1.5 text-[#665E56] transition-colors hover:text-[#141312]"
            aria-label="Close size guide"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm tabular-nums">
            <thead>
              <tr className="border-b border-[#E3DBD0] text-xs font-medium text-[#665E56]">
                <th className="py-3 pr-4">Size</th>
                <th className="py-3 pr-4">Chest</th>
                <th className="py-3 pr-4">Waist</th>
                <th className="py-3 pr-4">Hip</th>
                <th className="py-3 pr-4">Shirt Length</th>
                <th className="py-3">Trouser Length</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE5DC]">
              {SIZE_GUIDE_ROWS.map((row) => (
                <tr key={row.size} className="text-[#141312]">
                  <td className="py-3 pr-4 font-medium">{row.size}</td>
                  <td className="py-3 pr-4">{row.chest}</td>
                  <td className="py-3 pr-4">{row.waist}</td>
                  <td className="py-3 pr-4">{row.hip}</td>
                  <td className="py-3 pr-4">{row.shirtLength}</td>
                  <td className="py-3">{row.trouserLength}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-5 text-xs leading-relaxed text-[#665E56]">
          All measurements reflect the finished garment with a relaxed contemporary drape. If you are between sizes, we recommend sizing up for structured silk and organza silhouettes. For bespoke tailoring advice, visit our Malir flagship or reach us via WhatsApp.
        </p>
      </div>
    </div>
  );
}
