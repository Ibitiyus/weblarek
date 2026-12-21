import type { IProduct } from '../../types';

export class Catalog {
    private items: IProduct[] = [];
    private selected: IProduct | null = null;

    setItems(items: IProduct[]): void {
        this.items = [...items];
    }

    getItems(): IProduct[] {
        return [...this.items];
    }

    findById(id: string): IProduct | undefined {
        return this.items.find(item => item.id === id);
    }

    select(product: IProduct | null): void {
        this.selected = product;
    }

    getSelected(): IProduct | null {
        return this.selected;
    }
}
