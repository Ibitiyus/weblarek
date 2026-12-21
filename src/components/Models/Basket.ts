import type { IProduct } from '../../types';

export class Basket {
    private items: IProduct[] = [];

    getItems(): IProduct[] {
        return [...this.items];
    }

    has(id: string): boolean {
        return this.items.some(item => item.id === id);
    }

    add(product: IProduct): void {
        if (product.price !== null && !this.has(product.id)) {
            this.items.push(product);
        }
    }

    remove(product: IProduct): void {
        this.items = this.items.filter(item => item.id !== product.id);
    }

    clear(): void {
        this.items = [];
    }

    getTotal(): number {
        return this.items.reduce((sum, item) => sum + (item.price ?? 0), 0);
    }

    getCount(): number {
        return this.items.length;
    }
}
