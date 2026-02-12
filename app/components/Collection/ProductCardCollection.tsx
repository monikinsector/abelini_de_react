import React, {memo, useState} from "react";
import {Image} from "@shopify/hydrogen";
import {Link} from "react-router";
import {cn} from "~/lib/utils";
import {ShapeStoneDropdown} from "../Category/ShapeStoneDropdown";

interface MetalOption {
  name: string;
  color: string;
}

interface ProductCardCollectionProps {
  product: any;
  activeFilterCodes?: { stone_type?: string; metal?: string; shape?: string };
}
const option_key_val = {
  "2": "0.02",
  "3": "0.03",
  "5": "0.05",
  "7": "0.07",
  "8": "0.08",
  "10": "0.10",
  "12": "0.12",
  "15": "0.15",
  "17": "0.17",
  "20": "0.20",
  "25": "0.25",
  "26": "0.23",
  "27": "0.58",
  "28": "0.43",
  "29": "0.28",
  "30": "0.30",
  "31": "0.48",
  "33": "0.33",
  "35": "0.35",
  "40": "0.40",
  "45": "0.45",
  "50": "0.50",
  "55": "0.55",
  "60": "0.60",
  "65": "0.65",
  "70": "0.70",
  "75": "0.75",
  "80": "0.80",
  "85": "0.85",
  "90": "0.90",
  "95": "0.95",
  "100": "1.00",
  "105": "1.05",
  "110": "1.10",
  "115": "1.15",
  "120": "1.20",
  "125": "1.25",
  "130": "1.30",
  "135": "1.38",
  "140": "1.40",
  "145": "1.45",
  "150": "1.50",
  "155": "1.55",
  "160": "1.60",
  "165": "1.65",
  "170": "1.70",
  "175": "1.75",
  "180": "1.80",
  "185": "1.85",
  "190": "1.90",
  "195": "1.95",
  "200": "2.00",
  "210": "2.10",
  "215": "2.15",
  "220": "2.20",
  "225": "2.25",
  "230": "2.30",
  "235": "2.35",
  "240": "2.40",
  "245": "2.45",
  "250": "2.50",
  "255": "2.55",
  "260": "2.60",
  "265": "2.65",
  "270": "2.70",
  "275": "2.75",
  "280": "2.80",
  "285": "2.85",
  "290": "2.90",
  "295": "2.95",
  "300": "3.00",
  "325": "3.25",
  "350": "3.50",
  "400": "4.00",
  "450": "4.50",
  "500": "5.00",
  "600": "6.00",
  "700": "7.00",
  "800": "8.00",
  "900": "9.00",
  "1000": "10.00",
  "10000": "12.40",
  "PB": "Push",
  "SB": "Screw",
  "AB": "Alpha",
  "POL": "Polished",
  "MTT": "Matt",
  "STN": "Satin",
  "THIN": "Thin",
  "MED": "Medium",
  "THICK": "Thick",
  "20MM": "2.0mm",
  "25MM": "2.5mm",
  "30MM": "3.0mm",
  "35MM": "3.5mm",
  "40MM": "4.0mm",
  "45MM": "4.5mm",
  "50MM": "5.0mm",
  "55MM": "5.5mm",
  "60MM": "6.0mm",
  "65MM": "6.5mm",
  "70MM": "7.0mm",
  "75MM": "7.5mm",
  "80MM": "8.0mm",
  "85MM": "8.5mm",
  "90MM": "9.0mm",
  "ABELINI": "ABELINI",
  "IGI": "IGI",
  "GIA": "GIA",
  "EGL": "EGL",
  "160INCH": "16 Inch",
  "165INCH": "16.5 Inch",
  "170INCH": "17 Inch",
  "175INCH": "17.5 Inch",
  "180INCH": "18 Inch",
  "CRB": "Curb",
  "SPG": "Spiga",
  "CBL": "Cable",
  "TRC": "Trace",
  "FL": "FL",
  "IF": "IF",
  "VVS1": "VVS1",
  "VVS2": "VVS2",
  "VS1": "VS1",
  "VS2": "VS2",
  "SI1": "SI1",
  "SI2": "SI2",
  "SI3": "SI3",
  "I1": "I1",
  "I2": "I2",
  "I3": "I3",
  "VVS": "VVS",
  "VS": "VS",
  "SI": "SI",
  "I1-I2": "I1-I2",
  "I2-I3": "I2-I3",
  "D": "D",
  "E": "E",
  "F": "F",
  "G": "G",
  "H": "H",
  "I": "I",
  "J": "J",
  "K": "K 1/",
  "DE": "D-E",
  "FG": "F-G",
  "HI": "H-I",
  "JK": "J-K",
  "GH": "G-H",
  "IJ": "I-J",
  "PO": "Poor",
  "FR": "Fair",
  "GD": "Good",
  "VG": "Very Good",
  "EX": "Excellent",
  "FNO": "None",
  "FFA": "Faint",
  "FMD": "Medium",
  "FST": "Strong",
  "FVST": "Very Strong",
  "WG_S": "White Gold Vermeil on Silver",
  "RG_S": "Rose Gold Vermile on Silver",
  "YG_S": "Yellow Gold Vermile on Silver",
  "GL_9K_W": "9K White Gold",
  "GL_9K_Y": "9K Yellow Gold",
  "GL_9K_R": "9K Rose Gold",
  "GL_18K_W": "18K White Gold",
  "GL_18K_Y": "18K Yellow Gold",
  "GL_18K_R": "18K Rose Gold",
  "PL_950_W": "950 Platinum",
  "AL": "Alloy",
  "600INCH": "6.0 Inch",
  "650INCH": "6.5 Inch",
  "700INCH": "7.0 Inch",
  "750INCH": "7.5 Inch",
  "PPO": "Poor",
  "PFR": "Fair",
  "PGD": "Good",
  "PVG": "Very Good",
  "PEX": "Excellent",
  "RING-D": "I dont know",
  "RING-E": "F",
  "RING-F": "G",
  "RING-G": "H",
  "RING-H": "H 1/2",
  "RING-I": "I 1/2",
  "RING-J": "J 1/2",
  "L": "L 1/2",
  "M": "M 1/2",
  "N": "N 1/2",
  "O": "O 1/2",
  "P": "P 1/2",
  "Q": "Q 1/2",
  "R": "R 1/2",
  "S": "S 1/2",
  "T": "T 1/2",
  "U": "U 1/2",
  "V": "V 1/2",
  "W": "W 1/2",
  "X": "X 1/2",
  "Y": "Y 1/2",
  "Z": "Z 1/2",
  "Z1": "Z+2",
  "Z2": "Z+3",
  "Z3": "Z+4",
  "Z4": "Z+4",
  "2PG": "2 Prong Setting",
  "3PG": "3 Prong Setting",
  "4PG": "4 Prong Setting",
  "6PG": "6 Prong Setting",
  "PG": "Prong Setting",
  "8PG": "8 Prong Setting",
  "BZ": "Bezel Setting",
  "CH": "Channel Setting",
  "PV": "Pave Setting",
  "FLS": "Flush Setting",
  "TNS": "Tension Setting",
  "OM": "Orange Moonstone",
  "DI": "Naturally Mined Diamond",
  "ML": "Malachite",
  "CT": "Citrine",
  "RG": "Rhodolite Garnet",
  "RQ": "Rose Quartz",
  "MO": "Moonstone",
  "WO": "White Opal",
  "PA": "Pink Amethyst",
  "BO": "Black Onyx",
  "LO": "Iolite",
  "SQ": "Smoky Quartz",
  "AM": "Amethyst",
  "RB": "Ruby",
  "EM": "Emerald",
  "BS": "Blue Sapphire",
  "PS": "Pink Sapphire",
  "GR": "Garnet",
  "AQ": "Aquamarine",
  "PR": "Pearl",
  "PD": "Peridot",
  "OP": "Opal",
  "TP": "Topaz",
  "TZ": "Tanzanite",
  "RND": "Round",
  "PRI": "Princess",
  "PRN": "Princess",
  "EMR": "Emerald",
  "ASC": "Asscher",
  "OVL": "Oval",
  "PER": "Pear",
  "HRT": "Heart",
  "MQS": "Marquise",
  "CUS": "Cushion",
  "RDT": "Radiant",
  "SPR": "Poor",
  "SFR": "Fair",
  "SGD": "Good",
  "SVG": "Very Good",
  "SEX": "Excellent",
  "BD": "Black Diamond",
  "15MM": "1.5mm",
  "225MM": "2.25mm",
  "275MM": "2.75mm",
  "BGT": "Baguette",
  "RNDBGT": "Round/Baguette",
  "TRN": "Trillion",
  "18MM": "1.8mm",
  "RNDPRN": "Princess/Round",
  "RNDPER": "Round/Pear",
  "RNDOVL": "Oval/Round",
  "OVLPER": "Oval/Pear",
  "325MM": "3.25mm",
  "175MM": "1.75mm",
  "375MM": "3.75mm",
  "H-5": "I",
  "I-5": "J",
  "J-5": "K",
  "K-5": "L",
  "L-5": "M",
  "M-5": "N",
  "N-5": "O",
  "O-5": "P",
  "P-5": "Q",
  "Q-5": "R",
  "R-5": "S",
  "S-5": "T",
  "T-5": "U",
  "U-5": "V",
  "V-5": "W",
  "W-5": "X",
  "X-5": "Y",
  "Y-5": "Z",
  "Z-5": "Z+1",
  "RNDEMR": "Round/Emerald/Baguette",
  "RDTBGT": "Radiant/Baguette",
  "RNDMQS": "Marquise/Round",
  "RNDRDT": "Radiant/Round",
  "ID": "Ideal",
  "BRL": "Briolette",
  "NC": "No Chain",
  "IC": "Include Chain",
  "GM": "Gemstone",
  "BTP": "Blue Topaz",
  "WTP": "White Topaz",
  "MRG": "Morganite",
  "22MM": "2.2mm",
  "24MM": "2.4mm",
  "ALPHA-A": "A",
  "ALPHA-B": "B",
  "ALPHA-C": "C",
  "ALPHA-D": "D",
  "ALPHA-E": "E",
  "ALPHA-F": "F",
  "ALPHA-G": "G",
  "ALPHA-H": "H",
  "ALPHA-I": "I",
  "ALPHA-J": "J",
  "ALPHA-K": "K",
  "ALPHA-L": "L",
  "ALPHA-M": "M",
  "ALPHA-N": "N",
  "ALPHA-O": "O",
  "ALPHA-P": "P",
  "ALPHA-Q": "Q",
  "ALPHA-R": "R",
  "ALPHA-S": "S",
  "ALPHA-T": "T",
  "ALPHA-U": "U",
  "ALPHA-V": "V",
  "ALPHA-W": "W",
  "ALPHA-X": "X",
  "ALPHA-Y": "Y",
  "ALPHA-Z": "Z",
  "SL_950_W": "950 Silver",
  "MSNT": "Moissanite",
  "DIG": "Digital",
  "PHY": "Physical",
  "G100": "£100.00",
  "G250": "£250.00",
  "G500": "£500.00",
  "G1000": "£1000.00",
  "200INCH": "20 Inch",
  "220INCH": "22 Inch",
  "PRNPER": "Princess/Pear",
  "RDTPER": "Radiant/Pear",
  "HRTPER": "Heart/Pear",
  "PRNBGT": "Princess/Baguette",
  "HRTBGT": "Heart/Baguette",
  "MQSBGT": "Marquise/Baguette",
  "RNDTRN": "Round/Trillion",
  "OVLTRN": "Oval/Trillion",
  "PRNTRN": "Princess/Trillion",
  "EMRRND": "Emerald/Round",
  "LBG": "Lab Grown Diamond",
  "CZ": "Cubic Zirconia",
  "IDK": "D",
  "NAA": "Natural AA",
  "G.5": "G 1/2",
  "TN": "Tourmaline",
  "QTZ": "Quartz",
  "SPH": "Sapphire",
  "RDL": "Rhodolite",
  "089": "0.89",
  "13MM": "1.3mm",
  "16MM": "1.6mm",
  "23MM": "2.3mm",
  "4.2MM": "4.2mm",
  "GL_14K_R": "14K Rose Gold",
  "GL_14K_Y": "14K Yellow Gold",
  "GL_14K_W": "14K White Gold",
  "NAAA": "Natural AAA",
  "SAAA": "Synthetic AAA",
  "ALX": "Alexandrite",
  "600MM": "6.0mm",
  "700MM": "7.0mm",
  "800MM": "8.0mm",
  "900MM": "9.0mm",
  "1000MM": "10.0mm",
  "1100MM": "11.0mm",
  "1200MM": "12.0mm",
  "1400MM": "14.0mm",
  "1500MM": "15.0mm",
  "1800MM": "18.0mm",
  "2000MM": "20.0mm",
  "2500MM": "25.0mm",
  "3000MM": "30.0mm",
  "3500MM": "35.0mm",
  "4000MM": "40.0mm",
  "4500MM": "45.0mm",
  "5000MM": "50.0mm",
  "6000MM": "60.0mm",
  "VRN": "Vernive",
  "NOM": "No Matching Band",
  "ICM": "Include Matching Band",
  "YES": "Yes",
  "PAIR": "Pair",
  "SINGLE": "Single",
  "M3": "0.03",
  "M5": "0.05",
  "M2": "0.02",
  "M08": "0.08",
  "M10": "0.10",
  "M15": "0.15",
  "M17": "0.17",
  "M20": "0.20",
  "M25": "0.25",
  "M30": "0.30",
  "M40": "0.40",
  "M45": "0.45",
  "M04": "0.04",
  "M06": "0.06",
  "M12": "0.12",
  "M18": "0.18",
  "M22": "0.22",
  "M28": "0.28",
  "M35": "0.35",
  "M80": "0.80",
  "M07": "0.07",
  "28MM": "2.8mm",
  "27MM": "2.7mm",
  "32MM": "3.2mm",
  "37MM": "3.7mm",
  "RING": "E",
  "BL": "Blue Lab Grown Diamond",
  "YL": "Yellow Lab Grown Diamond",
  "NONE": "No Band",
  "PLAIN": "Plain",
  "WITHDIAM": "With Diamond",
  "SHAPED": "Shaped-Plain",
  "SHAPEDIAM": "Shaped-Diamond",
  "GL_W": "White",
  "GL_Y": "Yellow",
  "GL_R": "Rose",
  "GL": "Green Lab Grown Diamond",
  "RL": "Red Lab Grown Diamond",
  "PL": "Pink Lab Grown Diamond",
  "SETPLN": "Plain",
  "SETHALO": "Hidden Halo",
  "BANDPLN": "Plain",
  "BANDPAVE": "Pave",
  "SHNKSTD": "Standard",
  "SHNKLRG": "Large",
  "BAND13MM": "1.3mm",
  "BAND17MM": "1.7mm",
  "NAT": "Natural",
  "LAB": "Lab Grown",
  "RING-HIS-J-5": "J-5"
};

