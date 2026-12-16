import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Company } from './company.entity.js';

function slugify(name: string): string {
  const slug = name
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);

  return slug.length > 0 ? slug : 'company';
}

@Injectable()
export class CompaniesService {
  constructor(
    @InjectRepository(Company)
    private readonly companiesRepository: Repository<Company>,
  ) {}

  findBySlug(slug: string): Promise<Company | null> {
    return this.companiesRepository.findOne({ where: { slug } });
  }

  ensure(name: string, slug: string): Promise<Company> {
    return this.findOrCreateWithSlug(name, slug);
  }

  async create(name: string): Promise<Company> {
    const baseSlug = slugify(name);
    let slug = baseSlug;
    let suffix = 2;

    while (await this.companiesRepository.exists({ where: { slug } })) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    return this.findOrCreateWithSlug(name, slug);
  }

  private async findOrCreateWithSlug(name: string, slug: string): Promise<Company> {
    const existing = await this.companiesRepository.findOne({ where: { slug } });
    if (existing) {
      return existing;
    }

    const company = this.companiesRepository.create({
      name: name.trim(),
      slug,
    });

    return this.companiesRepository.save(company);
  }
}
