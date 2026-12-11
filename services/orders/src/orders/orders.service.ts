import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import type { CreateOrderInput, Order, OrderLine } from '@t2pr/shared';
import { orderTotal } from '@t2pr/shared';
import { CatalogClient, CatalogUnavailableError } from '../catalog/catalog.client.js';
import { OrdersRepository } from './orders.repository.js';

export type ReleaseContext = { kind: 'order'; orderId: string } | { kind: 'rollback' };

@Injectable()
export class OrdersService {
  constructor(
    private readonly catalog: CatalogClient,
    private readonly repo: OrdersRepository,
    private readonly logger: Logger,
  ) {}

  list(): Order[] {
    return this.repo.findAll();
  }

  get(id: string): Order {
    const order = this.repo.findById(id);
    if (!order) throw new NotFoundException(`Order ${id} not found`);
    return order;
  }

  /**
   * Places an order: looks every product up, reserves its stock in the catalog, and stores the order.
   * If any reservation fails, the ones already made are given back, so a refused order leaves stock as it was.
   */
  async place(input: CreateOrderInput): Promise<Order> {
    const items = mergeDuplicateItems(input.items);
    const lines: OrderLine[] = [];
    const reserved: { productId: string; quantity: number }[] = [];
    try {
      for (const item of items) {
        const product = await this.catalog.getProduct(item.productId);
        if (!product) throw new BadRequestException(`Unknown product ${item.productId}`);
        const ok = await this.catalog.adjustStock(product.id, -item.quantity);
        if (!ok) throw new ConflictException(`Not enough stock for ${product.name}`);
        reserved.push({ productId: product.id, quantity: item.quantity });
        lines.push({
          productId: product.id,
          name: product.name,
          quantity: item.quantity,
          unitPriceCents: product.priceCents,
          lineTotalCents: product.priceCents * item.quantity,
        });
      }
    } catch (error) {
      await this.release(reserved, { kind: 'rollback' });
      if (error instanceof CatalogUnavailableError) throw new ServiceUnavailableException('Catalog is unavailable');
      throw error;
    }
    return this.repo.save({
      id: this.repo.newId(),
      customerEmail: input.customerEmail,
      lines,
      totalCents: orderTotal(lines),
      status: 'placed',
      createdAt: new Date().toISOString(),
    });
  }

  /** Cancels a placed order and returns its stock to the catalog. Cancelling twice is refused. */
  async cancel(id: string): Promise<Order> {
    const order = this.get(id);
    if (order.status === 'cancelled') throw new ConflictException(`Order ${id} is already cancelled`);
    await this.release(order.lines, { kind: 'order', orderId: order.id });
    return this.repo.save({ ...order, status: 'cancelled' });
  }

  private async release(items: { productId: string; quantity: number }[], context: ReleaseContext): Promise<void> {
    for (const item of items) {
      try {
        await this.catalog.adjustStock(item.productId, item.quantity);
      } catch (error) {
        // Best effort: a lost release only leaves stock lower than it should be; it never oversells. Log it so it can be fixed by hand.
        this.logger.warn(releaseFailureMessage(context, item, error));
      }
    }
  }
}

function mergeDuplicateItems(items: CreateOrderInput['items']): CreateOrderInput['items'] {
  const merged = new Map<string, number>();
  for (const item of items) merged.set(item.productId, (merged.get(item.productId) ?? 0) + item.quantity);
  return [...merged].map(([productId, quantity]) => ({ productId, quantity }));
}

function releaseFailureMessage(
  context: ReleaseContext,
  item: { productId: string; quantity: number },
  error: unknown,
): string {
  const target = context.kind === 'order' ? `order ${context.orderId}` : 'rollback';
  const reason = error instanceof Error ? error.message : String(error);
  return `Stock release failed for ${target}: product ${item.productId}, quantity ${item.quantity}: ${reason}`;
}
