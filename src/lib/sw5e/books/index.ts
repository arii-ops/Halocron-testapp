import phbPowersRaw from './phbPowers.json';
import phbGearRaw from './phbGear.json';
import phbCatalogRaw from './phbCatalog.json';
import phbSpeciesRaw from './phbSpecies.json';
import phbBackgroundsRaw from './phbBackgrounds.json';
import snvCreaturesRaw from './snvCreatures.json';
import sotgDataRaw from './sotgData.json';
import sotgExtrasRaw from './sotgExtras.json';
import whDataRaw from './whData.json';
import whExtrasRaw from './whExtras.json';

import type {
  Sw5eArmorDetail,
  Sw5eBackgroundDetail,
  Sw5ePowerDetail,
  Sw5eSpeciesDetail,
  Sw5eWeaponDetail,
} from '../phbData';
import type { ScumStatBlock } from '../scumData';
import type { StarshipModification, StarshipWeaponMount } from '../starshipsData';
import type { EnhancedRarity } from '../wretchedData';
import type { VariantRuleEntry } from '../variantRulesData';

export interface BookCatalogItem {
  name: string;
  kind: 'Feat' | 'Fighting Style' | 'Fighting Mastery' | 'Lightsaber Form' | 'Maneuver' | 'Condition';
  subtype?: string | null;
  prerequisite?: string | null;
  summary: string;
}

export interface BookEnhancedItem {
  name: string;
  kind:
    | 'Enhanced Gear'
    | 'Armor / Shield'
    | 'Consumable'
    | 'Cybernetic'
    | 'Droid Customization'
    | 'Focus'
    | 'Modification'
    | 'Weapon';
  slot: string;
  rarity: EnhancedRarity;
  attunement: boolean;
  effect: string;
}

export interface SotgExtras {
  gargantuanClass: {
    size: string;
    role: string;
    hullDice: string;
    hullDieSides: number;
    baseDiceCount: number;
    shieldDice: string;
    modSlots: number;
    minCrew: string;
    cargoBase: string;
    baseAc: number;
    flyingSpeed: string;
    turnSpeed: string;
    fuelCapacity: string;
  };
  shipRoles: { size: string; roles: string }[];
  spaceStationVariant: string;
  deploymentAbilities: { name: string; role: string; kind: string; summary: string }[];
  ventures: { name: string; prerequisite?: string; summary: string }[];
  gunningStyles: { name: string; summary: string }[];
  gunningMasteries: { name: string; summary: string }[];
  reactorsAndCouplings: {
    name: string;
    kind: string;
    cost: string;
    fuelMod: string;
    recovery: string;
    central: string;
    system: string;
    summary: string;
  }[];
  hyperdrives: { name: string; classRating: number; cost: string; summary: string }[];
  ordnanceAmmo: {
    name: string;
    tier: string;
    launcher: string;
    cost: string;
    damage: string;
    weight: string;
    properties: string;
    summary: string;
  }[];
  weaponProperties: { name: string; rule: string }[];
  conditions: { name: string; summary: string }[];
}

export interface WhExtras {
  armor: Sw5eArmorDetail[];
  weapons: Sw5eWeaponDetail[];
  armorProperties: { name: string; kind: string; rule: string }[];
  weaponProperties: { name: string; kind: string; rule: string }[];
  castingProperties: { name: string; kind: string; rule: string }[];
  tools: { name: string; group: string; cost: string; weight: string; summary: string }[];
  tradeGoods: { name: string; cost: string }[];
  substances: { name: string; summary: string }[];
  feats: { name: string; prerequisite?: string; summary: string }[];
  weaponFocuses: { name: string; prerequisite?: string; summary: string }[];
  weaponSupremacies: { name: string; prerequisite?: string; summary: string }[];
  downtimeActivities: {
    name: string;
    timeRequired: string;
    creditCost: string;
    primaryCheck: string;
    summary: string;
  }[];
}

export const BOOK_PHB_POWERS = phbPowersRaw as Sw5ePowerDetail[];
export const BOOK_PHB_ARMOR = (phbGearRaw as { armor: Sw5eArmorDetail[]; weapons: Sw5eWeaponDetail[] }).armor;
export const BOOK_PHB_WEAPONS = (phbGearRaw as { armor: Sw5eArmorDetail[]; weapons: Sw5eWeaponDetail[] }).weapons;
export const BOOK_PHB_SPECIES = phbSpeciesRaw as Sw5eSpeciesDetail[];
export const BOOK_PHB_BACKGROUNDS = phbBackgroundsRaw as Pick<
  Sw5eBackgroundDetail,
  'name' | 'skills' | 'toolsOrLanguages' | 'feature'
>[];

const phbCat = phbCatalogRaw as {
  feats: BookCatalogItem[];
  fightingStyles: BookCatalogItem[];
  fightingMasteries: BookCatalogItem[];
  lightsaberForms: BookCatalogItem[];
  maneuvers: BookCatalogItem[];
  conditions: BookCatalogItem[];
  variants: VariantRuleEntry[];
};

export const BOOK_PHB_FEATS = phbCat.feats;
export const BOOK_PHB_STYLES = phbCat.fightingStyles;
export const BOOK_PHB_MASTERIES = phbCat.fightingMasteries;
export const BOOK_PHB_LIGHTSABER_FORMS = phbCat.lightsaberForms;
export const BOOK_PHB_MANEUVERS = phbCat.maneuvers;
export const BOOK_PHB_CONDITIONS = phbCat.conditions;
export const BOOK_PHB_VARIANTS = phbCat.variants;

export const BOOK_SNV_CREATURES = snvCreaturesRaw as ScumStatBlock[];

const sotg = sotgDataRaw as {
  modifications: StarshipModification[];
  weapons: StarshipWeaponMount[];
};
export const BOOK_SOTG_MODS = sotg.modifications;
export const BOOK_SOTG_WEAPONS = sotg.weapons;
export const BOOK_SOTG_EXTRAS = sotgExtrasRaw as SotgExtras;

export const BOOK_WH_ENHANCED_ITEMS = (whDataRaw as { enhancedItems: BookEnhancedItem[] }).enhancedItems;
export const BOOK_WH_EXTRAS = whExtrasRaw as WhExtras;
