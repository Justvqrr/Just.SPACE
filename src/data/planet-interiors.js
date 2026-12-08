export const PLANET_INTERIORS = {
  mercury: {
    layers: [
      { name: 'Kabuk', radius: 1.0, color: 0x9a8b7c, temp: '-173 / 427°C', composition: 'Silikat kayalar', desc: 'İnce ve kraterli bir kabuk. Bazı yerlerde sadece 35 km kalınlığında.' },
      { name: 'Manto', radius: 0.85, color: 0x7a5a3a, temp: '~500°C', composition: 'Demir açısından zengin silikat', desc: 'Gezegen hacminin ~%85\'ini oluşturan dev demir-silikat katman.' },
      { name: 'Sıvı Çekirdek', radius: 0.55, color: 0xaa4422, temp: '~2000°C', composition: 'Sıvı demir-sülfür', desc: 'Merkür\'ün manyetik alanını üreten ince sıvı tabaka.' },
      { name: 'İç Çekirdek', radius: 0.35, color: 0xddaa44, temp: '~3000°C', composition: 'Katı demir', desc: 'Güneş Sistemi\'ndeki en büyük göreli demir çekirdeklerden biri.' },
    ],
  },
  venus: {
    layers: [
      { name: 'Kabuk', radius: 1.0, color: 0xe8c88a, temp: '464°C', composition: 'Bazaltik kayalar', desc: 'Volkanik platolarla kaplı, kalın ve sıcak.' },
      { name: 'Manto', radius: 0.85, color: 0xcc8844, temp: '1000-3000°C', composition: 'Silikat + oksit', desc: 'Aktif volkanizma ile şekillenen erimiş silikat katman.' },
      { name: 'Dış Çekirdek', radius: 0.45, color: 0xaa5522, temp: '~4000°C', composition: 'Sıvı demir-nikel', desc: 'Venüs\'ün manyetik alanı neredeyse yok.' },
      { name: 'İç Çekirdek', radius: 0.25, color: 0xddaa66, temp: '~5000°C', composition: 'Katı demir-nikel', desc: 'Dünya\'ya benzer büyüklükte.' },
    ],
  },
  earth: {
    layers: [
      { name: 'Kabuk', radius: 1.0, color: 0x4a8acc, temp: '20°C (ort.)', composition: 'Silikat, okyanus, kıtalar', desc: 'Okyanuslar ve kıtalar. 5-70 km arası kalınlık.' },
      { name: 'Üst Manto', radius: 0.88, color: 0xcc6633, temp: '500-1500°C', composition: 'Silikat mineraller', desc: 'Tektonik plakaların üzerinde yüzdüğü yarı-sıvı tabaka.' },
      { name: 'Alt Manto', radius: 0.65, color: 0xaa4422, temp: '1500-3700°C', composition: 'Yüksek basınçlı silikat', desc: 'Konveksiyon akımlarıyla volkanizmayı besleyen derin katman.' },
      { name: 'Dış Çekirdek', radius: 0.42, color: 0xff8833, temp: '4400-6000°C', composition: 'Sıvı demir-nikel', desc: 'Dünya\'nın manyetik alanını üreten akışkan demir okyanusu.' },
      { name: 'İç Çekirdek', radius: 0.22, color: 0xffee66, temp: '5400°C', composition: 'Katı demir-nikel', desc: 'Aşırı basınç altında katılaşmış demir küre.' },
    ],
  },
  mars: {
    layers: [
      { name: 'Kabuk', radius: 1.0, color: 0xc5553b, temp: '-65°C (ort.)', composition: 'Demir oksit, bazalt', desc: 'Kızıl rengini demir oksitten alır. Kalınlık 10-50 km.' },
      { name: 'Manto', radius: 0.85, color: 0x9a4422, temp: '~1500°C', composition: 'Silikat + demir', desc: 'Sismik verilere göre Dünya\'nınkinden daha yavaş konveksiyon.' },
      { name: 'Çekirdek', radius: 0.5, color: 0xcc6633, temp: '~2000°C', composition: 'Sıvı demir-sülfür', desc: 'Küçük ve sıvı. Mars\'ın manyetik alanı yok olmuş.' },
    ],
  },
  jupiter: {
    layers: [
      { name: 'Atmosfer', radius: 1.0, color: 0xd4a373, temp: '-110°C', composition: 'Hidrojen, helyum, amonyak', desc: 'Dev gaz örtüsü. Bantlar farklı hızlarda akar.' },
      { name: 'Sıvı Hidrojen', radius: 0.82, color: 0xb8895a, temp: '~5000°C', composition: 'Sıvı moleküler hidrojen', desc: 'Yüzeyin altında basınç altında sıvılaşan hidrojen.' },
      { name: 'Metalik Hidrojen', radius: 0.5, color: 0x886644, temp: '~10000°C', composition: 'Metalik hidrojen', desc: 'Aşırı basınç altında metal gibi davranan hidrojen. Manyetik alanı üretir.' },
      { name: 'Kayalık Çekirdek', radius: 0.15, color: 0xffdd88, temp: '~24000°C', composition: 'Kaya + buz', desc: 'Dünya\'nın 10-20 katı kütleye sahip erimiş çekirdek.' },
    ],
  },
  saturn: {
    layers: [
      { name: 'Atmosfer', radius: 1.0, color: 0xe0c68a, temp: '-140°C', composition: 'Hidrojen, helyum', desc: 'Bantlı ve soluk sarı-kahverengi görünüm.' },
      { name: 'Sıvı Hidrojen', radius: 0.82, color: 0xc9aa70, temp: '~4000°C', composition: 'Sıvı moleküler hidrojen', desc: 'Jüpiter\'den daha az metalik hidrojen.' },
      { name: 'Metalik Hidrojen', radius: 0.45, color: 0x997744, temp: '~8000°C', composition: 'Metalik hidrojen', desc: 'Daha ince metalik katman, güçlü manyetik alan.' },
      { name: 'Kayalık Çekirdek', radius: 0.12, color: 0xffcc77, temp: '~15000°C', composition: 'Kaya + buz', desc: 'Jüpiter\'inkinden biraz daha büyük çekirdek.' },
    ],
  },
  uranus: {
    layers: [
      { name: 'Atmosfer', radius: 1.0, color: 0xa8e0e8, temp: '-195°C', composition: 'Hidrojen, helyum, metan', desc: 'Metan mavi-yeşil rengi verir.' },
      { name: 'Buz Manto', radius: 0.75, color: 0x77aacc, temp: '~2000°C', composition: 'Su, amonyak, metan buzu', desc: 'Sıcak ve yoğun bir "buz" tabakası — aslında sıvı.' },
      { name: 'Kayalık Çekirdek', radius: 0.35, color: 0x99ccdd, temp: '~5000°C', composition: 'Kaya + buz', desc: 'Dünya büyüklüğünde kayalık çekirdek.' },
    ],
  },
  neptune: {
    layers: [
      { name: 'Atmosfer', radius: 1.0, color: 0x3a5fd0, temp: '-200°C', composition: 'Hidrojen, helyum, metan', desc: 'En hızlı rüzgarlar: 2100 km/sa.' },
      { name: 'Buz Manto', radius: 0.78, color: 0x2a4a99, temp: '~2000°C', composition: 'Su, amonyak, metan buzu', desc: 'Süper-iyonik su buzu içerir.' },
      { name: 'Kayalık Çekirdek', radius: 0.38, color: 0x5577aa, temp: '~5000°C', composition: 'Kaya + buz', desc: 'Dünya\'dan biraz daha büyük.' },
    ],
  },
  ceres: {
    layers: [
      { name: 'Kabuk', radius: 1.0, color: 0x777777, temp: '-105°C', composition: 'Buz + silikat', desc: 'Su buzu ve tuz bakımından zengin yüzey.' },
      { name: 'Manto', radius: 0.7, color: 0x555555, temp: '-50°C', composition: 'Buzlu manto', desc: 'Muhtemelen sıvı su tabakası içerir.' },
      { name: 'Çekirdek', radius: 0.4, color: 0x999988, temp: '~0°C', composition: 'Kaya', desc: 'Küçük kayalık çekirdek.' },
    ],
  },
  pluto: {
    layers: [
      { name: 'Kabuk', radius: 1.0, color: 0xbb9988, temp: '-230°C', composition: 'Nitrojen, metan buzu', desc: 'Kalp şeklinde nitrojen buzulu (Sputnik Planitia).' },
      { name: 'Buz Manto', radius: 0.8, color: 0x997766, temp: '-150°C', composition: 'Su buzu', desc: 'Kalın su buzu manto.' },
      { name: 'Kayalık Çekirdek', radius: 0.5, color: 0x665544, temp: '~500°C', composition: 'Kaya + demir', desc: 'Gezegen büyüklüğünün %70\'i çekirdek.' },
    ],
  },
  haumea: {
    layers: [
      { name: 'Buz Kabuk', radius: 1.0, color: 0xdddddd, temp: '-240°C', composition: 'Su buzu', desc: 'Kristal su buzu ile kaplı parlak yüzey.' },
      { name: 'Kayalık İç', radius: 0.75, color: 0x887766, temp: '-100°C', composition: 'Kaya', desc: 'Büyük kayalık çekirdek.' },
    ],
  },
  makemake: {
    layers: [
      { name: 'Kabuk', radius: 1.0, color: 0xcc7766, temp: '-240°C', composition: 'Metan, etan buzu', desc: 'Kızıl-kahverengi metan buzu kabuğu.' },
      { name: 'Kayalık İç', radius: 0.7, color: 0x886655, temp: '-100°C', composition: 'Kaya', desc: 'Küçük kayalık çekirdek.' },
    ],
  },
  eris: {
    layers: [
      { name: 'Buz Kabuk', radius: 1.0, color: 0xeeeeff, temp: '-243°C', composition: 'Nitrojen, metan buzu', desc: 'Parlak ve buzlu yüzey.' },
      { name: 'Kayalık İç', radius: 0.75, color: 0xaa9988, temp: '-50°C', composition: 'Kaya', desc: 'Plüton\'dan biraz daha büyük çekirdek.' },
    ],
  },
};
