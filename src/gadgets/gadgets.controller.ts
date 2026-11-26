import { Body, Controller, Get, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import { GadgetsService } from './gadgets.service';
import { CreateGadgetDto } from './dto/create-gadget.dto';
import { RequestIdService } from '../shared/request-id/request-id.service';

@Controller('gadgets')
export class GadgetsController {
  constructor(
    private readonly gadgetsService: GadgetsService,
    private readonly requestIdService: RequestIdService,
  ) {}

  @Get()
  findAll(@Res({ passthrough: true }) response: Response) {
    response.setHeader('X-Request-Id', this.requestIdService.getId());
    return this.gadgetsService.findAll();
  }

  @Post()
  create(@Body() dto: CreateGadgetDto) {
    return this.gadgetsService.create(dto);
  }
}
