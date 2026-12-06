import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { CreateProductInput, Product, UpdateProductInput } from '@t2pr/shared';
import { createProductSchema } from '@t2pr/shared';
import { ProductsRepository } from './products.repository.js';

@Injectable()
export class ProductsService {
  constructor(private readonly repo: ProductsRepository) {}

  list(): Product[] {
    return this.repo.findAll();
  }

  get(id: string): Product {
    const product = this.repo.findById(id);
    if (!product) throw new NotFoundException(`Product ${id} not found`);
    return product;
  }

  create(input: CreateProductInput): Product {
    return this.repo.insert(createProductSchema.parse(input));
  }

  /** Changes name, description and/or price. Stock and id are never changed here. */
  update(id: string, changes: UpdateProductInput): Product {
    const product = this.get(id);
    return this.repo.save({
      ...product,
      name: changes.name ?? product.name,
      description: changes.description ?? product.description,
      priceCents: changes.priceCents ?? product.priceCents,
    });
  }

  /** Changes stock by `delta`. Stock never goes below zero: such a change is refused with 409. */
  adjustStock(id: string, delta: number): Product {
    const product = this.get(id);
    const stock = product.stock + delta;
    if (stock < 0) {
      throw new ConflictException(`Not enough stock for ${id}: ${product.stock} left, ${-delta} requested`);
    }
    return this.repo.save({ ...product, stock });
  }
}
