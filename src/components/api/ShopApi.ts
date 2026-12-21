import type { IApi, Order, OrderResult, ProductList } from '../../types';

export class ShopApi {
    constructor(private readonly api: IApi) {}

    getProducts(): Promise<ProductList> {
        return this.api.get<ProductList>('/product/');
    }

    submitOrder(order: Order): Promise<OrderResult> {
        return this.api.post<OrderResult>('/order/', order);
    }
}
