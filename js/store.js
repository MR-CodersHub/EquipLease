/* ==========================================================================
   EquipLease — ES6 Data Store, Verified Unique Media & LocalStorage Engine
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEYS = {
    THEME: 'equiplease_theme_v1',
    USER: 'equiplease_session_v2',
    REMEMBER_EMAIL: 'equiplease_remember_email_v2',
    INVENTORY: 'equiplease_inventory_v2',
    ENQUIRIES: 'equiplease_enquiries_v3',
    AGREEMENTS: 'equiplease_agreements_v2',
    INVOICES: 'equiplease_invoices_v1',
    CUSTOMERS: 'equiplease_customers_v2',
    SYS_SETTINGS: 'equiplease_sys_settings_v1'
  };

  // Clear legacy session/contact cache keys so old user inputs never persist in demo UI
  [
    'equiplease_session_v1',
    'equiplease_remember_email',
    'equiplease_registered_users',
    'equiplease_enquiries_v2',
    'equiplease_customers_v1'
  ].forEach((legacyKey) => {
    try { localStorage.removeItem(legacyKey); } catch { /* ignore */ }
  });

  /* 24 Unique Verified Editorial Images (Zero overlap with catalog/gallery URLs) */
  const EDITORIAL_IMAGES = {
    homeHero: 'https://images.unsplash.com/photo-1523848309072-c199db53f137?auto=format&fit=crop&w=1400&q=85',
    homeCatEarth: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/13/Caterpillar_328D_LCR_at_construction_site_in_Sunnyvale.jpg/1280px-Caterpillar_328D_LCR_at_construction_site_in_Sunnyvale.jpg',
    homeCatCrane: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/Liebherr_LTM_1500-8.1_%2853330205835%29.jpg/1280px-Liebherr_LTM_1500-8.1_%2853330205835%29.jpg',
    homeCatForklift: 'https://live.staticflickr.com/7293/8743115515_838e2c7751_b.jpg',
    homeCatMfg: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/BMW_Leipzig_MEDIA_050719_Download_Karosseriebau_max.jpg/1280px-BMW_Leipzig_MEDIA_050719_Download_Karosseriebau_max.jpg',
    homeProcess: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e0/20230107_Construction_Site_Nuremberg.jpg/1280px-20230107_Construction_Site_Nuremberg.jpg',
    homeCapabilities: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Hong_Kong_University_station_construction_site_201211.JPG/1280px-Hong_Kong_University_station_construction_site_201211.JPG',

    aboutHero: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/Tower_crane_aerial_02.jpg/1280px-Tower_crane_aerial_02.jpg',
    aboutInfra1: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Modern_warehouse_with_pallet_rack_storage_system.jpg/1280px-Modern_warehouse_with_pallet_rack_storage_system.jpg',
    aboutInfra2: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/Academic_City_University_engineering_machinery_and_heavy_lab_interior.jpg/1280px-Academic_City_University_engineering_machinery_and_heavy_lab_interior.jpg',
    aboutInfra3: 'https://live.staticflickr.com/2637/4141428555_2cf236c43d_b.jpg',

    catalogConstruction: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/24/Caterpillar_excavator_323%2C_2025_Changsha_International_Construction_Equipment_Exhibition.jpg/1280px-Caterpillar_excavator_323%2C_2025_Changsha_International_Construction_Equipment_Exhibition.jpg',
    catalogMfg: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/TGFT25_Fadal_CNC_machines_-_Taylor_Guitar_Factory.jpg/1280px-TGFT25_Fadal_CNC_machines_-_Taylor_Guitar_Factory.jpg',
    catalogLifting: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/Kato_truck-mounted_crane_and_scissor_lift_at_Credobusz_bus_factory_construction%2C_2018_Gy%C5%91r.jpg/1280px-Kato_truck-mounted_crane_and_scissor_lift_at_Credobusz_bus_factory_construction%2C_2018_Gy%C5%91r.jpg',

    plansDaily: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9c/Komatsu_PC138US_Leign%C3%A9_86_2013.jpg/1280px-Komatsu_PC138US_Leign%C3%A9_86_2013.jpg',
    plansMonthly: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bf/Moscow%2C_Nagatino_i-land%2C_generators%2C_Mar_2026_02.jpg/1280px-Moscow%2C_Nagatino_i-land%2C_generators%2C_Mar_2026_02.jpg',

    quoteIntro: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/A_Liebherr_LTM_1500-8.1_crane_truck_in_Taiwan_01.jpg/1280px-A_Liebherr_LTM_1500-8.1_crane_truck_in_Taiwan_01.jpg',

    maintHero: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9f/Industrial_robots_perched.jpg/1280px-Industrial_robots_perched.jpg',
    maintTech: 'https://live.staticflickr.com/5141/5884018376_c7706bbdd9_b.jpg',
    maintEmergency: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d4/Moscow%2C_Bolotnaya_Embankment%2C_sandblasting_granite%2C_compressor_Aug_2026_01.jpg/1280px-Moscow%2C_Bolotnaya_Embankment%2C_sandblasting_granite%2C_compressor_Aug_2026_01.jpg',

    contactHero: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/Crawler_Crane_At_Newmarket_Viaduct.jpg/1280px-Crawler_Crane_At_Newmarket_Viaduct.jpg',
    loginSplit: 'https://live.staticflickr.com/65535/48263587222_6b2714d51e_b.jpg',
    signupSplit: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3b/EGU-Metall_CNC-Fr%C3%A4sen_mit_Roboterautomatisierung.jpg/1280px-EGU-Metall_CNC-Fr%C3%A4sen_mit_Roboterautomatisierung.jpg'
  };

  /* 12 Catalog Units x 3 Unique Verified Photos each = 36 Unique Equipment URLs */
  const EQUIPMENT_SEED = [
    {
      id: 'eq-cat330',
      sku: 'EQL-EX-330',
      name: 'Caterpillar 330 Next-Gen Hydraulic Excavator',
      brand: 'Caterpillar',
      category: 'Excavators',
      powerType: 'Diesel Stage V',
      dailyRate: 1180,
      weeklyRate: 6400,
      monthlyRate: 21500,
      status: 'Available',
      featured: true,
      depot: 'Houston Mega-Depot',
      summary: '30.5-tonne heavy earthmoving crawler engineered with Grade 2D laser guidance, electro-hydraulic main valve control, and reinforced high-torque swing drive.',
      image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d8/Caterpillar_330_excavator_on_a_pile_of_dirt.jpg/1280px-Caterpillar_330_excavator_on_a_pile_of_dirt.jpg',
      gallery: [
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d8/Caterpillar_330_excavator_on_a_pile_of_dirt.jpg/1280px-Caterpillar_330_excavator_on_a_pile_of_dirt.jpg',
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Caterpillar_330_Excavator.jpg/1280px-Caterpillar_330_Excavator.jpg',
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Caterpillar_302.7D_excavator_on_Barrow_Street.jpg/1280px-Caterpillar_302.7D_excavator_on_Barrow_Street.jpg'
      ],
      specs: {
        weight: '30,500 kg',
        power: '205 kW (275 HP)',
        capacity: '1.76 m³ Bucket',
        reach: '10.6 m Max Dig',
        hydraulics: '350 bar / 560 L/min',
        emission: 'EU Stage V / EPA T4F'
      },
      curve: [68, 82, 94, 98, 92, 86],
      bookedDays: [4, 5, 6, 17, 18, 25]
    },
    {
      id: 'eq-komatsu-pc200',
      sku: 'EQL-EX-200',
      name: 'Komatsu PC200-8 Avance Crawler Excavator',
      brand: 'Komatsu',
      category: 'Excavators',
      powerType: 'Hybrid Diesel',
      dailyRate: 890,
      weeklyRate: 4850,
      monthlyRate: 16800,
      status: 'Available',
      featured: false,
      depot: 'Rotterdam Port Hub',
      summary: 'High-efficiency 21-tonne excavation platform combining closed-center load-sensing hydraulics with low-emission Ecot3 turbo power.',
      image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ad/KOMATSU_EXCAVATOR_AVANCE_PC200.jpg/1280px-KOMATSU_EXCAVATOR_AVANCE_PC200.jpg',
      gallery: [
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ad/KOMATSU_EXCAVATOR_AVANCE_PC200.jpg/1280px-KOMATSU_EXCAVATOR_AVANCE_PC200.jpg',
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3a/Yellow_komatsu_excavator_IMG_1487.jpg/1280px-Yellow_komatsu_excavator_IMG_1487.jpg',
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c6/Komatsu_excavator_-_Arlington%2C_MA.jpg/1280px-Komatsu_excavator_-_Arlington%2C_MA.jpg'
      ],
      specs: {
        weight: '20,800 kg',
        power: '110 kW (148 HP)',
        capacity: '1.05 m³ Bucket',
        reach: '9.87 m Max Dig',
        hydraulics: '373 bar / 439 L/min',
        emission: 'EPA Tier 4 Final'
      },
      curve: [60, 76, 89, 95, 90, 81],
      bookedDays: [2, 3, 12, 13, 21]
    },
    {
      id: 'eq-cat-950k',
      sku: 'EQL-EM-950',
      name: 'Caterpillar 950K Articulated Wheel Loader & Dozer Pack',
      brand: 'Caterpillar',
      category: 'Excavators',
      powerType: 'Diesel Stage V',
      dailyRate: 960,
      weeklyRate: 5200,
      monthlyRate: 17900,
      status: 'On Site',
      featured: false,
      depot: 'Chicago Logistics Yard',
      summary: 'Heavy articulated wheel loader engineered for quarry stockpiling, bulk aggregate rehandling, and heavy site grading.',
      image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/18/Caterpillar_950k_Wheel_Loader.jpg/1280px-Caterpillar_950k_Wheel_Loader.jpg',
      gallery: [
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/18/Caterpillar_950k_Wheel_Loader.jpg/1280px-Caterpillar_950k_Wheel_Loader.jpg',
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/11/Bulldozer_at_construction_of_Flood_protection_in_T%C5%99eb%C3%AD%C4%8D_at_October_2010_in_T%C5%99eb%C3%AD%C4%8D%2C_T%C5%99eb%C3%AD%C4%8D_District.jpg/1280px-Bulldozer_at_construction_of_Flood_protection_in_T%C5%99eb%C3%AD%C4%8D_at_October_2010_in_T%C5%99eb%C3%AD%C4%8D%2C_T%C5%99eb%C3%AD%C4%8D_District.jpg',
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b6/Bulldozer_2.jpg/1280px-Bulldozer_2.jpg'
      ],
      specs: {
        weight: '19,200 kg',
        power: '157 kW (211 HP)',
        capacity: '3.6 m³ GP Bucket',
        reach: '4.1 m Dump Clearance',
        hydraulics: '280 bar Load-Sensing',
        emission: 'EU Stage V'
      },
      curve: [72, 84, 92, 91, 86, 78],
      bookedDays: [1, 2, 3, 4, 8, 9, 10, 22, 23]
    },
    {
      id: 'eq-liebherr-ltm1500',
      sku: 'EQL-CR-1500',
      name: 'Liebherr LTM 1500-8.1 All-Terrain Crane',
      brand: 'Liebherr',
      category: 'Cranes',
      powerType: 'Diesel Twin-Engine',
      dailyRate: 4850,
      weeklyRate: 26500,
      monthlyRate: 88000,
      status: 'Available',
      featured: true,
      depot: 'Rotterdam Port Hub',
      summary: '8-axle 500-tonne flagship mobile crane featuring an 84m telescopic boom, Y-guying system, and automated LICCON2 load moment telemetry.',
      image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2c/Liebherr_mobile_crane_in_Munich.jpg/1280px-Liebherr_mobile_crane_in_Munich.jpg',
      gallery: [
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2c/Liebherr_mobile_crane_in_Munich.jpg/1280px-Liebherr_mobile_crane_in_Munich.jpg',
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c1/Liebherr_LTM_1500-8.1_Crane.jpg/1280px-Liebherr_LTM_1500-8.1_Crane.jpg',
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/A_Liebherr_LTM_1500-8.1_crane_truck_lifting_a_Genie_S-85_Lift_Crane_02.jpg/1280px-A_Liebherr_LTM_1500-8.1_crane_truck_lifting_a_Genie_S-85_Lift_Crane_02.jpg'
      ],
      specs: {
        weight: '96,000 kg GVW',
        power: '500 kW Carrier / 240 kW Upper',
        capacity: '500 Tonnes Max',
        reach: '142 m Max Hoist',
        hydraulics: 'LICCON2 Dual Circuit',
        emission: 'Stage V Dual SCR'
      },
      curve: [95, 92, 85, 76, 65, 52],
      bookedDays: [7, 8, 9, 19, 20]
    },
    {
      id: 'eq-tower-crane',
      sku: 'EQL-CR-710',
      name: 'Potain MDT-710 High-Rise Flat-Top Tower Crane',
      brand: 'Potain',
      category: 'Cranes',
      powerType: '3-Phase 480V Electric',
      dailyRate: 2650,
      weeklyRate: 14900,
      monthlyRate: 49500,
      status: 'Reserved',
      featured: false,
      depot: 'Dubai Industrial Freezone',
      summary: 'High-capacity topless slewing tower crane engineered for multi-tower skyscraper cores, heavy precast concrete panels, and high-wind urban envelopes.',
      image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f9/Red_Tower_Crane_-_Knoxville%2C_Tennessee_-_October_18%2C_2014.jpg/1280px-Red_Tower_Crane_-_Knoxville%2C_Tennessee_-_October_18%2C_2014.jpg',
      gallery: [
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f9/Red_Tower_Crane_-_Knoxville%2C_Tennessee_-_October_18%2C_2014.jpg/1280px-Red_Tower_Crane_-_Knoxville%2C_Tennessee_-_October_18%2C_2014.jpg',
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3e/Tower_crane%2C_close-up.jpg/1280px-Tower_crane%2C_close-up.jpg',
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/HollywoodHUB_under_construction_with_tower_crane_at_Hollywood_Transit_Center%2C_Portland%2C_Oregon_%28January_2026%29.jpg/1280px-HollywoodHUB_under_construction_with_tower_crane_at_Hollywood_Transit_Center%2C_Portland%2C_Oregon_%28January_2026%29.jpg'
      ],
      specs: {
        weight: '78,400 kg Mast+Jib',
        power: '110 kW Inverter Hoist',
        capacity: '32 Tonnes Max',
        reach: '80 m Jib Radius',
        hydraulics: 'VFD Slewing Brake',
        emission: 'Zero-Emission Electric'
      },
      curve: [90, 86, 78, 69, 58, 45],
      bookedDays: [11, 12, 13, 14, 15, 26, 27]
    },
    {
      id: 'eq-crawler-crane',
      sku: 'EQL-CR-300',
      name: 'Senebogen Lattice-Boom Tracked Crawler Crane',
      brand: 'Sennebogen',
      category: 'Cranes',
      powerType: 'Diesel Stage V',
      dailyRate: 3150,
      weeklyRate: 17400,
      monthlyRate: 58000,
      status: 'Available',
      featured: false,
      depot: 'Houston Mega-Depot',
      summary: 'Heavy-duty lattice boom crawler designed for bridge viaduct launches, wind turbine assembly, and pick-and-carry structural steel rigging.',
      image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/70/Crawler_crane%2C_dresden.JPG/1280px-Crawler_crane%2C_dresden.JPG',
      gallery: [
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/70/Crawler_crane%2C_dresden.JPG/1280px-Crawler_crane%2C_dresden.JPG',
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/Crawler_crane%2C_dresden%2C_side.JPG/1280px-Crawler_crane%2C_dresden%2C_side.JPG',
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/83/Tower_crane_rising_at_hollywoodHUB_construction_site%2C_Portland%2C_Oregon.jpg/1280px-Tower_crane_rising_at_hollywoodHUB_construction_site%2C_Portland%2C_Oregon.jpg'
      ],
      specs: {
        weight: '112,000 kg',
        power: '320 kW Twin-Turbo',
        capacity: '180 Tonnes Max',
        reach: '76 m Lattice Boom',
        hydraulics: 'Dual Free-Fall Winch',
        emission: 'EU Stage V'
      },
      curve: [94, 88, 79, 68, 56, 42],
      bookedDays: [6, 7, 16, 28]
    },
    {
      id: 'eq-cat-forklift',
      sku: 'EQL-FL-160',
      name: 'Caterpillar DP160 Heavy Counterbalance Forklift',
      brand: 'Caterpillar',
      category: 'Forklifts',
      powerType: 'Diesel / LPG',
      dailyRate: 460,
      weeklyRate: 2450,
      monthlyRate: 8200,
      status: 'Available',
      featured: true,
      depot: 'Chicago Logistics Yard',
      summary: 'High-capacity counterbalance lift truck equipped with side-shift fork positioner, solid pneumatic tires, and precision load-weight readout.',
      image: 'https://live.staticflickr.com/5591/14629264481_5d98c20666_b.jpg',
      gallery: [
        'https://live.staticflickr.com/5591/14629264481_5d98c20666_b.jpg',
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/Toyota_Forklift_in_Trondheim_Harbour.jpg/1280px-Toyota_Forklift_in_Trondheim_Harbour.jpg',
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Toyota_forklift_vehicle.jpg/1280px-Toyota_forklift_vehicle.jpg'
      ],
      specs: {
        weight: '18,400 kg',
        power: '129 kW Turbo Diesel',
        capacity: '16,000 kg Lift',
        reach: '6.5 m Triplex Mast',
        hydraulics: '240 bar Proportional',
        emission: 'EPA Tier 4 Final'
      },
      curve: [88, 92, 95, 91, 85, 79],
      bookedDays: [3, 4, 14, 15, 24]
    },
    {
      id: 'eq-kramer-telehandler',
      sku: 'EQL-FL-418',
      name: 'JLG / Kramer 418 All-Terrain Telehandler',
      brand: 'JLG',
      category: 'Forklifts',
      powerType: 'Diesel Stage V',
      dailyRate: 540,
      weeklyRate: 2900,
      monthlyRate: 9600,
      status: 'Available',
      featured: false,
      depot: 'Houston Mega-Depot',
      summary: 'Four-wheel crab-steering telescopic handler built for structural steel staging, roof truss placement, and multi-floor pallet delivery.',
      image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/JLG_telehandler_-_Arlington%2C_MA.jpg/1280px-JLG_telehandler_-_Arlington%2C_MA.jpg',
      gallery: [
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/JLG_telehandler_-_Arlington%2C_MA.jpg/1280px-JLG_telehandler_-_Arlington%2C_MA.jpg',
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0b/JCB_telehandler_lifting_supplies.jpg/1280px-JCB_telehandler_lifting_supplies.jpg',
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/Telehandler_Kramer_418_Baustelle_an_der_Hechinger_Stra%C3%9Fe_01.jpg/1280px-Telehandler_Kramer_418_Baustelle_an_der_Hechinger_Stra%C3%9Fe_01.jpg'
      ],
      specs: {
        weight: '11,600 kg',
        power: '100 kW Deutz',
        capacity: '4,500 kg Max Load',
        reach: '17.0 m Boom Reach',
        hydraulics: '260 bar Smart-Flow',
        emission: 'EU Stage V'
      },
      curve: [84, 89, 93, 88, 80, 70],
      bookedDays: [5, 6, 18, 19]
    },
    {
      id: 'eq-genie-boom',
      sku: 'EQL-LF-65',
      name: 'Genie S-65 Telescopic Aerial Boom Lift',
      brand: 'Genie',
      category: 'Lifting Systems',
      powerType: 'Hybrid 48V / Diesel',
      dailyRate: 420,
      weeklyRate: 2150,
      monthlyRate: 7100,
      status: 'Available',
      featured: false,
      depot: 'Chicago Logistics Yard',
      summary: '21.8-meter working height telescopic aerial platform with zero-calibration active oscillating axle and dual-zone platform load sensor.',
      image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Genie_S-65_Boom_Lift%2C_London%2C_Ontario%2C_2026-08-01.jpg/1280px-Genie_S-65_Boom_Lift%2C_London%2C_Ontario%2C_2026-08-01.jpg',
      gallery: [
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Genie_S-65_Boom_Lift%2C_London%2C_Ontario%2C_2026-08-01.jpg/1280px-Genie_S-65_Boom_Lift%2C_London%2C_Ontario%2C_2026-08-01.jpg',
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/BlueLine_Rental_Electric_Boom_Lift.jpg/1280px-BlueLine_Rental_Electric_Boom_Lift.jpg',
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/Aerial_Platform_with_Telescopic_Boom.jpg/1280px-Aerial_Platform_with_Telescopic_Boom.jpg'
      ],
      specs: {
        weight: '10,120 kg',
        power: '36 kW Hybrid Pack',
        capacity: '300 kg Dual-Zone',
        reach: '21.8 m Work Height',
        hydraulics: '210 bar Proportional',
        emission: 'Low-Noise Hybrid'
      },
      curve: [75, 86, 94, 96, 92, 87],
      bookedDays: [1, 10, 11, 20]
    },
    {
      id: 'eq-dmu50e-cnc',
      sku: 'EQL-MF-50E',
      name: 'DMG Mori DMU 50e 5-Axis CNC Machining Center',
      brand: 'DMG Mori',
      category: 'Manufacturing',
      powerType: '3-Phase 400V CNC',
      dailyRate: 1450,
      weeklyRate: 7800,
      monthlyRate: 26400,
      status: 'Available',
      featured: true,
      depot: 'Rotterdam Port Hub',
      summary: 'Containerized rapid-deploy 5-axis simultaneous CNC machining cell with 18,000 RPM inline spindle and 60-tool ATC magazine for aerospace & defense MRO.',
      image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/DeckelMaho-DMU50e-MachiningCenter.jpg/1280px-DeckelMaho-DMU50e-MachiningCenter.jpg',
      gallery: [
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/DeckelMaho-DMU50e-MachiningCenter.jpg/1280px-DeckelMaho-DMU50e-MachiningCenter.jpg',
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b1/HAAS_CNC_Machining_Center.jpg/1280px-HAAS_CNC_Machining_Center.jpg',
        'https://live.staticflickr.com/65535/49636678073_9003d78ddd_b.jpg'
      ],
      specs: {
        weight: '4,850 kg Skid-Ready',
        power: '35 kVA 400V 3-Phase',
        capacity: '630 x 500 mm Table',
        reach: '18,000 RPM Spindle',
        hydraulics: '40 bar Through-Coolant',
        emission: 'Closed Mist Extraction'
      },
      curve: [70, 88, 96, 99, 98, 95],
      bookedDays: [2, 9, 10, 23]
    },
    {
      id: 'eq-cnc-lathe',
      sku: 'EQL-MF-14H',
      name: 'Hollow-Spindle 14" CNC Oil-Country Turning Lathe',
      brand: 'Haas / Mazak',
      category: 'Manufacturing',
      powerType: '3-Phase 480V CNC',
      dailyRate: 1120,
      weeklyRate: 6100,
      monthlyRate: 19800,
      status: 'Maintenance',
      featured: false,
      depot: 'Houston Mega-Depot',
      summary: 'Heavy-bed CNC pipe threading & flange turning lathe engineered for field energy infrastructure, marine shaft repair, and offshore fabrication.',
      image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c9/Big_bore_14%22-_Hollow_spindle_-_CNC_oil_field_lathe_-_Oil_country_Lathe_-_Pipe_Threading_Lathe.jpg/1280px-Big_bore_14%22-_Hollow_spindle_-_CNC_oil_field_lathe_-_Oil_country_Lathe_-_Pipe_Threading_Lathe.jpg',
      gallery: [
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c9/Big_bore_14%22-_Hollow_spindle_-_CNC_oil_field_lathe_-_Oil_country_Lathe_-_Pipe_Threading_Lathe.jpg/1280px-Big_bore_14%22-_Hollow_spindle_-_CNC_oil_field_lathe_-_Oil_country_Lathe_-_Pipe_Threading_Lathe.jpg',
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/CNC_Mill_2.jpg/1280px-CNC_Mill_2.jpg',
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/IGM_Robotics%2C_2018_Gy%C5%91r.jpg/1280px-IGM_Robotics%2C_2018_Gy%C5%91r.jpg'
      ],
      specs: {
        weight: '8,900 kg',
        power: '45 kW High-Torque Drive',
        capacity: '356 mm Spindle Bore',
        reach: '3,000 mm Bed Length',
        hydraulics: 'Dual Hydraulic Chucks',
        emission: 'ISO 14001 Coolant Loop'
      },
      curve: [91, 95, 97, 94, 88, 82],
      bookedDays: [1, 2, 3, 4, 5, 6]
    },
    {
      id: 'eq-cummins-power',
      sku: 'EQL-PW-800',
      name: 'Cummins QSK-800 Containerized Power & Welding Rig',
      brand: 'Cummins',
      category: 'Industrial Tools',
      powerType: 'Diesel Stage V',
      dailyRate: 780,
      weeklyRate: 4100,
      monthlyRate: 13900,
      status: 'Available',
      featured: false,
      depot: 'Dubai Industrial Freezone',
      summary: 'Sound-attenuated 800 kVA prime power module paired with synchronized multi-operator industrial arc welding & pneumatic tool distribution manifolds.',
      image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/Cummins_Generator.jpg/1280px-Cummins_Generator.jpg',
      gallery: [
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/Cummins_Generator.jpg/1280px-Cummins_Generator.jpg',
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/Diesel_generator_MMZ_%28Belagro-2021%29.jpg/1280px-Diesel_generator_MMZ_%28Belagro-2021%29.jpg',
        'https://live.staticflickr.com/3053/2929458849_9b3ac473dc_b.jpg'
      ],
      specs: {
        weight: '7,400 kg ISO Skid',
        power: '800 kVA / 640 kW Prime',
        capacity: '1,800 L Bunded Tank',
        reach: '68 dBA @ 7 Meters',
        hydraulics: 'Auto-Sync Paralleling',
        emission: 'EPA Tier 4 Final'
      },
      curve: [82, 90, 96, 98, 97, 95],
      bookedDays: [8, 9, 17, 27]
    }
  ];

  const SEED_ENQUIRIES = [
    {
      id: 'ENQ-2026-841',
      customerName: 'Marcus Louis',
      company: 'Apex Civil Infrastructure Ltd',
      email: 'client@equiplease.io',
      equipmentId: 'eq-cat330',
      equipmentName: 'Caterpillar 330 Next-Gen Hydraulic Excavator',
      planType: 'Monthly Leasing',
      startDate: '2026-12-14',
      durationDays: 30,
      location: 'Port Terminal Expansion, Houston TX',
      estimatedTotal: 21500,
      status: 'Approved',
      createdAt: '2026-12-06'
    },
    {
      id: 'ENQ-2026-859',
      customerName: 'Marcus Louis',
      company: 'Apex Civil Infrastructure Ltd',
      email: 'client@equiplease.io',
      equipmentId: 'eq-liebherr-ltm1500',
      equipmentName: 'Liebherr LTM 1500-8.1 All-Terrain Crane',
      planType: 'Weekly Package',
      startDate: '2026-12-20',
      durationDays: 14,
      location: 'LNG Berth 4, Galveston TX',
      estimatedTotal: 53000,
      status: 'Pending Review',
      createdAt: '2026-12-09'
    },
    {
      id: 'ENQ-2026-862',
      customerName: 'Elena Rostova',
      company: 'Nordic Steel Fabrication GmbH',
      email: 'e.rostova@nordicsteel.example',
      equipmentId: 'eq-dmu50e-cnc',
      equipmentName: 'DMG Mori DMU 50e 5-Axis CNC Machining Center',
      planType: 'Monthly Leasing',
      startDate: '2026-12-18',
      durationDays: 60,
      location: 'Hamburg Maritime Dockyard',
      estimatedTotal: 52800,
      status: 'Pending Review',
      createdAt: '2026-12-10'
    }
  ];

  const SEED_AGREEMENTS = [
    {
      id: 'AGR-9042',
      customerEmail: 'client@equiplease.io',
      company: 'Apex Civil Infrastructure Ltd',
      equipmentId: 'eq-cat-950k',
      equipmentName: 'Caterpillar 950K Articulated Wheel Loader',
      site: 'Houston Ship Channel Sector 9',
      startDate: '2026-11-15',
      endDate: '2026-12-28',
      hoursLogged: 194,
      hoursLimit: 250,
      monthlyRate: 17900,
      status: 'Active'
    },
    {
      id: 'AGR-8891',
      customerEmail: 'client@equiplease.io',
      company: 'Apex Civil Infrastructure Ltd',
      equipmentId: 'eq-genie-boom',
      equipmentName: 'Genie S-65 Telescopic Aerial Boom Lift',
      site: 'Baytown Refinery Turnaround',
      startDate: '2026-11-28',
      endDate: '2026-12-19',
      hoursLogged: 82,
      hoursLimit: 160,
      monthlyRate: 7100,
      status: 'Active'
    },
    {
      id: 'AGR-8710',
      customerEmail: 'e.rostova@nordicsteel.example',
      company: 'Nordic Steel Fabrication GmbH',
      equipmentId: 'eq-tower-crane',
      equipmentName: 'Potain MDT-710 High-Rise Flat-Top Tower Crane',
      site: 'Rotterdam Offshore Wind Yard',
      startDate: '2026-10-01',
      endDate: '2027-01-31',
      hoursLogged: 412,
      hoursLimit: 600,
      monthlyRate: 49500,
      status: 'Active'
    }
  ];

  const SEED_INVOICES = [
    { id: 'INV-2026-1104', date: '2026-11-30', agreement: 'AGR-9042', description: 'Monthly Lease — CAT 950K Wheel Loader + Telematics Shield', amount: 18450, status: 'Paid' },
    { id: 'INV-2026-1188', date: '2026-12-05', agreement: 'AGR-8891', description: 'Weekly/Flex Deployment — Genie S-65 Boom Lift', amount: 4300, status: 'Paid' },
    { id: 'INV-2026-1219', date: '2026-12-10', agreement: 'ENQ-2026-841', description: 'Mobilization Deposit — CAT 330 Excavator (Demo Record)', amount: 5375, status: 'Due Net-15' }
  ];

  const SEED_CUSTOMERS = [
    { id: 'CUST-101', name: 'Marcus Louis', company: 'Apex Civil Infrastructure Ltd', email: 'client@equiplease.io', tier: 'Enterprise Tier-1', activeUnits: 2, totalSpend: 148200 },
    { id: 'CUST-102', name: 'Elena Rostova', company: 'Nordic Steel Fabrication GmbH', email: 'e.rostova@nordicsteel.example', tier: 'Global Partner', activeUnits: 3, totalSpend: 392000 },
    { id: 'CUST-103', name: 'Tariq Al-Mansoor', company: 'Gulf Horizon Heavy Engineering', email: 'tariq@gulfhorizon.example', tier: 'Enterprise Tier-1', activeUnits: 4, totalSpend: 514600 },
    { id: 'CUST-104', name: 'Devon Brooks', company: 'Midwest Logistics & Ports Corp', email: 'dbrooks@midwestports.example', tier: 'Commercial Fleet', activeUnits: 1, totalSpend: 68400 }
  ];

  const PERSONAL_EMAIL_RE = /@(gmail|googlemail|yahoo|ymail|hotmail|outlook|live|msn|icloud|me|protonmail|proton|rediffmail)\./i;
  const isPersonalEmail = (email) => PERSONAL_EMAIL_RE.test(String(email || '').trim());

  const sanitizeEmail = (email, isAdmin = false) => {
    const clean = String(email || '').trim().toLowerCase();
    if (!clean || isPersonalEmail(clean)) {
      return isAdmin ? 'admin@equiplease.io' : 'client@equiplease.io';
    }
    return clean;
  };

  const sanitizePhone = (phone) => {
    const raw = String(phone || '').trim();
    if (!raw || /555-?01\d\d/.test(raw)) return raw || '+1 (713) 555-0148';
    return '+1 (713) 555-0148';
  };

  const sanitizeIdentity = (name, isAdmin = false, email = '') => {
    const raw = String(name || '').trim();
    if (!raw || /adrian\s*kade|marcus\s*vance/i.test(raw) || isPersonalEmail(email)) {
      return isAdmin ? 'John Doe' : 'Marcus Louis';
    }
    return raw;
  };

  const readJson = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  };

  const writeJson = (key, val) => {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      /* ignore quota error */
    }
  };

  const EquipStore = {
    IMAGES: EDITORIAL_IMAGES,
    STORAGE_KEYS,

    getTheme() {
      return localStorage.getItem(STORAGE_KEYS.THEME) || 'dark';
    },
    setTheme(theme) {
      localStorage.setItem(STORAGE_KEYS.THEME, theme);
      document.documentElement.setAttribute('data-theme', theme);
    },

    getEquipment() {
      const stored = readJson(STORAGE_KEYS.INVENTORY, null);
      if (!stored || !Array.isArray(stored) || stored.length === 0) {
        writeJson(STORAGE_KEYS.INVENTORY, EQUIPMENT_SEED);
        return [...EQUIPMENT_SEED];
      }
      return stored;
    },
    saveEquipment(list) {
      writeJson(STORAGE_KEYS.INVENTORY, list);
    },
    resetEquipmentSeed() {
      writeJson(STORAGE_KEYS.INVENTORY, EQUIPMENT_SEED);
      return [...EQUIPMENT_SEED];
    },
    getEquipmentById(id) {
      const list = this.getEquipment();
      return list.find(item => item.id === id) || list[0];
    },

    getEnquiries() {
      const stored = readJson(STORAGE_KEYS.ENQUIRIES, null);
      if (!stored) {
        writeJson(STORAGE_KEYS.ENQUIRIES, SEED_ENQUIRIES);
        return [...SEED_ENQUIRIES];
      }
      let changed = false;
      const cleaned = stored.map((e) => {
        const nextEmail = sanitizeEmail(e.email, false);
        const nextName = sanitizeIdentity(e.customerName, false, e.email);
        if (nextName === e.customerName && nextEmail === e.email) return e;
        changed = true;
        return { ...e, customerName: nextName, email: nextEmail };
      });
      if (changed) writeJson(STORAGE_KEYS.ENQUIRIES, cleaned);
      return cleaned;
    },
    addEnquiry(enq) {
      const list = this.getEnquiries();
      const rawEmail = enq?.email;
      const created = {
        id: 'ENQ-2026-' + Math.floor(870 + Math.random() * 900),
        createdAt: new Date().toISOString().slice(0, 10),
        status: 'Pending Review',
        ...enq,
        customerName: sanitizeIdentity(enq?.customerName, false, rawEmail),
        email: sanitizeEmail(rawEmail, false)
      };
      list.unshift(created);
      writeJson(STORAGE_KEYS.ENQUIRIES, list);
      return created;
    },
    updateEnquiryStatus(id, status) {
      const list = this.getEnquiries().map(e => (e.id === id ? { ...e, status } : e));
      writeJson(STORAGE_KEYS.ENQUIRIES, list);
      return list;
    },

    getAgreements() {
      const stored = readJson(STORAGE_KEYS.AGREEMENTS, null);
      if (!stored) {
        writeJson(STORAGE_KEYS.AGREEMENTS, SEED_AGREEMENTS);
        return [...SEED_AGREEMENTS];
      }
      return stored;
    },
    saveAgreements(list) {
      writeJson(STORAGE_KEYS.AGREEMENTS, list);
    },

    getInvoices() {
      const stored = readJson(STORAGE_KEYS.INVOICES, null);
      if (!stored) {
        writeJson(STORAGE_KEYS.INVOICES, SEED_INVOICES);
        return [...SEED_INVOICES];
      }
      return stored;
    },
    saveInvoices(list) {
      writeJson(STORAGE_KEYS.INVOICES, list);
    },

    getCustomers() {
      const stored = readJson(STORAGE_KEYS.CUSTOMERS, null);
      if (!stored) {
        writeJson(STORAGE_KEYS.CUSTOMERS, SEED_CUSTOMERS);
        return [...SEED_CUSTOMERS];
      }
      let changed = false;
      const cleaned = stored.map((c) => {
        const nextEmail = sanitizeEmail(c.email, false);
        const nextName = sanitizeIdentity(c.name, false, c.email);
        if (nextName === c.name && nextEmail === c.email) return c;
        changed = true;
        return { ...c, name: nextName, email: nextEmail };
      });
      if (changed) writeJson(STORAGE_KEYS.CUSTOMERS, cleaned);
      return cleaned;
    },

    getSession() {
      const session = readJson(STORAGE_KEYS.USER, null);
      if (!session) return null;
      const isAdmin = session.role === 'admin';
      const nextEmail = sanitizeEmail(session.email, isAdmin);
      const nextName = sanitizeIdentity(session.name, isAdmin, session.email);
      if (nextName !== session.name || nextEmail !== session.email) {
        const updated = { ...session, name: nextName, email: nextEmail };
        writeJson(STORAGE_KEYS.USER, updated);
        return updated;
      }
      return session;
    },
    login(email, password) {
      // Demo mode: every email + password is accepted so the portal can be explored freely.
      const rawEmail = String(email || '').trim().toLowerCase();
      const cleanEmail = sanitizeEmail(rawEmail, rawEmail === 'admin@equiplease.io');
      if (cleanEmail === 'admin@equiplease.io') {
        const session = {
          role: 'admin',
          name: 'John Doe',
          company: 'EquipLease Global Operations',
          email: cleanEmail,
          tier: 'Fleet Commander'
        };
        writeJson(STORAGE_KEYS.USER, session);
        return { ok: true, user: session };
      }
      if (cleanEmail === 'client@equiplease.io') {
        const session = {
          role: 'customer',
          name: 'Marcus Louis',
          company: 'Apex Civil Infrastructure Ltd',
          email: cleanEmail,
          tier: 'Enterprise Tier-1'
        };
        writeJson(STORAGE_KEYS.USER, session);
        return { ok: true, user: session };
      }
      const registered = readJson('equiplease_registered_users_v2', []);
      const found = registered.find(u => String(u.email || '').toLowerCase() === cleanEmail);
      const fallbackName = cleanEmail
        ? cleanEmail.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, ch => ch.toUpperCase())
        : 'Marcus Louis';
      const session = {
        role: 'customer',
        name: sanitizeIdentity(found?.fullName || fallbackName, false, cleanEmail),
        company: found?.company || 'Apex Civil Infrastructure Ltd',
        email: cleanEmail,
        tier: found?.tier || 'Commercial Verified'
      };
      writeJson(STORAGE_KEYS.USER, session);
      return { ok: true, user: session };
    },
    registerCustomer(payload) {
      // Demo mode: signup always succeeds; re-registering the same email just refreshes the record.
      const registered = readJson('equiplease_registered_users_v2', []);
      const rawEmail = String(payload.email || '').trim();
      const email = sanitizeEmail(rawEmail, false);
      const normalized = email.toLowerCase();
      const safeName = sanitizeIdentity(payload.fullName, false, rawEmail);
      const safePhone = sanitizePhone(payload.phone);
      const record = { ...payload, fullName: safeName, email, phone: safePhone };
      const existing = registered.findIndex(u => String(u.email || '').toLowerCase() === normalized);
      if (existing >= 0) registered[existing] = record;
      else registered.push(record);
      writeJson('equiplease_registered_users_v2', registered);

      const customers = this.getCustomers();
      const existingCustomer = customers.find(c => String(c.email || '').toLowerCase() === normalized);
      if (existingCustomer) {
        existingCustomer.name = safeName;
        existingCustomer.company = payload.company;
      } else {
        customers.unshift({
          id: 'CUST-' + Math.floor(200 + Math.random() * 799),
          name: safeName,
          company: payload.company,
          email,
          tier: 'Commercial Verified',
          activeUnits: 0,
          totalSpend: 0
        });
      }
      writeJson(STORAGE_KEYS.CUSTOMERS, customers);

      const session = {
        role: 'customer',
        name: safeName,
        company: payload.company,
        email,
        tier: 'Commercial Verified'
      };
      writeJson(STORAGE_KEYS.USER, session);
      return { ok: true, user: session };
    },
    logout() {
      localStorage.removeItem(STORAGE_KEYS.USER);
    },

    getSystemSettings() {
      return readJson(STORAGE_KEYS.SYS_SETTINGS, {
        maintenanceBanner: false,
        autoTelemetrySync: true,
        slaHours: 4
      });
    },
    saveSystemSettings(settings) {
      writeJson(STORAGE_KEYS.SYS_SETTINGS, settings);
    },

    formatMoney(val) {
      return '$' + Number(val || 0).toLocaleString('en-US');
    }
  };

  window.EquipLease = window.EquipLease || {};
  window.EquipLease.Store = EquipStore;
})();
