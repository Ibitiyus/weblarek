import type { IEvents } from '../base/Events';
import type { IProduct } from '../../types';

export class Catalog {
    private items: IProduct[] = [];
    private selectedId: string | null = null;

    constructor(private readonly events?: IEvents) {}

    setItems(items: IProduct[]): void {
        const previousSelection = this.getSelected();
        this.items = [...items];
        if (this.selectedId !== null && !this.findById(this.selectedId)) {
            this.selectedId = null;
        }
        this.events?.emit('catalog:changed');
        if (previousSelection !== this.getSelected()) {
            this.events?.emit('catalog:selection-changed');
        }
    }

    getItems(): IProduct[] {
        return [...this.items];
    }

    findById(id: string): IProduct | undefined {
        return this.items.find(item => item.id === id);
    }

    select(product: IProduct | null): void {
        const id = product?.id ?? null;
        if (this.selectedId === id) return;
        this.selectedId = id;
        this.events?.emit('catalog:selection-changed');
    }

    getSelected(): IProduct | null {
        return this.selectedId === null ? null : this.findById(this.selectedId) ?? null;
    }
}
