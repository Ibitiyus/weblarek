import type { IBuyer, BuyerErrors } from '../../types';

const emptyBuyer: IBuyer = { payment: '', address: '', email: '', phone: '' };

export class Buyer {
    private data: IBuyer = { ...emptyBuyer };

    update(fields: Partial<IBuyer>): void {
        if (fields.payment !== undefined) this.data.payment = fields.payment;
        if (fields.address !== undefined) this.data.address = fields.address;
        if (fields.email !== undefined) this.data.email = fields.email;
        if (fields.phone !== undefined) this.data.phone = fields.phone;
    }

    getData(): IBuyer {
        return { ...this.data };
    }

    clear(): void {
        this.data = { ...emptyBuyer };
    }

    validate(): BuyerErrors {
        const errors: BuyerErrors = {};
        if (!this.data.payment) errors.payment = 'Выберите способ оплаты';
        if (!this.data.address.trim()) errors.address = 'Введите адрес доставки';
        if (!this.data.email.trim()) errors.email = 'Введите почту';
        if (!this.data.phone.trim()) errors.phone = 'Введите телефон';
        return errors;
    }
}
