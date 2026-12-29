import {IngredientDef, SubstituteRule} from '../types';

export const CURATED_INGREDIENTS: IngredientDef[] = [
  // Base Spirits
  {
    id: 'gin',
    name: 'Gin',
    category: 'spirit',
    family: 'gin',
    aliases: ['london dry gin', 'dry gin', 'plymouth gin', 'old tom gin', 'botanical gin', 'beefeater', 'tanqueray', 'bombay sapphire', 'hendricks', 'whitby gin', 'york gin'],
  },
  {
    id: 'vodka',
    name: 'Vodka',
    category: 'spirit',
    family: 'vodka',
    aliases: ['plain vodka', 'neutral spirit', 'titos', 'absolut', 'ketel one', 'smirnoff', 'grey goose', 'crystal head'],
  },
  {
    id: 'white-rum',
    name: 'White Rum',
    category: 'spirit',
    family: 'rum',
    aliases: ['light rum', 'silver rum', 'clear rum', 'bacardi', 'havana club 3', 'plantation 3 stars', 'white rum'],
  },
  {
    id: 'gold-rum',
    name: 'Gold Rum',
    category: 'spirit',
    family: 'rum',
    aliases: ['golden rum', 'amber rum', 'añejo rum', 'aged rum', 'dark gold rum', 'mount gay', 'diplomatico', 'appleton', 'don papa', 'baroko'],
  },
  {
    id: 'dark-rum',
    name: 'Dark Rum',
    category: 'spirit',
    family: 'rum',
    aliases: ['black rum', 'jamaican rum', 'myers', 'goslings', 'blackstrap rum'],
  },
  {
    id: 'spiced-rum',
    name: 'Spiced Rum',
    category: 'spirit',
    family: 'rum',
    aliases: ['captain morgan', 'kraken', 'sailor jerry', 'diablesse'],
  },
  {
    id: 'bourbon',
    name: 'Bourbon',
    category: 'spirit',
    family: 'whiskey',
    aliases: ['bourbon whiskey', 'makers mark', 'buffalo trace', 'bulleit bourbon', 'woodford reserve', 'wild turkey', 'jim beam'],
  },
  {
    id: 'rye-whiskey',
    name: 'Rye Whiskey',
    category: 'spirit',
    family: 'whiskey',
    aliases: ['rye', 'american rye', 'rittenhouse', 'bulleit rye', 'sazerac rye'],
  },
  {
    id: 'scotch',
    name: 'Scotch Whisky',
    category: 'spirit',
    family: 'whiskey',
    aliases: ['scotch', 'blended scotch', 'single malt', 'johnnie walker', 'monkey shoulder', 'famous grouse', 'kilchoman', 'the english'],
  },
  {
    id: 'irish-whiskey',
    name: 'Irish Whiskey',
    category: 'spirit',
    family: 'whiskey',
    aliases: ['jameson', 'bushmills', 'redbreast', 'tullamore'],
  },
  {
    id: 'tequila',
    name: 'Tequila (Blanco)',
    category: 'spirit',
    family: 'agave',
    aliases: ['tequila', 'blanco tequila', 'silver tequila', 'white tequila', 'espolon', 'olmeca', 'patron', 'don julio'],
  },
  {
    id: 'reposado-tequila',
    name: 'Reposado Tequila',
    category: 'spirit',
    family: 'agave',
    aliases: ['reposado', 'gold tequila', 'añejo tequila', 'anejo tequila'],
  },
  {
    id: 'mezcal',
    name: 'Mezcal',
    category: 'spirit',
    family: 'agave',
    aliases: ['espadin', 'del maguey'],
  },
  {
    id: 'brandy',
    name: 'Brandy / Cognac',
    category: 'spirit',
    family: 'brandy',
    aliases: ['brandy', 'cognac', 'armagnac', 'hennessy', 'remy martin', 'courvoisier', 'fish eagle'],
  },
  {
    id: 'cachaca',
    name: 'Cachaça',
    category: 'spirit',
    family: 'rum',
    aliases: ['cachaca', 'leblon', 'pitu'],
  },

  // Liqueurs & Vermouth
  {
    id: 'triple-sec',
    name: 'Triple Sec',
    category: 'liqueur',
    family: 'orange-liqueur',
    aliases: ['cointreau', 'orange liqueur', 'curacao', 'curaçao', 'dry curacao', 'grand marnier', 'combier'],
  },
  {
    id: 'cointreau',
    name: 'Cointreau',
    category: 'liqueur',
    family: 'orange-liqueur',
    aliases: ['orange curacao'],
  },
  {
    id: 'sweet-vermouth',
    name: 'Sweet Vermouth',
    category: 'liqueur',
    family: 'vermouth-sweet',
    aliases: ['red vermouth', 'rosso vermouth', 'italian vermouth', 'vermouth rosso', 'carpano antica', 'martini rosso', 'cocchi torino'],
  },
  {
    id: 'dry-vermouth',
    name: 'Dry Vermouth',
    category: 'liqueur',
    family: 'vermouth-dry',
    aliases: ['french vermouth', 'white dry vermouth', 'noilly prat', 'dolin dry', 'martini extra dry'],
  },
  {
    id: 'campari',
    name: 'Campari',
    category: 'liqueur',
    family: 'bitter-aperitif',
    aliases: ['bitter liqueur', 'red bitter'],
  },
  {
    id: 'aperol',
    name: 'Aperol',
    category: 'liqueur',
    family: 'bitter-aperitif',
    aliases: ['orange aperitif'],
  },
  {
    id: 'coffee-liqueur',
    name: 'Coffee Liqueur',
    category: 'liqueur',
    family: 'coffee-liqueur',
    aliases: ['kahlua', 'kahlúa', 'mr black', 'tia maria'],
  },
  {
    id: 'amaretto',
    name: 'Amaretto',
    category: 'liqueur',
    aliases: ['disaronno', 'almond liqueur'],
  },
  {
    id: 'maraschino-liqueur',
    name: 'Maraschino Liqueur',
    category: 'liqueur',
    aliases: ['luxardo maraschino', 'maraschino'],
  },
  {
    id: 'elderflower-liqueur',
    name: 'Elderflower Liqueur',
    category: 'liqueur',
    aliases: ['st germain', 'st-germain', 'elderflower cordial', 'highland boundary', 'birch and elderflower'],
  },
  {
    id: 'green-chartreuse',
    name: 'Green Chartreuse',
    category: 'liqueur',
    aliases: ['chartreuse', 'herbal liqueur'],
  },
  {
    id: 'benedictine',
    name: 'Bénédictine',
    category: 'liqueur',
    aliases: ['benedictine', 'dom benedictine'],
  },
  {
    id: 'creme-de-cassis',
    name: 'Crème de Cassis',
    category: 'liqueur',
    aliases: ['cassis', 'blackcurrant liqueur', 'chambord'],
  },
  {
    id: 'creme-de-violette',
    name: 'Crème de Violette',
    category: 'liqueur',
    aliases: ['violette', 'violet liqueur'],
  },
  {
    id: 'blue-curacao',
    name: 'Blue Curaçao',
    category: 'liqueur',
    family: 'orange-liqueur',
    aliases: ['blue curacao'],
  },
  {
    id: 'peach-schnapps',
    name: 'Peach Schnapps',
    category: 'liqueur',
    aliases: ['peach liqueur', 'creme de peche'],
  },
  {
    id: 'lillet-blanc',
    name: 'Lillet Blanc',
    category: 'liqueur',
    family: 'vermouth-dry',
    aliases: ['lillet', 'cocchi americano', 'blanc vermouth'],
  },
  {
    id: 'drambuie',
    name: 'Drambuie',
    category: 'liqueur',
    aliases: ['honey scotch liqueur'],
  },
  {
    id: 'irish-cream',
    name: 'Irish Cream',
    category: 'liqueur',
    aliases: ['baileys', 'cream liqueur'],
  },
  {
    id: 'absinthe',
    name: 'Absinthe',
    category: 'liqueur',
    aliases: ['herbsaint', 'pastis', 'pernod'],
  },
  {
    id: 'galliano',
    name: 'Galliano',
    category: 'liqueur',
    aliases: ['galliano', 'galliano l-autentico', 'vanilla herbal liqueur'],
  },
  {
    id: 'advocaat',
    name: 'Advocaat',
    category: 'liqueur',
    aliases: ['advocaat', 'warninks', 'egg liqueur'],
  },
  {
    id: 'limoncello',
    name: 'Limoncello',
    category: 'liqueur',
    aliases: ['pallini', 'lemon liqueur'],
  },
  {
    id: 'rhubarb-liqueur',
    name: 'Rhubarb Liqueur',
    category: 'liqueur',
    aliases: ['rhucello', 'rhubarb'],
  },
  {
    id: 'ouzo',
    name: 'Ouzo',
    category: 'liqueur',
    aliases: ['pilavas', 'anise spirit'],
  },
  {
    id: 'sloe-liqueur',
    name: 'Sloe Liqueur / Sloe Gin',
    category: 'liqueur',
    aliases: ['sloe gin', 'sloe', 'birch and sloe'],
  },
  {
    id: 'kumquat-liqueur',
    name: 'Kumquat Liqueur',
    category: 'liqueur',
    aliases: ['kumquat', 'corfu kumquat'],
  },
  {
    id: 'raspberry-liqueur',
    name: 'Raspberry Liqueur / Framboise',
    category: 'liqueur',
    aliases: ['framboise', 'creme de framboise', 'british framboise', 'chambord'],
  },
  {
    id: 'port',
    name: 'Port',
    category: 'liqueur',
    aliases: ['porto', 'ruby port', 'tawny port', 'lbv port', 'fonseca'],
  },
  {
    id: 'dry-sherry',
    name: 'Dry / Fino Sherry',
    category: 'liqueur',
    aliases: ['fino sherry', 'fino', 'sherry', 'osborne', 'fino quinta'],
  },
  {
    id: 'px-sherry',
    name: 'PX Sherry',
    category: 'liqueur',
    aliases: ['pedro ximenez', 'sweet sherry', 'px'],
  },
  {
    id: 'orgeat',
    name: 'Orgeat Syrup',
    category: 'syrup',
    aliases: ['orgeat', 'almond syrup'],
  },

  // Citrus & Juices
  {
    id: 'lime-juice',
    name: 'Lime Juice',
    category: 'citrus',
    family: 'lime',
    aliases: ['fresh lime juice', 'fresh lime', 'lime'],
  },
  {
    id: 'lemon-juice',
    name: 'Lemon Juice',
    category: 'citrus',
    family: 'lemon',
    aliases: ['fresh lemon juice', 'fresh lemon', 'lemon'],
  },
  {
    id: 'orange-juice',
    name: 'Orange Juice',
    category: 'citrus',
    aliases: ['fresh orange juice', 'oj'],
  },
  {
    id: 'grapefruit-juice',
    name: 'Grapefruit Juice',
    category: 'citrus',
    aliases: ['pink grapefruit juice', 'ruby red grapefruit juice', 'fresh grapefruit'],
  },
  {
    id: 'pineapple-juice',
    name: 'Pineapple Juice',
    category: 'citrus',
    aliases: ['pineapple'],
  },
  {
    id: 'cranberry-juice',
    name: 'Cranberry Juice',
    category: 'citrus',
    aliases: ['cranberry'],
  },
  {
    id: 'tomato-juice',
    name: 'Tomato Juice',
    category: 'citrus',
    aliases: ['tomato'],
  },

  // Mixers & Sodas
  {
    id: 'club-soda',
    name: 'Club Soda',
    category: 'mixer',
    family: 'soda-water',
    aliases: ['soda water', 'sparkling water', 'seltzer', 'soda', 'fizzy water', 'carbonated water'],
  },
  {
    id: 'tonic-water',
    name: 'Tonic Water',
    category: 'mixer',
    aliases: ['tonic', 'fever tree tonic', 'indian tonic'],
  },
  {
    id: 'ginger-beer',
    name: 'Ginger Beer',
    category: 'mixer',
    family: 'ginger-mixer',
    aliases: ['spicy ginger beer', 'fever tree ginger beer'],
  },
  {
    id: 'ginger-ale',
    name: 'Ginger Ale',
    category: 'mixer',
    family: 'ginger-mixer',
    aliases: ['canada dry', 'schweppes ginger ale'],
  },
  {
    id: 'cola',
    name: 'Cola',
    category: 'mixer',
    family: 'cola',
    aliases: ['coca-cola', 'coca cola', 'coke', 'pepsi', 'mexican coke', 'diet coke', 'cola soda'],
  },
  {
    id: 'lemon-lime-soda',
    name: 'Sprite / 7-Up',
    category: 'mixer',
    family: 'lemon-lime-soda',
    aliases: ['sprite', '7up', '7-up', 'seven up', 'starry', 'sierra mist', 'lemon-lime soda', 'lemon lime soda'],
  },
  {
    id: 'lemonade',
    name: 'Lemonade',
    category: 'mixer',
    family: 'lemon-lime-soda',
    aliases: ['sparkling lemonade', 'cloudy lemonade', 'pressé', 'fizzy lemonade'],
  },
  {
    id: 'grapefruit-soda',
    name: 'Grapefruit Soda',
    category: 'mixer',
    aliases: ['squirt', 'jarritos grapefruit', 'ting', 'san pellegrino pompelmo'],
  },
  {
    id: 'prosecco',
    name: 'Prosecco / Sparkling Wine',
    category: 'mixer',
    family: 'sparkling-wine',
    aliases: ['prosecco', 'champagne', 'cava', 'brut champagne', 'sparkling wine'],
  },
  {
    id: 'coconut-cream',
    name: 'Cream of Coconut',
    category: 'mixer',
    aliases: ['coco lopez', 'coconut cream'],
  },
  {
    id: 'espresso',
    name: 'Espresso',
    category: 'mixer',
    aliases: ['fresh espresso', 'strong coffee', 'cold brew concentrate', 'coffee'],
  },
  {
    id: 'heavy-cream',
    name: 'Heavy Cream',
    category: 'mixer',
    family: 'dairy',
    aliases: ['cream', 'double cream', 'whipping cream', 'half and half', 'half-and-half', 'milk'],
  },

  // Syrups & Sweeteners
  {
    id: 'simple-syrup',
    name: 'Simple Syrup',
    category: 'syrup',
    family: 'sweetener',
    aliases: ['sugar syrup', 'rich simple syrup', '1:1 syrup', 'gomme syrup'],
  },
  {
    id: 'demerara-syrup',
    name: 'Demerara Syrup',
    category: 'syrup',
    family: 'sweetener',
    aliases: ['brown sugar syrup', 'turbinado syrup'],
  },
  {
    id: 'honey-syrup',
    name: 'Honey Syrup',
    category: 'syrup',
    family: 'sweetener',
    aliases: ['honey', 'runny honey'],
  },
  {
    id: 'agave-syrup',
    name: 'Agave Syrup',
    category: 'syrup',
    family: 'sweetener',
    aliases: ['agave nectar', 'agave'],
  },
  {
    id: 'maple-syrup',
    name: 'Maple Syrup',
    category: 'syrup',
    family: 'sweetener',
    aliases: ['maple'],
  },
  {
    id: 'grenadine',
    name: 'Grenadine',
    category: 'syrup',
    aliases: ['pomegranate syrup'],
  },
  {
    id: 'sugar',
    name: 'Sugar / Sugar Cube',
    category: 'syrup',
    family: 'sweetener',
    aliases: ['sugar cube', 'white sugar', 'caster sugar', 'superfine sugar', 'brown sugar', 'demerara cube'],
    isStaple: true,
  },

  // Bitters
  {
    id: 'angostura-bitters',
    name: 'Angostura Bitters',
    category: 'bitters',
    aliases: ['aromatic bitters', 'angostura', 'bitters'],
  },
  {
    id: 'orange-bitters',
    name: 'Orange Bitters',
    category: 'bitters',
    aliases: ['regan orange bitters', 'angostura orange'],
  },
  {
    id: 'peychauds-bitters',
    name: "Peychaud's Bitters",
    category: 'bitters',
    aliases: ['peychauds', 'creole bitters'],
  },

  // Pantry & Garnish
  {
    id: 'mint',
    name: 'Fresh Mint',
    category: 'pantry',
    aliases: ['mint leaves', 'mint sprig', 'mint'],
  },
  {
    id: 'egg-white',
    name: 'Egg White',
    category: 'pantry',
    aliases: ['aquafaba', 'fresh egg white', 'pasteurized egg white'],
  },
  {
    id: 'salt',
    name: 'Salt',
    category: 'pantry',
    aliases: ['kosher salt', 'sea salt', 'flaky salt', 'tajin'],
    isStaple: true,
  },
  {
    id: 'worcestershire',
    name: 'Worcestershire Sauce',
    category: 'pantry',
    aliases: ['worcestershire'],
  },
  {
    id: 'hot-sauce',
    name: 'Hot Sauce (Tabasco)',
    category: 'pantry',
    aliases: ['tabasco', 'hot sauce'],
  },
  {
    id: 'black-pepper',
    name: 'Black Pepper',
    category: 'pantry',
    aliases: ['pepper'],
    isStaple: true,
  },
  {
    id: 'cucumber',
    name: 'Cucumber',
    category: 'pantry',
    aliases: ['cucumber slice', 'cucumber slices'],
  },
  {
    id: 'olives',
    name: 'Olives / Olive Brine',
    category: 'pantry',
    aliases: ['olive brine', 'green olive', 'dirty brine', 'olives'],
  },
  {
    id: 'cocktail-cherry',
    name: 'Cocktail Cherries',
    category: 'pantry',
    aliases: ['maraschino cherry', 'luxardo cherry', 'brandied cherry', 'cherry'],
  },
  {
    id: 'hot-water',
    name: 'Hot Water',
    category: 'pantry',
    aliases: ['boiling water', 'warm water', 'water'],
    isStaple: true,
  },
  {
    id: 'nutmeg',
    name: 'Nutmeg',
    category: 'pantry',
    aliases: ['fresh nutmeg', 'grated nutmeg'],
    isStaple: true,
  },
  {
    id: 'peach-puree',
    name: 'Peach Purée',
    category: 'citrus',
    aliases: ['peach puree', 'white peach puree', 'peach nectar'],
  },
];

