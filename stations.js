/* بيانات المحطات — مصدرها Radio Browser API (radio-browser.info)، محطات مصر ببث HTTPS شغّال */
window.STATIONS = [
  { id:"nogoum",        name:"نجوم إف إم",            sub:"Nogoum FM",            cat:"music",     url:"https://stream.zeno.fm/qb1zvsykm98uv", logo:"logos/nogoum.png", bitrate:128 },
  { id:"nogoum-cairo",  name:"نجوم القاهرة",          sub:"Nogoum Cairo FM",      cat:"music",     url:"https://stream.zeno.fm/z803g250uchvv", logo:"logos/nogoum-cairo.png", bitrate:128 },
  { id:"mixfm",         name:"ميكس إف إم ٨٧.٨",       sub:"Mix FM 87.8",          cat:"music",     url:"https://stream-29.zeno.fm/na3vpvn10qruv", logo:"logos/mixfm.png", bitrate:128 },
  { id:"hits",          name:"راديو هيتس ٨٨.٢",       sub:"Radio Hits 88.2 Cairo",cat:"music",     url:"https://radiohits882.radioca.st/stream", logo:"", bitrate:128 },
  { id:"9090",          name:"راديو ٩٠٩٠",            sub:"Radio 9090",           cat:"music",     url:"https://9090streaming.mobtada.com/9090FMEGYPT", logo:"logos/9090.png", bitrate:64 },
  { id:"sotak",         name:"راديو صوتك",            sub:"Radio Sotak",          cat:"music",     url:"https://radio.radiosotak.com/sotak_128", logo:"logos/sotak.png", bitrate:128 },
  { id:"egonair",       name:"إيجونير",               sub:"Egonair",              cat:"music",     url:"https://radio.socialgenix.com/8004/stream", logo:"logos/egonair.png", bitrate:96 },
  { id:"gowaya",        name:"راديو جوّايا",          sub:"Gowaya Radio",         cat:"music",     url:"https://radio.gowayaband.com/live.mp3", logo:"logos/gowaya.png", bitrate:0 },
  { id:"wayak",         name:"راديو وياك",            sub:"Radio Wayak",          cat:"music",     url:"https://work.radiowayak.org/listen/live/live.mp3", logo:"logos/wayak.png", bitrate:32 },
  { id:"90s",           name:"تسعينات إف إم",         sub:"90s FM",               cat:"music",     url:"https://eu1.fastcast4u.com/proxy/prontofm?mp=/1", logo:"logos/90s.png", bitrate:128 },
  { id:"rebel",         name:"ريبيل راديو",           sub:"Rebel Radio Online",   cat:"music",     url:"https://azuracast-nuremberg.myautodj.com/listen/station_660_1777579648/radio.mp3", logo:"logos/rebel.png", bitrate:256 },
  { id:"arabmix256",    name:"عرب ميكس ٢٥٦",          sub:"Arab Mix 256",         cat:"music",     url:"https://stream.zeno.fm/wvqgc9kb1d0uv", logo:"logos/arabmix256.png", bitrate:128 },
  { id:"arabdrama",     name:"عرب ميكس دراما",        sub:"Arab Mix Drama",       cat:"drama",     url:"https://stream.zeno.fm/egynebf171zuv.acc", logo:"logos/arabdrama.png", bitrate:128 },
  { id:"arabdrama256",  name:"عرب ميكس دراما ٢٥٦",    sub:"Arab Mix Drama 256",   cat:"drama",     url:"https://stream.zeno.fm/opiql9xeo7etv", logo:"logos/arabdrama256.png", bitrate:128 },
  { id:"omkalthom",     name:"أم كلثوم",              sub:"Om Kalthom",           cat:"classics",  url:"https://stream.zeno.fm/zsgrfxg71s8uv", logo:"logos/omkalthom.png", bitrate:128 },
  { id:"amrdiab",       name:"عمرو دياب",             sub:"Amr Diab Radio",       cat:"classics",  url:"https://stream-40.zeno.fm/xa4yhh4k838uv", logo:"", bitrate:128 },
  { id:"diabfm",        name:"دياب إف إم",            sub:"Diab FM",              cat:"classics",  url:"https://stream-34.zeno.fm/rf64mx02qa0uv", logo:"", bitrate:128 },
  { id:"elissafm",      name:"إليسا إف إم",           sub:"Elissa FM",            cat:"classics",  url:"https://stream.zeno.fm/v7n499m8ckhvv", logo:"", bitrate:128 },
  { id:"quran",         name:"إذاعة القرآن الكريم",   sub:"Holy Quran Radio",     cat:"quran",     url:"https://qurango.net/radio/radio_quran", logo:"", bitrate:128 },
  { id:"afasy",         name:"مشاري العفاسي",         sub:"Mishary Alafasy",      cat:"quran",     url:"https://qurango.net/radio/mishary_alafasi", logo:"", bitrate:128 },
  { id:"dosari",        name:"ياسر الدوسري",          sub:"Yasser Al-Dosari",     cat:"quran",     url:"https://qurango.net/radio/yasser_aldosari", logo:"", bitrate:128 },
  { id:"ismail",        name:"مصطفى إسماعيل",         sub:"Mustafa Ismail",       cat:"quran",     url:"https://qurango.net/radio/mustafa_ismail", logo:"", bitrate:128 },
  { id:"hussary",       name:"محمود خليل الحصري",     sub:"Al-Hussary",           cat:"quran",     url:"https://qurango.net/radio/mahmoud_khalil_alhussary", logo:"", bitrate:128 },
  { id:"sofi",          name:"عبدالرشيد صوفي",        sub:"Abdulrasheed Soufi",   cat:"quran",     url:"https://qurango.net/radio/abdulrasheed_soufi_assosi.mp3", logo:"", bitrate:128 },
  { id:"tabeb",         name:"راديو طبيب",            sub:"Tabeb Radio",          cat:"community", url:"https://stream.zeno.fm/z6exeh5qc0hvv", logo:"", bitrate:128 },
  { id:"betary",        name:"راديو هواها بيطري",     sub:"Hawaha Betary",        cat:"community", url:"https://s44.myradiostream.com/9204/listen.mp3", logo:"logos/betary.png", bitrate:96 }
];

window.CATEGORIES = [
  { id:"all",       label:"كل المحطات" },
  { id:"music",     label:"أغاني وموسيقى" },
  { id:"classics",  label:"كلاسيكيات ونجوم" },
  { id:"quran",     label:"قرآن وترتيل" },
  { id:"drama",     label:"دراما ومسلسلات" },
  { id:"community", label:"مجتمع وصحة" }
];