const defaultMetals: MetalOption[] = [
  { name: "Metal White Gold", color: "radial-gradient(50% 50% at 0 0, #f5f5f5 0%, #e1e1e1 100%)" },
  { name: "Metal Yellow Gold", color: "radial-gradient(50% 50% at 0 0, #f1ceac 0%, #bf8f5f 100%)" },
  { name: "Metal Rose Gold", color: "radial-gradient(50% 50% at 0 0, #f9e0dc 0%, #bb8072 100%)" },
  { name: "Metal Platinum Gold", color: "radial-gradient(50% 50% at 0 0, #e5e4e2 0%, #b0b0b0 100%)" },
];

const ProductCardCollection = memo(({ product, activeFilterCodes }: ProductCardCollectionProps) => {
  // Extract dynamic options from product.variants or product.options
  const metals = (product.options?.find((o: { name: string }) => o.name.toLowerCase() === 'metal')?.values || []).filter((m: string) => [
    '9K White Gold', '9K Yellow Gold', '9K Rose Gold', 'Platinum'
  ].includes(m));
  const shapes = product.options?.find((o: { name: string }) => o.name.toLowerCase() === 'shape')?.values || [];
  const stones = product.options?.find((o: { name: string }) => o.name.toLowerCase() === 'stone type' || o.name.toLowerCase() === 'stonetype')?.values || [];

  const resolveOptionName = (code?: string) => {
    if (!code) return undefined;
    return option_key_val[code] ?? code;
  };

  const getOptionFromCode = (options: string[], code?: string, group?: 'metal' | 'shape' | 'stone') => {
    const optionName = resolveOptionName(code);
    if (!optionName) return '';
    const normalizedOptionName = optionName.toLowerCase();
    const index = options.findIndex(option => option.toLowerCase() === normalizedOptionName);
    if (index >= 0) return String(options[index]);
    if (group === 'metal' && normalizedOptionName.includes('platinum')) {
      const platinumIndex = options.findIndex(option => option.toLowerCase() === 'platinum');
      if (platinumIndex >= 0) return String(options[platinumIndex]);
    }
    return '';
  };

  const getOptionIndexFromCode = (options: string[], code?: string, group?: 'metal' | 'shape' | 'stone') => {
    const optionName = resolveOptionName(code);
    if (!optionName) return -1;
    const normalizedOptionName = optionName.toLowerCase();
    const index = options.findIndex(option => option.toLowerCase() === normalizedOptionName);
    if (index >= 0) return index;
    if (group === 'metal' && normalizedOptionName.includes('platinum')) {
      return options.findIndex(option => option.toLowerCase() === 'platinum');
    }
    return -1;
  };

  // Defensive: avoid undefined state if arrays are empty
  const initialShapeIndex = getOptionIndexFromCode(shapes, activeFilterCodes?.shape, 'shape');
  const initialStoneIndex = getOptionIndexFromCode(stones, activeFilterCodes?.stone_type, 'stone');
  const initialMetalIndex = getOptionIndexFromCode(metals, activeFilterCodes?.metal, 'metal');
  let initialShape: string = Array.isArray(shapes) && shapes.length > 0
    ? String(shapes[initialShapeIndex >= 0 ? initialShapeIndex : 0])
    : '';
  let initialStone: string = Array.isArray(stones) && stones.length > 0
    ? String(stones[initialStoneIndex >= 0 ? initialStoneIndex : 0])
    : '';
  let initialMetal: string = Array.isArray(metals) && metals.length > 0
    ? String(metals[initialMetalIndex >= 0 ? initialMetalIndex : 0])
    : '';

  const [selectedShape, setSelectedShape] = useState(initialShape);
  const [selectedStone, setSelectedStone] = useState(initialStone);
  const [activeMetal, setActiveMetal] = useState(initialMetal);
  const [isWishlisted, setIsWishlisted] = useState(false);



  const variants = product.variants?.nodes || [];

  // Helper: get available metals for selected shape and stone
  const getAvailableMetals = (shape: string, stone: string) => {
    const metalSet = new Set<string>();
    variants.forEach((variant: any) => {
      const vMetal: string = variant.selectedOptions?.find((o: { name: string }) => o.name.toLowerCase() === 'metal')?.value;
      const vShape: string = variant.selectedOptions?.find((o: { name: string }) => o.name.toLowerCase() === 'shape')?.value;
      const vStone: string = variant.selectedOptions?.find((o: { name: string }) => (o.name.toLowerCase() === 'stone type' || o.name.toLowerCase() === 'stonetype'))?.value;
      if (vShape === shape && vStone === stone && vMetal) {
        metalSet.add(vMetal);
      }
    });
    return metals.filter((m: string) => metalSet.has(m));
  };

  // Linked option logic: filter metal options based on selected shape and stone
  const linkedMetalOptions = getAvailableMetals(String(selectedShape), String(selectedStone));

  // When selectedShape or selectedStone changes, auto-select first available metal if current is not valid
  React.useEffect(() => {
    if (!linkedMetalOptions.includes(activeMetal)) {
      setActiveMetal(linkedMetalOptions[0] || '');
    }
  }, [selectedShape, selectedStone, variants.length]);

  // Helper: get available shapes for selected metal and stone
  const getAvailableShapes = (metal: string, stone: string) => {
    const shapeSet = new Set<string>();
    variants.forEach((variant: any) => {
      const vMetal: string = variant.selectedOptions?.find((o: { name: string }) => o.name.toLowerCase() === 'metal')?.value;
      const vStone: string = variant.selectedOptions?.find((o: { name: string }) => (o.name.toLowerCase() === 'stone type' || o.name.toLowerCase() === 'stonetype'))?.value;
      const vShape: string = variant.selectedOptions?.find((o: { name: string }) => o.name.toLowerCase() === 'shape')?.value;
      if (vMetal === metal && vStone === stone && vShape) {
        shapeSet.add(vShape);
      }
    });
    return shapes.filter((s: string) => shapeSet.has(s));
  };

  // Helper: get available stones for selected metal and shape
  const getAvailableStones = (metal: string, shape: string) => {
    const stoneSet = new Set<string>();
    variants.forEach((variant: any) => {
      const vMetal: string = variant.selectedOptions?.find((o: { name: string }) => o.name.toLowerCase() === 'metal')?.value;
      const vShape: string = variant.selectedOptions?.find((o: { name: string }) => o.name.toLowerCase() === 'shape')?.value;
      const vStone: string = variant.selectedOptions?.find((o: { name: string }) => (o.name.toLowerCase() === 'stone type' || o.name.toLowerCase() === 'stonetype'))?.value;
      if (vMetal === metal && vShape === shape && vStone) {
        stoneSet.add(vStone);
      }
    });
    return stones.filter((st: string) => stoneSet.has(st));
  };

  // Linked option logic: filter shape options based on selected metal and stone
  const linkedShapeOptions = getAvailableShapes(String(activeMetal), String(selectedStone));
  // Linked option logic: filter stone options based on selected metal and shape
  const linkedStoneOptions = getAvailableStones(String(activeMetal), String(selectedShape));

  // When selectedStone changes, auto-select first available shape for that stone
  React.useEffect(() => {
    const availableShapes = getAvailableShapes(String(activeMetal), String(selectedStone));
    if (!availableShapes.includes(String(selectedShape))) {
      setSelectedShape(availableShapes[0] || '');
    }
  }, [selectedStone, activeMetal, variants.length]);

  // When selectedShape changes, auto-select first available stone for that shape
  React.useEffect(() => {
    const availableStones = getAvailableStones(String(activeMetal), String(selectedShape));
    if (!availableStones.includes(String(selectedStone))) {
      setSelectedStone(availableStones[0] || '');
    }
  }, [selectedShape, activeMetal, variants.length]);

  // Find variant matching selected options (recompute on every render)
  const selectedVariant = React.useMemo(() => {
    return (
      variants.find((variant: any) => {
        const vMetal = variant.selectedOptions?.find((o: { name: string }) => o.name.toLowerCase() === 'metal')?.value;
        const vShape = variant.selectedOptions?.find((o: { name: string }) => o.name.toLowerCase() === 'shape')?.value;
        const vStone = variant.selectedOptions?.find((o: { name: string }) => (o.name.toLowerCase() === 'stone type' || o.name.toLowerCase() === 'stonetype'))?.value;
        return (
          (!activeMetal || vMetal === activeMetal) &&
          (!selectedShape || vShape === selectedShape) &&
          (!selectedStone || vStone === selectedStone)
        );
      }) || variants[0]
    );
  }, [variants, activeMetal, selectedShape, selectedStone]);

  // Use custom keyword metafield for product URL if available
  const keyword = product.keywordMetafield?.value;
  const productUrl = keyword ? `/product/${keyword}` : `/products/${product.handle}`;


  // --- DYNAMIC IMAGE LOGIC ---
  // Get metafields (from GraphQL: product.metafield_image, product.metafield_category_image_counter)
  const imageMetafield = product.metafield_image?.value || "";
  const categoryImageCounterMetafield = product.metafield_category_image_counter?.value || "";

  // Helper: get metal code
  const getMetalCode = (metal: string) => {
    switch (metal) {
      case "9K White Gold": return "ww";
      case "9K Yellow Gold": return "yy";
      case "9K Rose Gold": return "rr";
      case "Platinum": return "ww";
      default: return "ww";
    }
  };

  // Helper: get shape/stone code
  const getShapeCode = (shape: string): string => {
    switch (shape) {
      case 'Round': return 'rnd';
      case 'Princess': return 'prn';
      case 'Emerald': return 'emr';
      case 'Asscher': return 'asc';
      case 'Oval': return 'ovl';
      case 'Pear': return 'per';
      case 'Heart': return 'hrt';
      case 'Marquise': return 'mqs';
      case 'Cushion': return 'cus';
      case 'Radiant': return 'rdt';
      default: return '';
    }
  };
  const getStoneCode = (stone: string): string => {
    switch (stone) {
      case 'Lab Grown Diamond':
      case 'Natural Diamond':
      case 'Moissanite': return 'di';
      case 'Blue Sapphire': return 'bs';
      case 'Ruby': return 'rb';
      case 'Emerald': return 'em';
      case 'Tanzanite': return 'tz';
      case 'Amethyst': return 'amethyst';
      case 'Garnet': return 'gr';
      case 'Black Diamond': return 'bd';
      default: return '';
    }
  };

  // Build image filenames for selected variant
  let baseParts = imageMetafield.split("_");
  if (baseParts.length < 13) baseParts = ["product","images","default","setpln","bandpln","shnkstd","none","med","ww","di","rnd","300","0001.jpg"];

  // Replace metal, stone, shape
  baseParts[8] = getMetalCode(String(activeMetal));
  baseParts[9] = getStoneCode(String(selectedStone)) || baseParts[9];
  baseParts[10] = getShapeCode(String(selectedShape)) || baseParts[10];
  // Force position 11 to '300' always
  baseParts[11] = '300';

  // Build 3 main images
  const CDN_BASE = "https://cdn.shopify.com/s/files/1/0933/1789/0388/files/";
  const images = [1,2,3].map(i => {
    const parts = [...baseParts];
    parts[12] = `000${i}.jpg`;
    let filename = parts.join("_");
    filename = filename.replace("product_images", "product_avif_images").replace(/\.jpg$/, "_500x500.avif");
    return CDN_BASE + filename;
  });

  // 4th image logic
  let showFourth = false;
  let fourthImage = "";
  let counters = [];
  let variantIndex = -1;
  if (categoryImageCounterMetafield && variants.length) {
    counters = categoryImageCounterMetafield.split(",").map((v: string) => Number.parseInt(v.trim(), 10));
    variantIndex = variants.findIndex((variant: any) => variant.id === selectedVariant.id);
    if (variantIndex >= 0 && counters[variantIndex] > 0) {
      showFourth = true;
      let parts = [...baseParts];
      // Remove the 11th key (index 11) for the 4th image
      parts.splice(11, 1);
      parts[11] = `m0001.jpg`;
      let filename = parts.join("_");
      filename = filename.replace("product_images", "product_avif_images").replace(/\.jpg$/, "_500x500.avif");
      fourthImage = CDN_BASE + filename;
    }
  }
  // Debug logging for 4th image logic (always runs)
  // eslint-disable-next-line no-console
  // console.log('[4th image debug]', {
  //   categoryImageCounterMetafield,
  //   counters,
  //   variantIndex,
  //   selectedVariantId: selectedVariant?.id,
  //   countersAtIndex: counters[variantIndex],
  //   showFourth,
  //   fourthImage,
  // });

  const thumbnails = showFourth ? [...images, fourthImage] : images;

  // State for main image index
  const [mainImageIndex, setMainImageIndex] = useState(0);

  // When variant/option changes, reset main image to first thumb
  // Use selectedVariant, selectedShape, selectedStone, activeMetal as dependencies
  // (We use a stringified key to avoid unnecessary resets)
  const variantKey = `${activeMetal}|${selectedShape}|${selectedStone}`;
  React.useEffect(() => {
    setMainImageIndex(0);
  }, [variantKey]);

  const image = thumbnails[mainImageIndex] || thumbnails[0];
  const price = selectedVariant?.price?.amount ? Number(selectedVariant.price.amount) : 0;
  const currency = selectedVariant?.price?.currencyCode || "£";

  const handleWishlist = () => setIsWishlisted(!isWishlisted);

  // Only show selectors if there are multiple options/variants
  const showSelectors = (metals.length > 1 || shapes.length > 1 || stones.length > 1) && variants.length > 1;

  // --- UI/UX RESTORED TO DESIGNER'S ORIGINAL ---
  return (
    <div
      className={"group relative bg-white rounded-2xl transition-all duration-300 hover:shadow-[0_0_#0000,0_0_#0000,0px_8px_16px_rgba(49,63,78,0.1)]"}
      data-product-id={product.id}
    >
      <div className="relative bg-[#fcfbf9] aspect-square m-2 overflow-hidden">
        <Link to={productUrl} className="block w-full h-full">
          <Image
            src={image.endsWith('.avif') ? image : image + '?width=500&crop=center'}
            alt={product.title}
            className="mix-blend-multiply"
            loading="lazy"
            decoding="async"
            sizes="(max-width: 768px) 100vw, 25vw"
          />
        </Link>
        <button
          onClick={e => { e.stopPropagation(); handleWishlist(); }}
          className={"absolute top-2 right-2 z-10 transition-opacity duration-200 opacity-0 group-hover:opacity-100"}
        >
          <Image src="/assets/images/icons/heart_gold.svg" alt="Like" width={20} />
        </button>
        <button
          onClick={e => { e.stopPropagation(); }}
          className="absolute bottom-4 right-4 z-10 text-[10px] bg-white border-black border-1 py-1 px-2 rounded-xl"
        >
          Quick View
        </button>
      </div>
      {/* Metal radios (designer style) */}
      {showSelectors && (
        <div className="flex justify-center gap-2 py-3">
          {linkedMetalOptions.map((metal: string) => (
            <button
              key={metal}
              onMouseEnter={() => setActiveMetal(metal)}
              onFocus={() => setActiveMetal(metal)}
              className={cn(
                "w-4 h-4 rounded-full border border-[1.5px] transition-all duration-200 cursor-pointer",
                activeMetal === metal
                  ? "border-[#c9a96e] ring-1 ring-[#c9a96e] ring-offset-[1.5px]"
                  : "border-gray-200 hover:border-[#c9a96e] focus:border-[#c9a96e] hover:ring-1 hover:ring-[#c9a96e] hover:ring-offset-[1.5px] focus:ring-1 focus:ring-[#c9a96e] focus:ring-offset-[1.5px]"
              )}
              style={{ background: getMetalColor(metal) }}
              title={metal}
              type="button"
              tabIndex={0}
              aria-pressed={activeMetal === metal}
            />
          ))}
        </div>
      )}
      {/* Shape and Stone dropdowns (designer style) */}
      {showSelectors && (
        <ShapeStoneDropdown
          shapeLabel={selectedShape}
          stoneLabel={selectedStone}
          onShapeChange={setSelectedShape}
          onStoneChange={setSelectedStone}
          shapeOptions={linkedShapeOptions}
          stoneOptions={linkedStoneOptions}
        />
      )}
      <div className="md:h-12 h-auto px-4">
        <div className="hidden group-hover:flex justify-center gap-2 animate-fade-in">
          {thumbnails.slice(0, 4).map((thumb: string, index: number) => {
            const isActive = index === mainImageIndex;
            return (
              <div
                key={thumb}
                className={cn(
                  "w-10 h-10 rounded-lg border overflow-hidden cursor-pointer transition-colors",
                  isActive ? "border-2 border-[#c9a96e]" : "border border-gray-200 hover:border-[#c9a96e]"
                )}
                role="button"
                aria-pressed={isActive}
                tabIndex={0}
                onMouseEnter={() => setMainImageIndex(index)}
                onFocus={() => setMainImageIndex(index)}
                onKeyDown={e => {
                  if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
                    setMainImageIndex(index);
                  }
                }}
                onClick={() => setMainImageIndex(index)}
                onTouchStart={() => setMainImageIndex(index)}
              >
                <Image
                  src={thumb.endsWith('.avif') ? thumb : thumb + '?width=100&crop=center'}
                  alt={`Image ${index + 1}`}
                  loading="lazy"
                  decoding="async"
                  sizes="(max-width: 768px) 20vw, 5vw"
                />
              </div>
            );
          })}
        </div>
        <h3 className="block group-hover:hidden text-center text-[13px] text-[#111111] tracking-wide text-gray-700 leading-tight pt-2">
          {product.title}
        </h3>
      </div>
      <p className="text-center pb-4">
        <span className="text-[14px] text-[#898989]">From </span>
        <span className="font-regular text-[#111111]">
          {currency === "GBP" ? "£" : currency}{price.toLocaleString()}
        </span>
      </p>
    </div>
  );
});

function getMetalColor(metal: string) {
  switch (metal) {
    case '9K White Gold': return 'radial-gradient(50% 50% at 0 0, #f5f5f5 0%, #e1e1e1 100%)';
    case '9K Yellow Gold': return 'radial-gradient(50% 50% at 0 0, #f1ceac 0%, #bf8f5f 100%)';
    case '9K Rose Gold': return 'radial-gradient(50% 50% at 0 0, #f9e0dc 0%, #bb8072 100%)';
    case 'Platinum': return 'radial-gradient(50% 50% at 0 0, #e5e4e2 0%, #b0b0b0 100%)';
    default: return '#eee';
  }
}

export default ProductCardCollection;