export const INGREDIENT_MAP: Record<string, IngredientDef> = Object.fromEntries(
  CURATED_INGREDIENTS.map((item) => [item.id, item])
);

// Explicit directional substitute rules beyond automatic same-family matching.
// `from`: ingredient required by recipe
// `to`: ingredient user has on their shelf
export const SUBSTITUTE_RULES: SubstituteRule[] = [
  // Vodka <-> Gin (explicit user preference)
  {from: 'gin', to: 'vodka', tier: 'swap', note: 'lighter, less botanical'},
  {from: 'vodka', to: 'gin', tier: 'swap', note: 'adds botanical notes'},

  // Rum variations (also covered by family, kept explicit with helpful notes)
  {from: 'white-rum', to: 'gold-rum', tier: 'family', note: 'slightly richer'},
  {from: 'gold-rum', to: 'white-rum', tier: 'family', note: 'crisper finish'},
  {from: 'dark-rum', to: 'gold-rum', tier: 'family', note: 'less molasses'},
  {from: 'gold-rum', to: 'dark-rum', tier: 'family', note: 'deeper, richer'},
  {from: 'dark-rum', to: 'spiced-rum', tier: 'swap', note: 'adds warm spice'},
  {from: 'white-rum', to: 'spiced-rum', tier: 'swap', note: 'adds warm spice'},
  {from: 'cachaca', to: 'white-rum', tier: 'swap', note: 'less grassy'},

  // Whiskey variations
  {from: 'rye-whiskey', to: 'bourbon', tier: 'family', note: 'slightly sweeter'},
  {from: 'bourbon', to: 'rye-whiskey', tier: 'family', note: 'drier, spicier'},
  {from: 'bourbon', to: 'irish-whiskey', tier: 'family', note: 'lighter body'},
  {from: 'irish-whiskey', to: 'bourbon', tier: 'family', note: 'richer oak'},
  {from: 'scotch', to: 'bourbon', tier: 'swap', note: 'sweeter, less smoky'},
  {from: 'scotch', to: 'irish-whiskey', tier: 'family', note: 'unpeated alternative'},
  {from: 'brandy', to: 'bourbon', tier: 'swap', note: 'warmer oak swap'},

  // Tequila & Mezcal
  {from: 'reposado-tequila', to: 'tequila', tier: 'family', note: 'unoaked agave'},
  {from: 'tequila', to: 'reposado-tequila', tier: 'family', note: 'lightly aged'},
  {from: 'mezcal', to: 'tequila', tier: 'swap', note: 'without smoke'},
  {from: 'mezcal', to: 'reposado-tequila', tier: 'swap', note: 'without smoke'},

  // Orange liqueurs
  {from: 'cointreau', to: 'triple-sec', tier: 'family', note: 'budget orange liqueur'},
  {from: 'triple-sec', to: 'cointreau', tier: 'family', note: 'crisper orange'},

  // Vermouth & Aperitifs
  {from: 'lillet-blanc', to: 'dry-vermouth', tier: 'swap', note: 'drier herbal profile'},
  {from: 'campari', to: 'aperol', tier: 'swap', note: 'sweeter, less bitter'},
  {from: 'aperol', to: 'campari', tier: 'swap', note: 'stronger bitterness'},

  // Sodas & Mixers (explicit lemonade <-> Sprite / 7-Up)
  {from: 'lemon-lime-soda', to: 'lemonade', tier: 'swap', note: 'similar citrus fizz'},
  {from: 'lemonade', to: 'lemon-lime-soda', tier: 'swap', note: 'similar citrus fizz'},
  {from: 'grapefruit-soda', to: 'grapefruit-juice', tier: 'swap', note: 'top with soda water'},
  {from: 'ginger-beer', to: 'ginger-ale', tier: 'family', note: 'milder ginger'},
  {from: 'ginger-ale', to: 'ginger-beer', tier: 'family', note: 'spicier ginger'},
  {from: 'prosecco', to: 'club-soda', tier: 'swap', note: 'non-alcoholic fizz'},

  // Sweeteners
  {from: 'demerara-syrup', to: 'simple-syrup', tier: 'family', note: 'lighter sweetness'},
  {from: 'honey-syrup', to: 'simple-syrup', tier: 'swap', note: 'neutral sweetness'},
  {from: 'agave-syrup', to: 'simple-syrup', tier: 'swap', note: 'neutral sweetness'},
  {from: 'maple-syrup', to: 'simple-syrup', tier: 'swap', note: 'neutral sweetness'},
  {from: 'simple-syrup', to: 'sugar', tier: 'swap', note: 'dissolve with splash of water'},
  {from: 'sugar', to: 'simple-syrup', tier: 'swap', note: 'ready-dissolved'},
  {from: 'simple-syrup', to: 'honey-syrup', tier: 'swap', note: 'floral richness'},
  {from: 'simple-syrup', to: 'agave-syrup', tier: 'swap', note: 'subtle agave note'},
  {from: 'orgeat', to: 'amaretto', tier: 'swap', note: 'sweeter almond swap'},

  // Bitters
  {from: 'peychauds-bitters', to: 'angostura-bitters', tier: 'swap', note: 'warmer spice profile'},
  {from: 'orange-bitters', to: 'angostura-bitters', tier: 'swap', note: 'aromatic swap'},

  // Citrus swaps (toggleable separately)
  {from: 'lime-juice', to: 'lemon-juice', tier: 'citrus', note: 'citrus swap'},
  {from: 'lemon-juice', to: 'lime-juice', tier: 'citrus', note: 'citrus swap'},
];

export const FAMILY_LABELS: Record<string, string> = {
  gin: 'Any gin',
  vodka: 'Vodka',
  rum: 'Any rum',
  whiskey: 'Any whiskey / bourbon / rye',
  agave: 'Any tequila / mezcal',
  brandy: 'Brandy / Cognac',
  'orange-liqueur': 'Any orange liqueur',
  'vermouth-sweet': 'Sweet vermouth',
  'vermouth-dry': 'Dry vermouth / Lillet',
  'bitter-aperitif': 'Campari / Aperol',
  'cola': 'Any cola',
  'lemon-lime-soda': 'Sprite / 7-Up / Lemonade',
  'soda-water': 'Club soda / sparkling water',
  'ginger-mixer': 'Ginger beer / ginger ale',
  'sweetener': 'Simple syrup / sugar / honey / agave',
  'sparkling-wine': 'Prosecco / Champagne / Cava',
  'coffee-liqueur': 'Coffee liqueur',
  dairy: 'Cream / half-and-half / milk',
};
