import type { IEvents } from '../base/Events';
import type { IProduct } from '../../types';

export class Basket {
    private items: IProduct[] = [];

    constructor(private readonly events?: IEvents) {}

    getItems(): IProduct[] {
        return [...this.items];
    }

    has(id: string): boolean {
        return this.items.some(item => item.id === id);
    }

    add(product: IProduct): void {
        if (product.price !== null && !this.has(product.id)) {
            this.items.push(product);
            this.events?.emit('basket:changed');
        }
    }

    remove(product: IProduct): void {
        if (!this.has(product.id)) return;
        this.items = this.items.filter(item => item.id !== product.id);
        this.events?.emit('basket:changed');
    }

    clear(): void {
        if (!this.items.length) return;
        this.items = [];
        this.events?.emit('basket:changed');
    }

    getTotal(): number {
        return this.items.reduce((sum, item) => sum + (item.price ?? 0), 0);
    }

    getCount(): number {
        return this.items.length;
    }
}
