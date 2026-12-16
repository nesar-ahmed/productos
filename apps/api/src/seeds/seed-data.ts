import type { ProductStatus } from '@productos/domain';

export interface SeedSupplierData {
  key: string;
  name: string;
  country: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  status: 'active' | 'inactive';
}

export interface SeedMaterialData {
  key: string;
  name: string;
  category: string;
  description: string;
  countryOfOrigin: string;
  composition: string;
  recyclabilityInfo: string;
}

export interface SeedComponentData {
  name: string;
  description: string;
  quantity: number;
  unit: string;
  countryOfOrigin: string;
  materialKey?: string;
  supplierKey?: string;
}

export interface SeedPassportData {
  version: number;
  publishedHoursAgo: number;
}

export interface SeedProductData {
  key: string;
  name: string;
  sku: string;
  description: string;
  brand: string;
  category: string;
  imageUrl: string;
  countryOfManufacture: string;
  productionDate: string;
  status: ProductStatus;
  createdHoursAgo: number;
  updatedHoursAgo: number;
  components: SeedComponentData[];
  passports: SeedPassportData[];
}

export interface SeedEventData {
  eventType: string;
  entityType: 'product' | 'component';
  entityKey: string;
  description: string;
  occurredHoursAgo: number;
  beforeState?: Record<string, unknown>;
  afterState?: Record<string, unknown>;
}

export interface SeedCompanyData {
  name: string;
  slug: string;
  suppliers: SeedSupplierData[];
  materials: SeedMaterialData[];
  products: SeedProductData[];
  events: SeedEventData[];
}

