import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { X, Save } from 'lucide-react'
import type { Product } from '@/types/product.types'

const editProductSchema = z.object({
  sellingPrice: z.number().positive('Le prix de vente doit être positif'),
})

interface ProductEditDialogProps {
  product: Product
  onClose: () => void
  onSubmit: (sellingPrice: number) => void
  isLoading?: boolean
}

export function ProductEditDialog({ product, onClose, onSubmit, isLoading }: ProductEditDialogProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<{ sellingPrice: number }>({
    resolver: zodResolver(editProductSchema),
    defaultValues: {
      sellingPrice: product.sellingPrice || 0,
    },
  })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 p-6">
          <div>
            <h2 className="font-display text-xl font-bold">Modifier le prix de vente</h2>
            <p className="mt-1 text-sm text-slate-500">Définissez le prix de vente pour <strong>{product.name}</strong>.</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit((data) => onSubmit(data.sellingPrice))} className="space-y-6 p-6">
          <div>
            <label className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">Prix de vente (MAD)</span>
              <input
                type="number"
                step="0.01"
                {...register('sellingPrice', { valueAsNumber: true })}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
              />
              {errors.sellingPrice && <span className="text-xs text-rose-500">{errors.sellingPrice.message as string}</span>}
            </label>
            <p className="mt-2 text-xs text-slate-500">
              Prix d'achat actuel : <strong>{product.purchasePrice.toLocaleString()} MAD</strong>
            </p>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 text-sm font-semibold text-white shadow-sm shadow-emerald-200 hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-solid border-white border-r-transparent"></div>
                  Enregistrement...
                </>
              ) : (
                <>
                  <Save size={17} />
                  Enregistrer
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
