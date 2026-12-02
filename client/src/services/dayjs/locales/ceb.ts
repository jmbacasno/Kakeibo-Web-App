import dayjs from 'dayjs';

const cebLocale: ILocale = {
  name: 'ceb',
  weekdays: 'Dominggo_Lunes_Martes_Miyerkules_Huwebes_Biyernes_Sabado'.split('_'),
  weekdaysShort: 'Dom_Lun_Mar_Miy_Huw_Biy_Sab'.split('_'),
  weekdaysMin: 'Do_Lu_Ma_Mi_Hu_Bi_Sa'.split('_'),
  months:
    'Enero_Pebrero_Marso_Abril_Mayo_Hunyo_Hulyo_Agosto_Septiyembre_Oktubre_Nobiyembre_Disyembre'.split(
      '_'
    ),
  monthsShort: 'Ene_Peb_Mar_Abr_May_Hun_Hul_Ago_Sep_Okt_Nob_Dis'.split('_'),
  ordinal: (n: number) => `${n}`,
  weekStart: 0,
  formats: {
    LT: 'HH:mm',
    LTS: 'HH:mm:ss',
    L: 'MM/DD/YYYY',
    LL: 'MMMM D, YYYY',
    LLL: 'MMMM D, YYYY HH:mm',
    LLLL: 'dddd, MMMM D, YYYY HH:mm',
  },
  relativeTime: {
    future: 'sa %s',
    past: '%s ang nilabay',
    s: 'pipila ka segundo',
    m: 'usa ka minuto',
    mm: '%d ka minuto',
    h: 'usa ka oras',
    hh: '%d ka oras',
    d: 'usa ka adlaw',
    dd: '%d ka adlaw',
    M: 'usa ka bulan',
    MM: '%d ka bulan',
    y: 'usa ka tuig',
    yy: '%d ka tuig',
  },
};

dayjs.locale(cebLocale, undefined, true);

export default cebLocale;