export const SEED_COMPANY_DATA: SeedCompanyData[] = [
  {
    name: 'Northline Studio',
    slug: 'northline-studio',
    suppliers: [
      {
        key: 'baltic-metals',
        name: 'Baltic Metals Co.',
        country: 'Estonia',
        contactName: 'Marta Kalnina',
        contactEmail: 'marta@balticmetals.example',
        contactPhone: '+371 2000 1001',
        status: 'active',
      },
      {
        key: 'lumen-components',
        name: 'Lumen Components Ltd.',
        country: 'Germany',
        contactName: 'Jonas Weber',
        contactEmail: 'jonas@lumencomponents.example',
        contactPhone: '+49 30 5550 120',
        status: 'active',
      },
      {
        key: 'cork-naturals',
        name: 'Cork & Co. Naturals',
        country: 'Portugal',
        contactName: 'Ines Duarte',
        contactEmail: 'ines@corknaturals.example',
        contactPhone: '+351 210 555 018',
        status: 'active',
      },
    ],
    materials: [
      {
        key: 'recycled-aluminium',
        name: 'Recycled Aluminium',
        category: 'Metal',
        description: 'Low-carbon extruded aluminium for structural and heat-sink parts.',
        countryOfOrigin: 'Portugal',
        composition: '85% post-consumer aluminium, 15% virgin aluminium',
        recyclabilityInfo: 'Fully recyclable in standard metal streams.',
      },
      {
        key: 'cork-composite',
        name: 'Cork Composite',
        category: 'Bio-based',
        description: 'Pressed cork composite used for acoustic and tactile surfaces.',
        countryOfOrigin: 'Portugal',
        composition: '92% cork granulate, 8% natural binder',
        recyclabilityInfo: 'Biodegradable; accepted in organic collection streams.',
      },
      {
        key: 'polycarbonate',
        name: 'Recycled Polycarbonate',
        category: 'Polymer',
        description: 'Impact-resistant recycled polycarbonate for housings and light covers.',
        countryOfOrigin: 'Germany',
        composition: '70% post-industrial polycarbonate',
        recyclabilityInfo: 'Recyclable where polycarbonate collection is available.',
      },
      {
        key: 'recycled-textile',
        name: 'Recycled PET Textile',
        category: 'Textile',
        description: 'Woven fabric produced from post-consumer plastic bottles.',
        countryOfOrigin: 'Spain',
        composition: '100% recycled PET',
        recyclabilityInfo: 'Recyclable through textile take-back programmes.',
      },
    ],
    products: [
      {
        key: 'aurora-lamp',
        name: 'Aurora Modular Lamp',
        sku: 'NL-LAMP-001',
        description: 'Modular desk lamp with a recycled aluminium base and replaceable LED module.',
        brand: 'Northline Studio',
        category: 'Lighting',
        imageUrl: 'https://images.example.com/productos/aurora-lamp.jpg',
        countryOfManufacture: 'Portugal',
        productionDate: '2026-11-12',
        status: 'active',
        createdHoursAgo: 720,
        updatedHoursAgo: 2,
        components: [
          {
            name: 'Lamp assembly',
            description: 'Primary structural assembly',
            quantity: 1,
            unit: 'unit',
            countryOfOrigin: 'Portugal',
            materialKey: 'recycled-aluminium',
            supplierKey: 'baltic-metals',
          },
          {
            name: 'Recycled aluminium base',
            description: 'Weighted base plate',
            quantity: 1,
            unit: 'unit',
            countryOfOrigin: 'Portugal',
            materialKey: 'recycled-aluminium',
            supplierKey: 'baltic-metals',
          },
          {
            name: 'LED module',
            description: 'Replaceable warm-white LED light engine',
            quantity: 1,
            unit: 'unit',
            countryOfOrigin: 'Germany',
            materialKey: 'polycarbonate',
            supplierKey: 'lumen-components',
          },
          {
            name: 'Textile power cable',
            description: 'Braided low-voltage power cable',
            quantity: 1,
            unit: 'unit',
            countryOfOrigin: 'Spain',
            materialKey: 'recycled-textile',
            supplierKey: 'cork-naturals',
          },
        ],
        passports: [
          { version: 1, publishedHoursAgo: 360 },
          { version: 2, publishedHoursAgo: 48 },
        ],
      },
      {
        key: 'harbor-chair',
        name: 'Harbor Task Chair',
        sku: 'NL-CHR-014',
        description: 'Adjustable task chair with a recycled aluminium frame and cork armrests.',
        brand: 'Northline Studio',
        category: 'Furniture',
        imageUrl: 'https://images.example.com/productos/harbor-chair.jpg',
        countryOfManufacture: 'Portugal',
        productionDate: '2026-10-03',
        status: 'active',
        createdHoursAgo: 960,
        updatedHoursAgo: 26,
        components: [
          {
            name: 'Chair frame',
            description: 'Structural frame and five-star base',
            quantity: 1,
            unit: 'unit',
            countryOfOrigin: 'Portugal',
            materialKey: 'recycled-aluminium',
            supplierKey: 'baltic-metals',
          },
          {
            name: 'Seat shell',
            description: 'Moulded seat structure',
            quantity: 1,
            unit: 'unit',
            countryOfOrigin: 'Germany',
            materialKey: 'polycarbonate',
            supplierKey: 'lumen-components',
          },
          {
            name: 'Cushion',
            description: 'Removable seat cushion',
            quantity: 1,
            unit: 'unit',
            countryOfOrigin: 'Spain',
            materialKey: 'recycled-textile',
            supplierKey: 'cork-naturals',
          },
          {
            name: 'Cork armrests',
            description: 'Pair of cork composite armrest pads',
            quantity: 2,
            unit: 'unit',
            countryOfOrigin: 'Portugal',
            materialKey: 'cork-composite',
            supplierKey: 'cork-naturals',
          },
        ],
        passports: [{ version: 1, publishedHoursAgo: 200 }],
      },
      {
        key: 'field-speaker',
        name: 'Field Notes Speaker',
        sku: 'NL-AUD-007',
        description: 'Compact wireless speaker with a recycled textile grille.',
        brand: 'Northline Studio',
        category: 'Audio',
        imageUrl: 'https://images.example.com/productos/field-speaker.jpg',
        countryOfManufacture: 'Germany',
        productionDate: '2026-09-18',
        status: 'active',
        createdHoursAgo: 600,
        updatedHoursAgo: 8,
        components: [
          {
            name: 'Speaker housing',
            description: 'Acoustic enclosure',
            quantity: 1,
            unit: 'unit',
            countryOfOrigin: 'Germany',
            materialKey: 'polycarbonate',
            supplierKey: 'lumen-components',
          },
          {
            name: 'Driver module',
            description: 'Full-range speaker driver',
            quantity: 1,
            unit: 'unit',
            countryOfOrigin: 'Germany',
            supplierKey: 'lumen-components',
          },
          {
            name: 'Fabric grille',
            description: 'Woven protective front grille',
            quantity: 1,
            unit: 'unit',
            countryOfOrigin: 'Spain',
            materialKey: 'recycled-textile',
            supplierKey: 'cork-naturals',
          },
        ],
        passports: [{ version: 1, publishedHoursAgo: 120 }],
      },
      {
        key: 'drift-case',
        name: 'Drift Travel Case',
        sku: 'NL-ACC-021',
        description: 'Hard-shell travel case with a recycled textile liner.',
        brand: 'Northline Studio',
        category: 'Accessories',
        imageUrl: 'https://images.example.com/productos/drift-case.jpg',
        countryOfManufacture: 'Portugal',
        productionDate: '2026-12-01',
        status: 'draft',
        createdHoursAgo: 180,
        updatedHoursAgo: 48,
        components: [
          {
            name: 'Exterior shell',
            description: 'Protective hard shell',
            quantity: 1,
            unit: 'unit',
            countryOfOrigin: 'Germany',
            materialKey: 'polycarbonate',
            supplierKey: 'lumen-components',
          },
          {
            name: 'Zipper assembly',
            description: 'Perimeter zipper and pulls',
            quantity: 1,
            unit: 'set',
            countryOfOrigin: 'Germany',
            supplierKey: 'lumen-components',
          },
          {
            name: 'Interior liner',
            description: 'Removable lining fabric',
            quantity: 1,
            unit: 'unit',
            countryOfOrigin: 'Spain',
            materialKey: 'recycled-textile',
            supplierKey: 'cork-naturals',
          },
        ],
        passports: [],
      },
      {
        key: 'terra-sconce',
        name: 'Terra Wall Sconce',
        sku: 'NL-LGT-003',
        description: 'Wall-mounted sconce with a cork composite backplate.',
        brand: 'Northline Studio',
        category: 'Lighting',
        imageUrl: 'https://images.example.com/productos/terra-sconce.jpg',
        countryOfManufacture: 'Spain',
        productionDate: '2025-06-14',
        status: 'archived',
        createdHoursAgo: 1440,
        updatedHoursAgo: 72,
        components: [
          {
            name: 'Wall backplate',
            description: 'Mounting plate',
            quantity: 1,
            unit: 'unit',
            countryOfOrigin: 'Portugal',
            materialKey: 'cork-composite',
            supplierKey: 'cork-naturals',
          },
          {
            name: 'Glass diffuser',
            description: 'Frosted diffuser panel',
            quantity: 1,
            unit: 'unit',
            countryOfOrigin: 'Spain',
            supplierKey: 'lumen-components',
          },
          {
            name: 'Lamp socket',
            description: 'Ceramic lamp holder',
            quantity: 1,
            unit: 'unit',
            countryOfOrigin: 'Germany',
            supplierKey: 'lumen-components',
          },
        ],
        passports: [],
      },
      {
        key: 'kite-lantern',
        name: 'Kite Portable Lantern',
        sku: 'NL-LGT-019',
        description: 'Rechargeable portable lantern for indoor and outdoor use.',
        brand: 'Northline Studio',
        category: 'Lighting',
        imageUrl: 'https://images.example.com/productos/kite-lantern.jpg',
        countryOfManufacture: 'Portugal',
        productionDate: '2026-12-05',
        status: 'draft',
        createdHoursAgo: 300,
        updatedHoursAgo: 120,
        components: [
          {
            name: 'Lantern body',
            description: 'Main polymer body',
            quantity: 1,
            unit: 'unit',
            countryOfOrigin: 'Germany',
            materialKey: 'polycarbonate',
            supplierKey: 'lumen-components',
          },
          {
            name: 'Carry handle',
            description: 'Braided carry strap',
            quantity: 1,
            unit: 'unit',
            countryOfOrigin: 'Spain',
            materialKey: 'recycled-textile',
            supplierKey: 'cork-naturals',
          },
          {
            name: 'Battery module',
            description: 'Replaceable battery pack',
            quantity: 1,
            unit: 'unit',
            countryOfOrigin: 'Germany',
            supplierKey: 'lumen-components',
          },
        ],
        passports: [],
      },
    ],
    events: [
      {
        eventType: 'product.updated',
        entityType: 'product',
        entityKey: 'aurora-lamp',
        description: 'Product details updated for Aurora Modular Lamp',
        occurredHoursAgo: 2,
        beforeState: { status: 'draft' },
        afterState: { status: 'active' },
      },
      {
        eventType: 'passport.published',
        entityType: 'product',
        entityKey: 'aurora-lamp',
        description: 'Published passport version 2 for Aurora Modular Lamp',
        occurredHoursAgo: 6,
        afterState: { version: 2 },
      },
      {
        eventType: 'component.added',
        entityType: 'component',
        entityKey: 'harbor-chair/Cushion',
        description: 'Added component Cushion to Harbor Task Chair',
        occurredHoursAgo: 8,
      },
      {
        eventType: 'product.created',
        entityType: 'product',
        entityKey: 'drift-case',
        description: 'Created product Drift Travel Case',
        occurredHoursAgo: 24,
      },
      {
        eventType: 'product.updated',
        entityType: 'product',
        entityKey: 'harbor-chair',
        description: 'Updated component structure for Harbor Task Chair',
        occurredHoursAgo: 26,
      },
      {
        eventType: 'product.archived',
        entityType: 'product',
        entityKey: 'terra-sconce',
        description: 'Archived product Terra Wall Sconce',
        occurredHoursAgo: 72,
      },
      {
        eventType: 'supplier.assigned',
        entityType: 'component',
        entityKey: 'aurora-lamp/LED module',
        description: 'Assigned supplier Lumen Components Ltd. to LED module',
        occurredHoursAgo: 96,
      },
    ],
  },
  {
    name: 'Atelier Verde',
    slug: 'atelier-verde',
    suppliers: [
      {
        key: 'ceramica-norte',
        name: 'Cerâmica Norte',
        country: 'Portugal',
        contactName: 'Rui Almeida',
        contactEmail: 'rui@ceramicanorte.example',
        contactPhone: '+351 220 555 011',
        status: 'active',
      },
      {
        key: 'linho-atlantico',
        name: 'Linho Atlântico',
        country: 'Portugal',
        contactName: 'Sofia Costa',
        contactEmail: 'sofia@linhoatlantico.example',
        contactPhone: '+351 230 555 012',
        status: 'active',
      },
      {
        key: 'oficina-carvalho',
        name: 'Oficina do Carvalho',
        country: 'Portugal',
        contactName: 'Tiago Pereira',
        contactEmail: 'tiago@oficinacarvalho.example',
        contactPhone: '+351 240 555 013',
        status: 'active',
      },
    ],
    materials: [
      {
        key: 'stoneware',
        name: 'Stoneware Clay',
        category: 'Mineral',
        description: 'Locally sourced stoneware clay for hand-thrown homeware.',
        countryOfOrigin: 'Portugal',
        composition: 'Natural stoneware clay body',
        recyclabilityInfo: 'Inert material; reusable as ceramic aggregate.',
      },
      {
        key: 'linen',
        name: 'European Linen',
        category: 'Textile',
        description: 'Undyed European linen fabric.',
        countryOfOrigin: 'Portugal',
        composition: '100% European flax linen',
        recyclabilityInfo: 'Biodegradable and accepted in textile take-back schemes.',
      },
      {
        key: 'oak',
        name: 'European Oak',
        category: 'Wood',
        description: 'FSC-certified European oak timber.',
        countryOfOrigin: 'Portugal',
        composition: 'Solid European oak',
        recyclabilityInfo: 'Reusable and biodegradable; offcuts used for biomass.',
      },
    ],
    products: [
      {
        key: 'atelier-vase',
        name: 'Atelier Ceramic Vase',
        sku: 'AV-CER-001',
        description: 'Hand-thrown stoneware vase with a satin mineral glaze.',
        brand: 'Atelier Verde',
        category: 'Homeware',
        imageUrl: 'https://images.example.com/productos/atelier-vase.jpg',
        countryOfManufacture: 'Portugal',
        productionDate: '2026-11-02',
        status: 'active',
        createdHoursAgo: 600,
        updatedHoursAgo: 5,
        components: [
          {
            name: 'Vase body',
            description: 'Hand-thrown stoneware vessel',
            quantity: 1,
            unit: 'unit',
            countryOfOrigin: 'Portugal',
            materialKey: 'stoneware',
            supplierKey: 'ceramica-norte',
          },
          {
            name: 'Glaze finish',
            description: 'Satin mineral glaze coating',
            quantity: 1,
            unit: 'unit',
            countryOfOrigin: 'Portugal',
            supplierKey: 'ceramica-norte',
          },
        ],
        passports: [{ version: 1, publishedHoursAgo: 72 }],
      },
      {
        key: 'linen-runner',
        name: 'Linen Table Runner',
        sku: 'AV-TEX-004',
        description: 'Woven linen table runner with a hand-finished hem.',
        brand: 'Atelier Verde',
        category: 'Textiles',
        imageUrl: 'https://images.example.com/productos/linen-runner.jpg',
        countryOfManufacture: 'Portugal',
        productionDate: '2026-11-20',
        status: 'active',
        createdHoursAgo: 400,
        updatedHoursAgo: 24,
        components: [
          {
            name: 'Linen panel',
            description: 'Main woven textile panel',
            quantity: 1,
            unit: 'unit',
            countryOfOrigin: 'Portugal',
            materialKey: 'linen',
            supplierKey: 'linho-atlantico',
          },
          {
            name: 'Stitched hem',
            description: 'Reinforced edge stitching',
            quantity: 1,
            unit: 'unit',
            countryOfOrigin: 'Portugal',
            materialKey: 'linen',
            supplierKey: 'linho-atlantico',
          },
        ],
        passports: [],
      },
      {
        key: 'oak-board',
        name: 'Oak Serving Board',
        sku: 'AV-WOD-002',
        description: 'Solid oak serving board finished with food-safe oil.',
        brand: 'Atelier Verde',
        category: 'Kitchenware',
        imageUrl: 'https://images.example.com/productos/oak-board.jpg',
        countryOfManufacture: 'Portugal',
        productionDate: '2026-12-08',
        status: 'draft',
        createdHoursAgo: 120,
        updatedHoursAgo: 60,
        components: [
          {
            name: 'Oak board',
            description: 'Milled solid oak board',
            quantity: 1,
            unit: 'unit',
            countryOfOrigin: 'Portugal',
            materialKey: 'oak',
            supplierKey: 'oficina-carvalho',
          },
          {
            name: 'Food-safe oil finish',
            description: 'Plant-based hardening oil',
            quantity: 1,
            unit: 'unit',
            countryOfOrigin: 'Portugal',
            supplierKey: 'oficina-carvalho',
          },
        ],
        passports: [],
      },
    ],
    events: [
      {
        eventType: 'product.updated',
        entityType: 'product',
        entityKey: 'atelier-vase',
        description: 'Updated product description for Atelier Ceramic Vase',
        occurredHoursAgo: 5,
      },
      {
        eventType: 'product.updated',
        entityType: 'product',
        entityKey: 'linen-runner',
        description: 'Updated component details for Linen Table Runner',
        occurredHoursAgo: 24,
      },
      {
        eventType: 'passport.published',
        entityType: 'product',
        entityKey: 'atelier-vase',
        description: 'Published passport version 1 for Atelier Ceramic Vase',
        occurredHoursAgo: 72,
        afterState: { version: 1 },
      },
    ],
  },
];
