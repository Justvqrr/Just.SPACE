export const PLANETS = [
  {
    id: 'mercury', name: 'MERKÜR', subtitle: 'İç Gezegen I',
    color: 0x9a8b7c, size: 2440,
    a: 0.387, e: 0.2056, i: 7.005, om: 48.331, w: 29.124, M0: 174.796,
    period: 87.969, rotation: 1407.6, mass: 0.055, temp: 167,
    desc: 'Güneş Sistemi\'nin en küçük ve en hızlı gezegeni. Atmosferi neredeyse yok, bu yüzden gündüz 430°C, gece -180°C.',
  },
  {
    id: 'venus', name: 'VENÜS', subtitle: 'İç Gezegen II',
    color: 0xe8c88a, size: 6052,
    a: 0.723, e: 0.0068, i: 3.395, om: 76.680, w: 54.884, M0: 50.115,
    period: 224.701, rotation: -5832.5, mass: 0.815, temp: 464,
    desc: 'En sıcak gezegen. Yoğun CO₂ atmosferi sera etkisiyle yüzeyi eritir. Ters yönde döner — Güneş batıdan doğar.',
  },
  {
    id: 'earth', name: 'DÜNYA', subtitle: 'Yaşam Gezegeni',
    color: 0x2a7acc, size: 6371,
    a: 1.000, e: 0.0167, i: 0.000, om: -11.260, w: 114.208, M0: 358.617,
    period: 365.256, rotation: 23.934, mass: 1.0, temp: 15,
    desc: 'Bilinen tek yaşam barındıran gezegen. Yüzeyinin %71\'i su, manyetik alanı Güneş rüzgarına karşı kalkan görevi görür.',
  },
  {
    id: 'mars', name: 'MARS', subtitle: 'Kızıl Gezegen',
    color: 0xc5553b, size: 3390,
    a: 1.524, e: 0.0934, i: 1.850, om: 49.558, w: 286.502, M0: 19.373,
    period: 686.980, rotation: 24.623, mass: 0.107, temp: -65,
    desc: 'Demir oksit yüzünden kızıl. Olympus Mons en yüksek volkan (22 km). İki küçük uydusu var: Phobos ve Deimos.',
  },
  {
    id: 'jupiter', name: 'JÜPİTER', subtitle: 'Gaz Devi',
    color: 0xd4a373, size: 69911,
    a: 5.203, e: 0.0484, i: 1.304, om: 100.464, w: 273.867, M0: 20.020,
    period: 4332.589, rotation: 9.925, mass: 317.8, temp: -110,
    desc: 'Diğer tüm gezegenlerin toplamından 2.5 kat ağır. Büyük Kırmızı Leke 350+ yıllık bir fırtına. 95 uydusu var.',
  },
  {
    id: 'saturn', name: 'SATÜRN', subtitle: 'Halkalı Gezegen',
    color: 0xe0c68a, size: 58232,
    a: 9.537, e: 0.0539, i: 2.485, om: 113.665, w: 339.392, M0: 317.020,
    period: 10759.22, rotation: 10.656, mass: 95.2, temp: -140,
    desc: 'Halkaları buz ve kaya parçalarından. Cassini bölmesi en ünlü boşluk. Yoğunluğu sudan az — dev bir küvete koysan yüzerdi.',
  },
  {
    id: 'uranus', name: 'URANÜS', subtitle: 'Yan Yatmış',
    color: 0xa8e0e8, size: 25362,
    a: 19.189, e: 0.0473, i: 0.773, om: 74.006, w: 96.999, M0: 142.238,
    period: 30685.4, rotation: -17.24, mass: 14.5, temp: -195,
    desc: '98° eksen eğikliği ile yan yatmış döner — mevsimleri 21 yıl sürer. Metan yüzünden mavi-yeşil.',
  },
  {
    id: 'neptune', name: 'NEPTÜN', subtitle: 'Buz Devi',
    color: 0x3a5fd0, size: 24622,
    a: 30.070, e: 0.0086, i: 1.770, om: 131.784, w: 276.336, M0: 256.228,
    period: 60190, rotation: 16.11, mass: 17.1, temp: -200,
    desc: 'En uzak gezegen. Rüzgarları 2100 km/s\'e ulaşır. 1846\'da matematikle keşfedildi.',
  },
];

export const DWARF_PLANETS = [
  {
    id: 'ceres', name: 'CERES', subtitle: 'Asteroit Kuşağı Cücesi',
    color: 0x777777, size: 473,
    a: 2.767, e: 0.0758, i: 10.594, om: 80.305, w: 73.597, M0: 95.989,
    period: 1681.634, rotation: 9.074, mass: 0.00016, temp: -105,
    desc: 'Asteroit kuşağındaki en büyük cisim. Su buzu içerdiği bilinen tek cüce gezegen.',
  },
  {
    id: 'pluto', name: 'PLÜTON', subtitle: 'Kuiper Cücesi',
    color: 0xbb9988, size: 1188,
    a: 39.482, e: 0.2488, i: 17.16, om: 110.299, w: 113.834, M0: 14.53,
    period: 90560, rotation: -153.29, mass: 0.0022, temp: -225,
    desc: '2006\'da cüce gezegen sınıfına alındı. Yüzeyinde dev bir kalp şeklinde nitrojen buzulu var (Sputnik Planitia).',
  },
  {
    id: 'haumea', name: 'HAUMEA', subtitle: 'Kuiper Cücesi',
    color: 0xdddddd, size: 780,
    a: 43.13, e: 0.191, i: 28.19, om: 121.9, w: 239.0, M0: 209.07,
    period: 103660, rotation: 3.92, mass: 0.00066, temp: -240,
    desc: 'Şekli yumurta gibi, sadece 4 saatte döner — bu yüzden ekvatoru şişkin.',
  },
  {
    id: 'makemake', name: 'MAKEMAKE', subtitle: 'Kuiper Cücesi',
    color: 0xcc7766, size: 715,
    a: 45.79, e: 0.159, i: 29.0, om: 79.62, w: 294.83, M0: 152.0,
    period: 112897, rotation: 22.83, mass: 0.00052, temp: -240,
    desc: 'Kuiper kuşağının en parlak ikinci cismi. Metan buzuyla kaplı yüzeyi kızıl-kahverengi görünür.',
  },
  {
    id: 'eris', name: 'ERIS', subtitle: 'Dağınık Disk Cücesi',
    color: 0xeeeeff, size: 1163,
    a: 67.78, e: 0.436, i: 44.04, om: 35.95, w: 151.64, M0: 204.16,
    period: 203830, rotation: 25.9, mass: 0.0028, temp: -243,
    desc: 'Kütlesi Plüton\'dan fazla. Keşfi Plüton\'un gezegen statüsünü kaybetmesine yol açtı.',
  },
];

export const ASTEROID_BELT = {
  innerRadius: 2.2,
  outerRadius: 3.3,
  thickness: 0.5,
};

export const KUIPER_BELT = {
  innerRadius: 30,
  outerRadius: 50,
  thickness: 5,
};

export const SATELLITE_DATA = {};
