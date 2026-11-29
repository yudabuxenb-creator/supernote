export type ProductStatus = 'pending' | 'scanned' | 'skipped';

export interface Product {
  id: string;
  name: string;
  barcode: string;
  location: string;
  instruction: string;
  image: string;
  price: number;
  quantity: number;
  aisleNumber: number;
  isPermanent: boolean;
}

export interface CartItem extends Product {
  status: ProductStatus;
  scannedAt?: number;
  skippedAt?: number;
}

export interface StoreOffer {
  id: string;
  productName: string;
  description: string;
  discountText: string;
  triggerAisle: number;
  productImage: string;
  barcode: string;
  price: number;
  originalPrice: number;
  location: string;
  instruction: string;
}

export interface UnknownProduct {
  barcode: string;
  guessedName: string;
}
