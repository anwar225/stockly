import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentStore } from '@/lib/get-current-store'
import { requireRole } from '@/lib/auth-helpers'
import { handleAuthError } from '@/lib/auth-helpers'

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    const { sellingPrice } = body

    // Validation
    if (typeof sellingPrice !== 'number' || sellingPrice <= 0) {
      return NextResponse.json(
        { error: 'Le prix de vente doit être un nombre positif' },
        { status: 400 }
      )
    }

    // Vérifier les permissions : OWNER, ADMIN, MANAGER
    const { store } = await requireRole(['OWNER', 'ADMIN', 'MANAGER'])

    // Update product in a transaction with validation
    const product = await prisma.$transaction(async (tx) => {
      // Verify product exists and belongs to this store
      const existingProduct = await tx.product.findFirst({
        where: {
          id,
          storeId: store.id,
        },
      })

      if (!existingProduct) {
        throw new Error('Produit introuvable ou n\'appartenant pas à ce magasin')
      }

      // Update selling price
      return await tx.product.update({
        where: { id },
        data: {
          sellingPrice: sellingPrice,
        },
        include: {
          category: true,
          brand: true,
        },
      })
    })

    // Convert Decimal to Number for JSON serialization
    const serializedProduct = {
      ...product,
      purchasePrice: Number(product.purchasePrice),
      sellingPrice: product.sellingPrice !== null ? Number(product.sellingPrice) : null,
    }

    return NextResponse.json(serializedProduct)
  } catch (error) {
    // Gestion centralisée des erreurs d'authentification
    const authError = handleAuthError(error as Error)
    if (authError.status !== 500) {
      return authError
    }

    console.error('Error updating product:', error)

    // Handle validation errors from transaction
    if (error instanceof Error && error.message === 'Produit introuvable ou n\'appartenant pas à ce magasin') {
      return NextResponse.json(
        { error: error.message },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to update product' },
      { status: 500 }
    )
  }
}
