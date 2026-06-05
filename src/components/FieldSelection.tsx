/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Field } from '../types';
import { fieldsData, formatIDR } from '../data';
import { Info, Sparkles, Check } from 'lucide-react';

interface FieldSelectionProps {
  selectedField: Field;
  setSelectedField: (field: Field) => void;
  fields?: Field[];
}

export default function FieldSelection({ selectedField, setSelectedField, fields = [] }: FieldSelectionProps) {
  const activeFields = fields.length > 0 ? fields : fieldsData;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">
          Langkah 1: Pilih Arena Lapangan
        </h3>
        <span className="rounded-md bg-emerald-50 border border-emerald-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
          {activeFields.length} Lapangan Tersedia
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {activeFields.map((field) => {
          const isSelected = selectedField.id === field.id;
          return (
            <div
              id={`field-card-${field.id}`}
              key={field.id}
              onClick={() => setSelectedField(field)}
              className={`group relative cursor-pointer overflow-hidden rounded-xl border bg-white p-3 transition-all duration-300 ${
                isSelected 
                  ? 'border-emerald-600 shadow-md ring-4 ring-emerald-500/10' 
                  : 'border-slate-200 hover:border-slate-350 shadow-sm'
              }`}
            >
              {/* Image with Referrer Policy and Overlay */}
              <div className="relative h-44 overflow-hidden rounded-lg bg-slate-100">
                <img
                  src={field.imageUrl}
                  alt={field.name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute top-2.5 left-2.5 flex items-center space-x-1 rounded-md bg-slate-900/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-xs">
                  <Sparkles className="h-3 w-3 text-emerald-400" />
                  <span>{field.type}</span>
                </div>
                
                {isSelected && (
                  <div className="absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-md">
                    <Check className="h-4 w-4 stroke-[3]" />
                  </div>
                )}
              </div>

              {/* Dynamic Information Body */}
              <div className="p-2">
                <div className="mb-1 flex items-center justify-between">
                  <h4 className="text-sm font-bold uppercase tracking-wide text-slate-900 group-hover:text-emerald-700 transition-colors">
                    {field.name}
                  </h4>
                </div>

                <p className="line-clamp-2 min-h-[32px] text-xs leading-relaxed text-slate-500">
                  {field.description}
                </p>

                {/* Rates Detail Divider */}
                <div className="my-3.5 border-t border-slate-150"></div>

                {/* Double tariff prices layout */}
                <div className="grid grid-cols-2 gap-2 text-center bg-slate-50 border border-slate-100 rounded-lg p-2.5">
                  <div>
                    <span className="block text-[8px] font-bold uppercase tracking-wider text-slate-400">
                      Sesi Siang (Before 17:00)
                    </span>
                    <span className="font-mono text-xs font-bold text-slate-800">
                      {formatIDR(field.priceDay)}
                      <span className="text-[9px] font-medium text-slate-400">/H</span>
                    </span>
                  </div>
                  <div className="border-l border-slate-200">
                    <span className="block text-[8px] font-bold uppercase tracking-wider text-slate-400">
                      Sesi Malam (From 17:00)
                    </span>
                    <span className="font-mono text-xs font-bold text-emerald-700">
                      {formatIDR(field.priceNight)}
                      <span className="text-[9px] font-medium text-slate-400">/H</span>
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-center space-x-1.5 rounded-lg border border-slate-150 bg-slate-50/50 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <Info className="h-3.5 w-3.5 text-slate-400" />
                  <span>Malam termasuk lampu stadion</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
