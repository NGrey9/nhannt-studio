/**
 * Meridian Crisis Observatory — Atlas of Pre-Arranged Crisis Finance (2027 Specimen)
 * Deterministic synthetic actuarial model, tightened Natural Earth I cartography
 * with seamless Eurasia geometry, and WCAG 2.2 luminance/contrast utilities.
 *
 * Notice: All numeric indicators represent an illustrative synthetic dataset
 * constructed strictly for methodology demonstration.
 */

'use strict';

(function (global) {
  const RETURN_PERIODS = [
    { id: 'rp2', label: '1-in-2 yr', shortLabel: '1-in-2', years: 2, annualProb: 0.50, creditAvail: 0.65, paramTrigger: 0.00 },
    { id: 'rp5', label: '1-in-5 yr', shortLabel: '1-in-5', years: 5, annualProb: 0.20, creditAvail: 1.00, paramTrigger: 0.22 },
    { id: 'rp10', label: '1-in-10 yr', shortLabel: '1-in-10', years: 10, annualProb: 0.10, creditAvail: 1.00, paramTrigger: 0.52 },
    { id: 'rp25', label: '1-in-25 yr', shortLabel: '1-in-25', years: 25, annualProb: 0.04, creditAvail: 1.00, paramTrigger: 0.80 },
    { id: 'rp50', label: '1-in-50 yr', shortLabel: '1-in-50', years: 50, annualProb: 0.02, creditAvail: 1.00, paramTrigger: 0.94 },
    { id: 'rp100', label: '1-in-100 yr', shortLabel: '1-in-100', years: 100, annualProb: 0.01, creditAvail: 1.00, paramTrigger: 1.00 }
  ];

  const REGIONS = {
    all: {
      id: 'all',
      name: 'All Focus Regions',
      shortName: 'All Regions',
      descriptor: '34 climate-exposed economies across three priority corridors',
      scaleFactor: 1.00,
      exposedBaseM: 118.4,
      leadOffsetDays: 0
    },
    sea: {
      id: 'sea',
      name: 'Southeast Asia',
      shortName: 'SE Asia',
      descriptor: 'Deltaic floodplains, typhoon belts, and archipelagic corridors',
      scaleFactor: 0.42,
      exposedBaseM: 52.6,
      leadOffsetDays: -6
    },
    ssa: {
      id: 'ssa',
      name: 'Sub-Saharan Africa',
      shortName: 'Sub-Saharan Africa',
      descriptor: 'Pastoral drylands, rain-fed agricultural basins, and river deltas',
      scaleFactor: 0.41,
      exposedBaseM: 56.2,
      leadOffsetDays: 10
    },
    sids: {
      id: 'sids',
      name: 'Small Island States',
      shortName: 'Small Islands',
      descriptor: 'High-exposure coastal atolls, volcanic arcs, and marine economies',
      scaleFactor: 0.17,
      exposedBaseM: 9.6,
      leadOffsetDays: -3
    }
  };

  const HAZARDS = {
    multi: {
      id: 'multi',
      name: 'Multi-Hazard',
      shortName: 'Multi-Hazard',
      baseNeedsM: [420, 790, 1280, 2140, 3120, 4450],
      layerMix: { retention: 0.34, contingent: 0.36, parametric: 0.30 },
      discretionaryDays: 118,
      parametricDays: 11,
      retentionDays: 15,
      contingentDays: 29,
      exposureMultiplier: 1.00,
      welfareDecayK: 0.0112,
      note: 'Combined hydro-meteorological, storm-surge, and seasonal deficit shocks.'
    },
    cyclone: {
      id: 'cyclone',
      name: 'Cyclone & Flood',
      shortName: 'Cyclone & Flood',
      baseNeedsM: [340, 680, 1180, 2060, 3260, 4780],
      layerMix: { retention: 0.28, contingent: 0.33, parametric: 0.39 },
      discretionaryDays: 98,
      parametricDays: 8,
      retentionDays: 13,
      contingentDays: 25,
      exposureMultiplier: 0.86,
      welfareDecayK: 0.0138,
      note: 'Rapid-onset wind, storm surge, and riverine inundation events suited to satellite index triggers.'
    },
    drought: {
      id: 'drought',
      name: 'Drought & Food Security',
      shortName: 'Drought & Food',
      baseNeedsM: [490, 880, 1360, 2080, 2860, 3820],
      layerMix: { retention: 0.40, contingent: 0.38, parametric: 0.22 },
      discretionaryDays: 142,
      parametricDays: 14,
      retentionDays: 18,
      contingentDays: 34,
      exposureMultiplier: 0.92,
      welfareDecayK: 0.0094,
      note: 'Slow-onset rainfall deficit and staple-price spikes mitigated by anticipatory cash transfers.'
    }
  };

  const REGION_HAZARD_WEIGHT = {
    all:  { multi: 1.00, cyclone: 1.00, drought: 1.00 },
    sea:  { multi: 1.00, cyclone: 1.18, drought: 0.78 },
    ssa:  { multi: 1.00, cyclone: 0.74, drought: 1.24 },
    sids: { multi: 1.00, cyclone: 1.28, drought: 0.72 }
  };

  /**
   * 9 Focal Cartographic Hubs (3 per focus region), numbered 1..9 for mobile parity
   * and given generous radial label offsets (>= haloR + 7px clearance guaranteed).
   */
  const REGIONAL_HUBS = [
    {
      num: 1,
      id: 'mekong',
      name: 'Mekong Delta Basin',
      shortLabel: 'Mekong Delta',
      region: 'sea',
      dominantHazard: 'Cyclone & Flood',
      lon: 105.8,
      lat: 10.1,
      labelDx: -25,
      labelDy: -23,
      labelAnchor: 'end',
      baseStressNeedM: 760,
      exposedPopM: 18.4,
      baselineShareOffset: 0.04,
      leadDeltaDays: -4,
      summary: 'High seasonal flood frequency paired with municipal contingency reserves.'
    },
    {
      num: 2,
      id: 'luzon',
      name: 'Luzon & Visayas Corridor',
      shortLabel: 'Luzon & Visayas',
      region: 'sea',
      dominantHazard: 'Cyclone & Flood',
      lon: 122.8,
      lat: 13.8,
      labelDx: 26,
      labelDy: -8,
      labelAnchor: 'start',
      baseStressNeedM: 840,
      exposedPopM: 21.2,
      baselineShareOffset: 0.06,
      leadDeltaDays: -5,
      summary: 'Parametric wind-pressure triggers accelerate sub-national liquidity after landfall.'
    },
    {
      num: 3,
      id: 'java-arc',
      name: 'Java–Nusa Tenggara Arc',
      shortLabel: 'Java–Nusa Arc',
      region: 'sea',
      dominantHazard: 'Multi-Hazard',
      lon: 113.5,
      lat: -7.8,
      labelDx: -25,
      labelDy: 23,
      labelAnchor: 'end',
      baseStressNeedM: 610,
      exposedPopM: 13.0,
      baselineShareOffset: 0.02,
      leadDeltaDays: -2,
      summary: 'Blended sovereign pooling buffers flood and dry-season agricultural shocks.'
    },
    {
      num: 4,
      id: 'sahel',
      name: 'Sahel Dryland Belt',
      shortLabel: 'Sahel Belt',
      region: 'ssa',
      dominantHazard: 'Drought & Food Security',
      lon: 2.1,
      lat: 13.8,
      labelDx: -26,
      labelDy: 21,
      labelAnchor: 'end',
      baseStressNeedM: 820,
      exposedPopM: 24.6,
      baselineShareOffset: -0.05,
      leadDeltaDays: 11,
      summary: 'Severe lean-season financing deficit; satellite soil-moisture triggers cut appeal lag.'
    },
    {
      num: 5,
      id: 'horn',
      name: 'Horn of Africa Basin',
      shortLabel: 'Horn of Africa',
      region: 'ssa',
      dominantHazard: 'Drought & Food Security',
      lon: 44.5,
      lat: 6.2,
      labelDx: 0,
      labelDy: -29,
      labelAnchor: 'middle',
      baseStressNeedM: 790,
      exposedPopM: 21.8,
      baselineShareOffset: -0.06,
      leadDeltaDays: 14,
      summary: 'Multi-season rainfall deficits require early pastoralist cash protection before herd loss.'
    },
    {
      num: 6,
      id: 'zambezi',
      name: 'Zambezi–Mozambique Basin',
      shortLabel: 'Zambezi Basin',
      region: 'ssa',
      dominantHazard: 'Multi-Hazard',
      lon: 35.2,
      lat: -18.2,
      labelDx: -24,
      labelDy: 17,
      labelAnchor: 'end',
      baseStressNeedM: 540,
      exposedPopM: 9.8,
      baselineShareOffset: -0.02,
      leadDeltaDays: 5,
      summary: 'Dual cyclone-corridor and riverine drought exposure benefiting from contingent credit.'
    },
    {
      num: 7,
      id: 'caribbean',
      name: 'Eastern Caribbean Arc',
      shortLabel: 'E. Caribbean',
      region: 'sids',
      dominantHazard: 'Cyclone & Flood',
      lon: -61.5,
      lat: 14.5,
      labelDx: 24,
      labelDy: -10,
      labelAnchor: 'start',
      baseStressNeedM: 460,
      exposedPopM: 4.1,
      baselineShareOffset: 0.08,
      leadDeltaDays: -6,
      summary: 'Mature regional risk pool delivers rapid 14-day payouts for Category 3+ wind events.'
    },
    {
      num: 8,
      id: 'melanesia',
      name: 'Melanesian Cyclone Belt',
      shortLabel: 'Melanesia Belt',
      region: 'sids',
      dominantHazard: 'Cyclone & Flood',
      lon: 168.3,
      lat: -16.8,
      labelDx: -21,
      labelDy: -20,
      labelAnchor: 'end',
      baseStressNeedM: 340,
      exposedPopM: 3.3,
      baselineShareOffset: 0.03,
      leadDeltaDays: -2,
      summary: 'High per-capita fiscal shock relative to GDP; parametric cover limits post-storm debt.'
    },
    {
      num: 9,
      id: 'atolls',
      name: 'Indian Ocean Atoll Group',
      shortLabel: 'Indian Atolls',
      region: 'sids',
      dominantHazard: 'Multi-Hazard',
      lon: 73.2,
      lat: 3.2,
      labelDx: 20,
      labelDy: 25,
      labelAnchor: 'start',
      baseStressNeedM: 250,
      exposedPopM: 2.2,
      baselineShareOffset: -0.01,
      leadDeltaDays: 1,
      summary: 'Storm-swell and freshwater salinity risks addressed through reserve + index pairing.'
    }
  ];

  /**
   * Compute full mathematically consistent scenario state.
   * Exact accounting invariants guaranteed:
   *  1) retentionCap + contingentCap + parametricCap === preArrangedPoolM
   *  2) For every return period i: retention + contingent + parametric + gap === totalNeed
   *  3) At 1-in-100 yr: preArrangedPoolM + gap100 === need100
   */
  function computeScenario(regionId, hazardId, sharePct) {
    const region = REGIONS[regionId] || REGIONS.all;
    const hazard = HAZARDS[hazardId] || HAZARDS.multi;
    const clampedShare = Math.max(10, Math.min(75, Math.round(Number(sharePct) || 38)));
    const p = clampedShare / 100;
    const rhWeight = (REGION_HAZARD_WEIGHT[region.id] && REGION_HAZARD_WEIGHT[region.id][hazard.id]) || 1.0;

    const needs = hazard.baseNeedsM.map((v) => Math.max(12, Math.round(v * region.scaleFactor * rhWeight)));
    const stressNeed100 = needs[needs.length - 1];

    const preArrangedPoolM = Math.round(stressNeed100 * p);
    const retentionCap = Math.round(preArrangedPoolM * hazard.layerMix.retention);
    const contingentCap = Math.round(preArrangedPoolM * hazard.layerMix.contingent);
    const parametricCap = Math.max(0, preArrangedPoolM - retentionCap - contingentCap);

    const tiers = RETURN_PERIODS.map((rp, idx) => {
      const totalNeed = needs[idx];
      const retention = Math.min(totalNeed, retentionCap);
      const rem1 = totalNeed - retention;
      const maxCreditAtTier = Math.round(contingentCap * rp.creditAvail);
      const contingent = Math.min(rem1, maxCreditAtTier);
      const rem2 = rem1 - contingent;
      const maxParamAtTier = rp.years === 100
        ? parametricCap
        : Math.round(parametricCap * rp.paramTrigger);
      const parametric = Math.min(rem2, maxParamAtTier);
      const preArranged = retention + contingent + parametric;
      const gap = Math.max(0, totalNeed - preArranged);
      const coveragePct = totalNeed > 0 ? (preArranged / totalNeed) * 100 : 0;

      return {
        id: rp.id,
        label: rp.label,
        shortLabel: rp.shortLabel,
        years: rp.years,
        annualProb: rp.annualProb,
        totalNeed,
        retention,
        contingent,
        parametric,
        preArranged,
        gap,
        coveragePct
      };
    });

    const tier25 = tiers[3];
    const tier100 = tiers[5];

    const fastRetentionDays = Math.max(8, hazard.retentionDays + Math.round(region.leadOffsetDays * 0.25));
    const fastContingentDays = Math.max(16, hazard.contingentDays + Math.round(region.leadOffsetDays * 0.35));
    const fastParametricDays = Math.max(7, hazard.parametricDays + Math.round(region.leadOffsetDays * 0.15));
    const slowDiscretionaryDays = Math.max(84, Math.min(165, hazard.discretionaryDays + region.leadOffsetDays));

    const w25 = tier25.totalNeed > 0 ? {
      ret: tier25.retention / tier25.totalNeed,
      con: tier25.contingent / tier25.totalNeed,
      par: tier25.parametric / tier25.totalNeed,
      gap: tier25.gap / tier25.totalNeed
    } : { ret: 0, con: 0, par: 0, gap: 1 };

    const w100 = tier100.totalNeed > 0 ? {
      ret: tier100.retention / tier100.totalNeed,
      con: tier100.contingent / tier100.totalNeed,
      par: tier100.parametric / tier100.totalNeed,
      gap: tier100.gap / tier100.totalNeed
    } : { ret: 0, con: 0, par: 0, gap: 1 };

    const lead25 = w25.ret * fastRetentionDays + w25.con * fastContingentDays + w25.par * fastParametricDays + w25.gap * slowDiscretionaryDays;
    const lead100 = w100.ret * fastRetentionDays + w100.con * fastContingentDays + w100.par * fastParametricDays + w100.gap * slowDiscretionaryDays;
    const medianLeadDays = Math.round(lead25 * 0.55 + lead100 * 0.45);

    const exposedPopM = Number((region.exposedBaseM * hazard.exposureMultiplier).toFixed(1));
    const effectiveReachRatio = Math.min(0.94, Math.max(0.08,
      (tiers[2].coveragePct * 0.45 + tiers[3].coveragePct * 0.35 + tiers[5].coveragePct * 0.20) / 100
    ));
    const protectedPopM = Number((exposedPopM * effectiveReachRatio).toFixed(1));
    const protectedPopPct = Number((effectiveReachRatio * 100).toFixed(1));

    const welfareParametricAt = (day) => {
      const d = Math.max(0, day);
      const base = 95.5 - 0.14 * d - 7.5 * (1 - Math.exp(-d / 45));
      return Math.max(58, Math.min(96, Number(base.toFixed(1))));
    };
    const welfareDiscretionaryAt = (day) => {
      const d = Math.max(0, day);
      const floor = 24;
      const peak = 82;
      const val = floor + (peak - floor) * Math.exp(-hazard.welfareDecayK * d);
      return Math.max(24, Math.min(82, Number(val.toFixed(1))));
    };

    const blendedPreShare = Math.max(0, Math.min(1, (tier25.coveragePct * 0.55 + tier100.coveragePct * 0.45) / 100));
    const scenarioWelfarePct = Number((
      blendedPreShare * welfareParametricAt(medianLeadDays) +
      (1 - blendedPreShare) * welfareDiscretionaryAt(medianLeadDays)
    ).toFixed(1));

    const hubs = REGIONAL_HUBS.map((hub) => {
      const isFocused = region.id === 'all' || hub.region === region.id;
      const hubHazardMult = hazard.id === 'multi'
        ? 1.0
        : (hub.dominantHazard.toLowerCase().includes(hazard.id) ? 1.16 : 0.78);
      const stressNeedM = Math.round(hub.baseStressNeedM * hubHazardMult);
      const hubShare = Math.max(0.08, Math.min(0.84, p + hub.baselineShareOffset));
      const preArrangedM = Math.round(stressNeedM * hubShare);
      const gapM = Math.max(0, stressNeedM - preArrangedM);
      const coveragePct = Number(((preArrangedM / stressNeedM) * 100).toFixed(1));
      const hubLeadDays = Math.max(
        10,
        Math.round(
          hubShare * ((fastParametricDays + fastRetentionDays) / 2) +
          (1 - hubShare) * (slowDiscretionaryDays + hub.leadDeltaDays)
        )
      );
      const hubExposedM = Number((hub.exposedPopM * hazard.exposureMultiplier).toFixed(1));
      return {
        ...hub,
        regionName: REGIONS[hub.region].name,
        isFocused,
        stressNeedM,
        preArrangedM,
        gapM,
        coveragePct,
        leadDays: hubLeadDays,
        exposedM: hubExposedM
      };
    });

    // Regional spotlight summaries for A4 Page 2 balance strip
    const corridorSummaries = ['sea', 'ssa', 'sids'].map((rKey) => {
      const rHubs = hubs.filter((h) => h.region === rKey);
      const totNeed = rHubs.reduce((acc, h) => acc + h.stressNeedM, 0);
      const totPre = rHubs.reduce((acc, h) => acc + h.preArrangedM, 0);
      const avgLead = Math.round(rHubs.reduce((acc, h) => acc + h.leadDays, 0) / rHubs.length);
      return {
        id: rKey,
        name: REGIONS[rKey].name,
        coveragePct: Number(((totPre / totNeed) * 100).toFixed(1)),
        leadDays: avgLead,
        isSelected: region.id === rKey
      };
    });

    const annualExpectedNeedM = Math.round(
      tiers[0].totalNeed * 0.30 +
      tiers[1].totalNeed * 0.10 +
      tiers[2].totalNeed * 0.06 +
      tiers[3].totalNeed * 0.02 +
      tiers[4].totalNeed * 0.01 +
      tiers[5].totalNeed * 0.01
    );

    const pWin0 = Math.max(7, fastParametricDays - 3);
    const pWin1 = Math.min(18, fastParametricDays + 3);

    return {
      region,
      hazard,
      sharePct: clampedShare,
      tiers,
      caps: {
        retention: retentionCap,
        contingent: contingentCap,
        parametric: parametricCap,
        totalPool: preArrangedPoolM,
        retentionPct: Math.round((retentionCap / Math.max(1, preArrangedPoolM)) * 100),
        contingentPct: Math.round((contingentCap / Math.max(1, preArrangedPoolM)) * 100),
        parametricPct: Math.max(0, 100 - Math.round((retentionCap / Math.max(1, preArrangedPoolM)) * 100) - Math.round((contingentCap / Math.max(1, preArrangedPoolM)) * 100))
      },
      kpis: {
        preArrangedPoolM,
        stressNeed100,
        gap100M: tier100.gap,
        gap25M: tier25.gap,
        tier25CoveragePct: Number(tier25.coveragePct.toFixed(1)),
        medianLeadDays,
        baselineAppealDays: slowDiscretionaryDays,
        parametricWindowDays: fastParametricDays,
        retentionDays: fastRetentionDays,
        contingentDays: fastContingentDays,
        protectedPopM,
        exposedPopM,
        protectedPopPct,
        scenarioWelfarePct,
        annualExpectedNeedM,
        daysSavedVsAppeal: Math.max(0, slowDiscretionaryDays - medianLeadDays)
      },
      curves: {
        welfareParametricAt,
        welfareDiscretionaryAt,
        parametricWindow: [pWin0, pWin1],
        appealWindow: [90, 180]
      },
      hubs,
      corridorSummaries
    };
  }

  /**
   * Tightened Natural Earth I Pseudocylindrical Projection (Šavrič et al., 2011)
   * Centered at 34°E covering lon [-112°, 194°] and lat [-46°, 62°] for crisp focus framing.
   */
  const MAP_BOUNDS = {
    width: 960,
    height: 430,
    padX: 22,
    padY: 18,
    centralMeridian: 34,
    lonMin: -112,
    lonMax: 194,
    latMin: -46,
    latMax: 62
  };

  function naturalEarthRaw(lonDeg, latDeg) {
    const dLon = lonDeg - MAP_BOUNDS.centralMeridian;
    const lam = (dLon * Math.PI) / 180;
    const phi = (latDeg * Math.PI) / 180;
    const phi2 = phi * phi;
    const phi4 = phi2 * phi2;
    const x = lam * (0.870700 - 0.131979 * phi2 - 0.013791 * phi4 + 0.003971 * phi4 * phi2 - 0.001529 * phi4 * phi4);
    const y = phi * (1.007226 + 0.015085 * phi2 - 0.044475 * phi4 + 0.028874 * phi4 * phi2 - 0.005916 * phi4 * phi4);
    return [x, y];
  }

  const NE_X_MIN = naturalEarthRaw(MAP_BOUNDS.lonMin, 0)[0];
  const NE_X_MAX = naturalEarthRaw(MAP_BOUNDS.lonMax, 0)[0];
  const NE_Y_MAX = naturalEarthRaw(MAP_BOUNDS.centralMeridian, MAP_BOUNDS.latMax)[1];
  const NE_Y_MIN = naturalEarthRaw(MAP_BOUNDS.centralMeridian, MAP_BOUNDS.latMin)[1];

  function projectLonLat(lonDeg, latDeg) {
    const [rx, ry] = naturalEarthRaw(lonDeg, latDeg);
    const usableW = MAP_BOUNDS.width - MAP_BOUNDS.padX * 2;
    const usableH = MAP_BOUNDS.height - MAP_BOUNDS.padY * 2;
    const x = MAP_BOUNDS.padX + ((rx - NE_X_MIN) / (NE_X_MAX - NE_X_MIN)) * usableW;
    const y = MAP_BOUNDS.padY + ((NE_Y_MAX - ry) / (NE_Y_MAX - NE_Y_MIN)) * usableH;
    return [Number(x.toFixed(1)), Number(y.toFixed(1))];
  }

  /**
   * Seamless global coastline polygons (Europe + Asia merged into ONE continuous Eurasia
   * silhouette with zero vertical seam through Russia or Black Sea).
   */
  const WORLD_LANDMASSES = [
    {
      id: 'north-central-america',
      region: 'other',
      focusRegion: null,
      coords: [
        [-111, 56], [-98, 59], [-82, 54], [-64, 50], [-56, 47],
        [-66, 44], [-71, 41], [-76, 35], [-81, 31], [-80, 25], [-83, 28],
        [-89, 29], [-97, 26], [-96, 19], [-90, 21], [-87, 21], [-88, 16],
        [-83, 15], [-83, 10], [-78, 8], [-80, 7], [-85, 10], [-92, 15],
        [-104, 19], [-110, 24], [-111, 34]
      ]
    },
    {
      id: 'cuba-hispaniola',
      region: 'sids',
      focusRegion: 'sids',
      coords: [
        [-84.5, 22.0], [-79.5, 23.1], [-74.3, 20.3], [-75.8, 19.8], [-81.5, 21.3]
      ]
    },
    {
      id: 'hispaniola',
      region: 'sids',
      focusRegion: 'sids',
      coords: [
        [-74.1, 18.5], [-71.6, 19.9], [-68.4, 18.6], [-71.2, 17.8]
      ]
    },
    {
      id: 'south-america',
      region: 'other',
      focusRegion: null,
      coords: [
        [-78, 9], [-73, 11], [-66, 10], [-60, 8], [-51, 2], [-44, -2],
        [-35, -6], [-38, -14], [-41, -22], [-48, -26], [-53, -34], [-62, -39],
        [-66, -45], [-74, -45], [-73, -36], [-71, -26], [-71, -18], [-77, -12],
        [-81, -5], [-80, 1]
      ]
    },
    {
      id: 'uk-ireland',
      region: 'other',
      focusRegion: null,
      coords: [
        [-5.5, 50.1], [-3.2, 51.5], [-5.2, 54.8], [-4.5, 58.2], [-1.8, 57.5],
        [1.5, 52.8], [1.2, 51.1], [-2.5, 50.4]
      ]
    },
    {
      id: 'africa',
      region: 'ssa',
      focusRegion: 'ssa',
      coords: [
        [-6, 35], [3, 37], [11, 37], [12, 33], [20, 32], [25, 31], [32, 31],
        [35, 25], [39, 18], [43, 12], [51, 12], [49, 5], [41, -2], [40, -11],
        [36, -18], [35, -24], [31, -29], [26, -34], [18, -34], [15, -26],
        [12, -16], [12, -6], [9, 2], [4, 5], [-4, 5], [-10, 6], [-16, 12],
        [-17, 15], [-16, 21], [-13, 28], [-9, 32]
      ]
    },
    {
      id: 'madagascar',
      region: 'ssa',
      focusRegion: 'ssa',
      coords: [
        [49.3, -12.3], [50.3, -15.6], [47.6, -24.8], [44.2, -25.1], [44.0, -20.0], [46.5, -15.4]
      ]
    },
    {
      id: 'eurasia-seamless',
      region: 'other',
      focusRegion: null,
      coords: [
        [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [10, 57],
        [15, 55], [22, 56], [28, 60], [56, 61], [88, 61], [118, 60], [140, 57],
        [142, 52], [135, 44], [129, 35], [126, 39], [121, 37], [122, 31],
        [119, 25], [114, 22], [108, 21], [109, 12], [105, 9], [100, 13],
        [103, 5], [104, 1.4], [100, 5], [98, 12], [95, 16], [92, 22],
        [88, 22], [84, 18], [80, 13], [77, 8], [73, 16], [70, 22],
        [66, 25], [57, 25], [50, 29], [59, 22], [53, 16], [44, 13],
        [39, 21], [35, 29], [36, 36], [28, 37], [23, 37], [19, 41],
        [15, 38], [12, 44], [8, 44], [3, 42], [-5, 36]
      ]
    },
    {
      id: 'se-asia-overlay',
      region: 'sea',
      focusRegion: 'sea',
      isSubRegionOverlay: true,
      coords: [
        [97, 21], [104, 22], [108, 21], [109, 12], [105, 9],
        [100, 13], [103, 5], [104, 1.4], [100, 5], [98, 12], [95, 16]
      ]
    },
    {
      id: 'sri-lanka',
      region: 'other',
      focusRegion: null,
      coords: [
        [80.2, 9.7], [81.8, 7.4], [80.7, 6.0], [79.8, 7.6]
      ]
    },
    {
      id: 'sumatra',
      region: 'sea',
      focusRegion: 'sea',
      coords: [
        [95.4, 5.5], [99.6, 3.3], [103.8, -0.8], [105.8, -5.8], [102.2, -3.9], [97.4, 1.6]
      ]
    },
    {
      id: 'java-nusa',
      region: 'sea',
      focusRegion: 'sea',
      coords: [
        [105.6, -6.3], [111.5, -6.7], [115.6, -8.3], [119.8, -8.6], [115.0, -8.8], [109.2, -7.8], [106.2, -7.1]
      ]
    },
    {
      id: 'borneo',
      region: 'sea',
      focusRegion: 'sea',
      coords: [
        [109.4, 1.6], [115.4, 5.2], [118.8, 5.8], [117.8, 0.8], [116.2, -3.6], [111.5, -3.2], [109.1, -0.5]
      ]
    },
    {
      id: 'sulawesi',
      region: 'sea',
      focusRegion: 'sea',
      coords: [
        [119.2, -5.2], [120.2, -1.2], [124.8, 1.4], [122.4, -0.8], [122.8, -4.4], [120.6, -3.5]
      ]
    },
    {
      id: 'philippines',
      region: 'sea',
      focusRegion: 'sea',
      coords: [
        [120.4, 18.4], [122.6, 16.5], [124.0, 12.6], [126.2, 7.2], [123.5, 6.5], [121.8, 10.6], [120.0, 14.6]
      ]
    },
    {
      id: 'japan',
      region: 'other',
      focusRegion: null,
      coords: [
        [130.5, 31.5], [134.5, 34.0], [140.5, 35.8], [141.6, 41.2], [144.8, 43.4], [140.2, 42.2], [136.5, 36.8], [131.0, 33.8]
      ]
    },
    {
      id: 'papua-new-guinea',
      region: 'sids',
      focusRegion: 'sids',
      coords: [
        [131.2, -1.5], [140.8, -2.5], [147.8, -6.5], [150.6, -10.3], [144.5, -8.3], [137.0, -5.0]
      ]
    },
    {
      id: 'australia',
      region: 'other',
      focusRegion: null,
      coords: [
        [114, -22], [122, -17], [130, -12], [136, -12], [142, -11], [146, -18],
        [153, -27], [151, -34], [146, -38], [139, -36], [131, -32], [122, -34],
        [115, -34], [113, -26]
      ]
    },
    {
      id: 'new-zealand',
      region: 'other',
      focusRegion: null,
      coords: [
        [173.0, -35.0], [178.0, -37.8], [175.0, -41.4], [171.5, -43.5], [167.2, -45.5], [169.5, -42.5], [174.2, -38.8]
      ]
    }
  ];

  function hexToRgb(hex) {
    const clean = String(hex).replace('#', '').trim();
    const num = parseInt(clean, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  function relativeLuminance(hex) {
    const [r, g, b] = hexToRgb(hex).map((v) => {
      const s = v / 255;
      return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function contrastRatio(hexA, hexB) {
    const l1 = relativeLuminance(hexA);
    const l2 = relativeLuminance(hexB);
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
  }

  const DESIGN_TOKENS = [
    {
      token: '--ink',
      name: 'Deep Slate Ink',
      hex: '#141923',
      role: 'Primary headlines, body copy, figure totals',
      category: 'Typography',
      minStandard: 'AAA (7:1+)',
      cvdNote: 'Anchor luminance (L=0.010); invariant under all CVD profiles.'
    },
    {
      token: '--ink-muted',
      name: 'Editorial Slate',
      hex: '#434B59',
      role: 'Subheadings, axis labels, metadata captions',
      category: 'Typography',
      minStandard: 'AAA (7:1+)',
      cvdNote: 'High-legibility secondary ink; clean hierarchy on warm parchment.'
    },
    {
      token: '--teal',
      name: 'Deep Ocean Teal',
      hex: '#0F5C6E',
      role: 'Retention reserve, parametric curve, primary active states',
      category: 'Data Series 1',
      minStandard: 'AAA (7:1+)',
      cvdNote: 'Cool dark-blue anchor; unmistakable under deuteranopia & protanopia.'
    },
    {
      token: '--sky-slate',
      name: 'Steel Slate Blue',
      hex: '#487C94',
      role: 'Contingent credit facility layer (mid-tier stack)',
      category: 'Data Series 2',
      minStandard: 'UI 3:1+ / AA on white',
      cvdNote: 'Separated from Teal by +0.09 luminance & crisp white hairline divider.'
    },
    {
      token: '--amber',
      name: 'Antique Amber (Ink)',
      hex: '#8C5A08',
      role: 'Scenario callouts, highlight labels, parametric emphasis',
      category: 'Accent / Ink',
      minStandard: 'AA (4.5:1+)',
      cvdNote: 'Warm gold-brown axis orthogonal to cool blue-teal in CVD space.'
    },
    {
      token: '--amber-fill',
      name: 'Ochre Gold (Fill)',
      hex: '#AD720D',
      role: 'Parametric insurance layer fill (upper pre-arranged band)',
      category: 'Data Series 3',
      minStandard: 'UI 3:1+ (3.87:1)',
      cvdNote: 'Distinct warm yellow-ochre band paired with white stroke separation.'
    },
    {
      token: '--vermilion',
      name: 'Editorial Vermilion',
      hex: '#B83A2D',
      role: 'Unfunded gap hatch/outline, discretionary dashed curve, alert figures',
      category: 'Deficit / Alert',
      minStandard: 'AA (4.5:1+)',
      cvdNote: 'Always paired with 45° diagonal hatching or dashed stroke for B&W + CVD parity.'
    },
    {
      token: '--rule-control',
      name: 'Graphite Rule',
      hex: '#76736A',
      role: 'Form input borders, slider tracks, axis baselines (WCAG 1.4.11)',
      category: 'UI Non-Text',
      minStandard: 'AA (4.5:1+)',
      cvdNote: 'Exceeds WCAG 2.2 1.4.11 non-text 3:1 requirement at 4.53:1 on parchment.'
    }
  ];

  const CHART_MATRIX = [
    {
      id: 'risk-stack',
      name: 'Risk-Layering Stacked Columns',
      glyph: 'stack',
      bestFor: 'Showing exact instrument sequencing (retention → credit → parametric) against unfunded shock gaps across return periods.',
      avoidWhen: 'Comparing more than 5 layers or when individual middle-layer precision matters more than total stack height.',
      redundancy: 'Hatched vermilion pattern on unfunded gap + white layer dividers + direct totals + CSV/HTML data table.'
    },
    {
      id: 'speed-curve',
      name: 'Disbursement Speed vs. Welfare Curves',
      glyph: 'curve',
      bestFor: 'Illustrating time-decay dynamics between rapid pre-arranged triggers (7–14d) and slow discretionary appeals (90–180d).',
      avoidWhen: 'Data lacks a continuous time axis or when discrete milestone counts are more accurate than smooth interpolation.',
      redundancy: 'Solid teal stroke vs. dashed vermilion stroke + shaded dividend area + live scenario callout pin.'
    },
    {
      id: 'choropleth-ring',
      name: 'Proportional Split-Ring Cartography',
      glyph: 'map',
      bestFor: 'Displaying simultaneous magnitude (radius) and funding ratio (teal vs. vermilion arc) across sub-regional corridors.',
      avoidWhen: 'Focal hubs cluster densely within a single border; switch to a ranked horizontal bar chart or inset zoom.',
      redundancy: 'White halo strokes + double teal selection ring + numbered mobile badges + keyboard-focusable hub triggers.'
    },
    {
      id: 'slope',
      name: 'Before / After Slope Charts',
      glyph: 'slope',
      bestFor: 'Highlighting directional shifts in disbursement lead times or fiscal deficit before and after a treaty reform.',
      avoidWhen: 'More than 7 trajectories cross simultaneously; clutter obscures rank changes.',
      redundancy: 'Direct left/right endpoint values in tabular monospace + distinct endpoint shapes (circle vs. diamond).'
    },
    {
      id: 'small-multiples',
      name: 'Regional Small Multiples',
      glyph: 'multiples',
      bestFor: 'Comparing identical hazard profiles across 4–9 countries on a locked shared Y-axis scale for print briefs.',
      avoidWhen: 'Each region spans orders-of-magnitude different totals unless indexed to % of GDP or per-capita terms.',
      redundancy: 'Consistent shared baseline + muted reference average line + crisp tabular title metrics.'
    },
    {
      id: 'diverging-dot',
      name: 'Funding Variance Dumbbell Plot',
      glyph: 'dumbbell',
      bestFor: 'Measuring exact distance between committed pre-arranged ceilings and historical post-shock appeals per country.',
      avoidWhen: 'Intermediate breakdowns between the two endpoints are needed to explain policy drivers.',
      redundancy: 'Hollow vs. filled terminal nodes + connecting range stem + exact tabular delta labels.'
    }
  ];

  global.AtlasData = {
    RETURN_PERIODS,
    REGIONS,
    HAZARDS,
    REGIONAL_HUBS,
    WORLD_LANDMASSES,
    MAP_BOUNDS,
    DESIGN_TOKENS,
    CHART_MATRIX,
    computeScenario,
    projectLonLat,
    hexToRgb,
    relativeLuminance,
    contrastRatio
  };
})(window);
