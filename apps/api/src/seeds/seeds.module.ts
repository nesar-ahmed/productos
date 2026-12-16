import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompaniesModule } from '../companies/companies.module.js';
import { Component } from '../components/component.entity.js';
import { LifecycleEvent } from '../lifecycle/lifecycle-event.entity.js';
import { Material } from '../materials/material.entity.js';
import { Passport } from '../passports/passport.entity.js';
import { Product } from '../products/product.entity.js';
import { Supplier } from '../suppliers/supplier.entity.js';
import { UsersModule } from '../users/users.module.js';
import { SeedsService } from './seeds.service.js';

@Module({
  imports: [
    UsersModule,
    CompaniesModule,
    TypeOrmModule.forFeature([Supplier, Material, Product, Component, Passport, LifecycleEvent]),
  ],
  providers: [SeedsService],
  exports: [SeedsService],
})
export class SeedsModule {}
