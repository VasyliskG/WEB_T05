import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { GadgetEntity } from './gadget.entity';
import { CreateGadgetDto } from './dto/create-gadget.dto';
import { SlugService } from '../shared/slug/slug.service';
import { RequestIdService } from '../shared/request-id/request-id.service';

@Injectable()
export class GadgetsService implements OnModuleInit {
  private readonly logger = new Logger(GadgetsService.name);
  private readonly gadgets: GadgetEntity[] = [];

  constructor(
    private readonly slugService: SlugService,
    private readonly requestIdService: RequestIdService,
  ) {}

  onModuleInit(): void {
    this.create({ title: 'Pro Laptop 16', price: 45000, stock: 8, description: 'Ноутбук для роботи та навчання' }, 'gadget-1');
    this.create({ title: 'Smartphone Nova X', price: 18500, stock: 12, description: 'Сучасний смартфон' }, 'gadget-2');
    this.logger.log('Ініціалізація модуля завершена. Завантажено початкові тестові дані.');
  }

  findAll(): GadgetEntity[] {
    return this.gadgets;
  }

  findOne(id: string): GadgetEntity | undefined {
    return this.gadgets.find((gadget) => gadget.id === id);
  }

  create(dto: CreateGadgetDto, id?: string): GadgetEntity {
    const gadget: GadgetEntity = {
      id: id ?? `gadget-${Date.now()}`,
      title: dto.title,
      slug: this.slugService.generateSlug(dto.title),
      price: dto.price,
      stock: dto.stock,
      description: dto.description,
    };
    this.gadgets.push(gadget);
    return gadget;
  }
}
