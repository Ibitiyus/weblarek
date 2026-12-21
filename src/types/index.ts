export type ApiPostMethods = 'POST' | 'PUT' | 'DELETE';

export interface IApi {
    get<T extends object>(uri: string): Promise<T>;
    post<T extends object>(uri: string, data: object, method?: ApiPostMethods): Promise<T>;
}

export type TPayment = 'card' | 'cash';

export interface IProduct {
    id: string;
    description: string;
    image: string;
    title: string;
    category: string;
    price: number | null;
}

export interface IBuyer {
    payment: TPayment | '';
    email: string;
    phone: string;
    address: string;
}

export type BuyerErrors = Partial<Record<keyof IBuyer, string>>;
export type ProductList = { total: number; items: IProduct[] };
export type Order = IBuyer & { payment: TPayment; items: IProduct['id'][]; total: number };
export type OrderResult = { id: string; total: number };
