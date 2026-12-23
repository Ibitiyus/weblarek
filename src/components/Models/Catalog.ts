import type { IProduct } from '../../types';

export class Catalog {
    private items: IProduct[] = [];
    private selectedId: string | null = null;

    setItems(items: IProduct[]): void {
        this.items = [...items];
        if (this.selectedId !== null && !this.findById(this.selectedId)) {
            this.selectedId = null;
        }
    }

    getItems(): IProduct[] {
        return [...this.items];
    }

    findById(id: string): IProduct | undefined {
        return this.items.find(item => item.id === id);
    }

    select(product: IProduct | null): void {
        this.selectedId = product?.id ?? null;
    }

    getSelected(): IProduct | null {
        return this.selectedId === null ? null : this.findById(this.selectedId) ?? null;
    }
}
