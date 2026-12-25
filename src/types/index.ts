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

export type CardData = Pick<IProduct, 'title' | 'price'>;
export type ProductCardData = CardData & Pick<IProduct, 'category' | 'image'>;
export type PreviewAction = 'product:buy' | 'product:remove' | '';
export type PreviewData = ProductCardData & Pick<IProduct, 'description'> & {
    action: PreviewAction;
    buttonText: string;
};
export type BasketCardData = CardData & { index: number };

export type FormState = { error: string; valid: boolean; busy: boolean };
export type OrderFormData = FormState & Pick<IBuyer, 'payment' | 'address'>;
export type ContactsFormData = FormState & Pick<IBuyer, 'email' | 'phone'>;

export type PageData = { locked: boolean };
export type HeaderData = { count: number };
export type GalleryData = { cards: HTMLElement[]; fallback: boolean };
export type BasketViewData = { rows: HTMLElement[]; total: number; canCheckout: boolean };
export type SuccessData = { total: number };
export type ModalData = { content: HTMLElement | null };
export type ModalScreen = 'product' | 'basket' | 'order' | 'contacts' | 'success';
export type ProductEvent = { id: IProduct['id'] };
