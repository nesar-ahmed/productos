import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { Component } from '../components/component.entity.js';
import { LifecycleEvent } from '../lifecycle/lifecycle-event.entity.js';
import { Material } from '../materials/material.entity.js';
import { Passport } from '../passports/passport.entity.js';
import { Product } from '../products/product.entity.js';
import { Supplier } from '../suppliers/supplier.entity.js';
import { DashboardController } from './dashboard.controller.js';
import { DashboardService } from './dashboard.service.js';

@Module({
  imports: [
    AuthModule,
    TypeOrmModule.forFeature([Product, Component, Supplier, Material, Passport, LifecycleEvent]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
