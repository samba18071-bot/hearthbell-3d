import type { ChapterId, StoryLine, StorySpeakerId } from './types.ts';

export interface StorySpeaker {
  id: StorySpeakerId;
  name: string;
  role: string;
  badge: string;
  accent: string;
}

export const STORY_SPEAKERS: Record<StorySpeakerId, StorySpeaker> = {
  narrator: {
    id: 'narrator',
    name: 'Chronicle',
    role: 'Christmas Eve',
    badge: '✦',
    accent: '#ffe59e',
  },
  pip: {
    id: 'pip',
    name: 'Pip',
    role: 'Apprentice Bellkeeper',
    badge: 'P',
    accent: '#ff8e72',
  },
  bram: {
    id: 'bram',
    name: 'Old Bram',
    role: 'Village Clockmaker',
    badge: 'B',
    accent: '#f6c25b',
  },
  maren: {
    id: 'maren',
    name: 'Baker Maren',
    role: 'Candlewick Bakery',
    badge: 'M',
    accent: '#ffb870',
  },
  nora: {
    id: 'nora',
    name: 'Nora',
    role: 'Caroler Leader',
    badge: 'N',
    accent: '#7eeec0',
  },
};

export interface CottageLore {
  name: string;
  owner: string;
  line?: string;
}

export const COTTAGE_LORE: Record<string, CottageLore> = {
  c_sw_bakery: {
    name: 'Gingerbread Bakery',
    owner: 'Baker Maren',
    line: 'The ovens are warm again — smell that cinnamon drifting into the snow!',
  },
  c_se_watch: {
    name: "Bram's Watchhouse",
    owner: 'Old Bram',
    line: 'Ah, my gears stopped shivering! Thank you, little bellkeeper.',
  },
  c_w_bookshop: {
    name: 'Lantern Bookshop',
    owner: 'Iris',
    line: 'The carol pages are glowing bright enough to read by windowlight!',
  },
  c_nw_toymaker: {
    name: "Otto's Toy Workshop",
    owner: 'Toymaker Otto',
    line: 'Music boxes all along the shelf just started humming on their own!',
  },
  c_ne_caroler: {
    name: "Caroler's Cottage",
    owner: 'Nora',
    line: 'We can hear your handbell through the frost — keep that rhythm shining!',
  },
  c_e_boathouse: {
    name: 'Pondside Boathouse',
    owner: 'Erik',
    line: 'Golden reflections across the ice! Watch your step on the slippery pond.',
  },
  c_s_inn: {
    name: 'The Hearth Inn',
    owner: 'Greta',
    line: 'Come warm your hands whenever you like — every room glows for travelers.',
  },
  c_n_rectory: {
    name: 'Belfry Rectory',
    owner: 'Parson Hale',
    line: 'The hill path is lit. Climb the thermal updraft beside the tower!',
  },
  c_w_chalet: {
    name: 'Pine Weaver Chalet',
    owner: 'Freya',
    line: 'Even way out on the west ridge, your carol broke right through the hush!',
  },
  c_nw_candler: {
    name: "Candler's Corner",
    owner: 'Tove',
    line: 'My tallow candles caught the chord — the whole northwest lane is awake!',
  },
  c_se_lighthouse: {
    name: 'Pond Lantern House',
    owner: 'Soren',
    line: 'The east beacon shines again. The valley remembers its song!',
  },
  c_s_gatehouse: {
    name: 'South Gatehouse',
    owner: 'Warden Emil',
    line: 'The village gate lanterns blaze bright for anyone still traveling home.',
  },
  c_ne_observatory: {
    name: 'Starspire Observatory',
    owner: 'Astrid',
    line: 'Look up, Pip — the aurora ribbons are brightening with every single hearth!',
  },
  c_w_choirhouse: {
    name: 'West Choirhouse',
    owner: 'The Choir',
    line: 'Every voice on the ridge is singing in harmony with your brass bell now!',
  },
};

export interface ChapterStory {
  actLabel: string;
  chapterTitle: string;
  clockTime: string;
  intro: StoryLine[];
  outro: StoryLine[];
  questHearths: string;
  questBells: string;
  questComplete: string;
  beats: {
    firstHearth?: StoryLine;
    halfway?: StoryLine;
    allHearths?: StoryLine;
    firstBell?: StoryLine;
    secondBell?: StoryLine;
    firstSquall?: StoryLine;
    lowWarmth?: StoryLine;
    finalMinute?: StoryLine;
    peacefulWelcome?: StoryLine;
  };
}

export const CHAPTER_ORDER: ChapterId[] = ['candlewick', 'belfry', 'starspire', 'yule'];

export const CHAPTER_STORY: Record<ChapterId, ChapterStory> = {
  candlewick: {
    actLabel: 'Chapter I · Act I',
    chapterTitle: 'The First Ember',
    clockTime: '11:50 PM',
    intro: [
      {
        speaker: 'narrator',
        text: 'Ten minutes before midnight on Christmas Eve, the Long Hush crept down from the peaks and quenched every hearth in Hearthbell Hollow.',
        cameraShot: 'panorama',
      },
      {
        speaker: 'bram',
        text: 'Pip! Your storm lantern holds the last warm ember. Ring your brass handbell on the carol beat to wake the cottages of Candlewick Lane.',
        cameraShot: 'pip',
      },
      {
        speaker: 'pip',
        text: 'Once their chimneys glow, I can ride the warm updrafts across the roofs and toll the Midnight Belfry before twelve!',
        cameraShot: 'belfry',
      },
    ],
    outro: [
      {
        speaker: 'bram',
        text: 'The Midnight Belfry sings across Town Square! Listen — wait… why are the outer ridge cottages still silent in the wind?',
      },
      {
        speaker: 'maren',
        text: 'The Hush retreated past the arches toward the Market and Pond Chapel. One bell alone will not carry that far tonight.',
      },
    ],
    questHearths: 'Wake Candlewick Lane hearths',
    questBells: 'Ride the hill & toll the Midnight Belfry',
    questComplete: 'Candlewick Lane glows bright!',
    beats: {
      firstHearth: {
        speaker: 'pip',
        text: 'It worked! Warm updrafts rise from lit chimneys — hold Space in midair to glide over the roofs!',
      },
      halfway: {
        speaker: 'maren',
        text: 'Half the lane is glowing! Keep chaining rings on the beat to widen your golden wave.',
      },
      allHearths: {
        speaker: 'bram',
        text: 'Every window in Candlewick Lane shines! Head north up the stone ramp and toll the Midnight Belfry!',
      },
      firstSquall: {
        speaker: 'pip',
        text: 'Take that, chilly gust! Ringing near a Frost Squall bursts it straight into silver snow.',
      },
      lowWarmth: {
        speaker: 'bram',
        text: 'Your lantern is flickering, Pip! Awaken a nearby hearth or step into a golden chimney updraft to warm up.',
      },
      finalMinute: {
        speaker: 'narrator',
        text: 'One minute left before the midnight chime falls silent across the valley.',
      },
    },
  },

  belfry: {
    actLabel: 'Chapter II · Act II',
    chapterTitle: 'Voices Across the Snow',
    clockTime: '11:54 PM',
    intro: [
      {
        speaker: 'maren',
        text: 'Candlewick Lane is safe, Pip, yet the Market Arch on the west road and the outer chalets have gone frost-blue.',
        cameraShot: 'market',
      },
      {
        speaker: 'bram',
        text: 'The Long Hush is growing bolder. Awaken all eleven cottages and toll both the Market Arch and the Midnight Belfry in answer!',
        cameraShot: 'belfry',
      },
      {
        speaker: 'pip',
        text: 'Two bells answering across the snow… hold onto your wreaths, everyone. I will link the whole lane in chorus!',
        cameraShot: 'pip',
      },
    ],
    outro: [
      {
        speaker: 'nora',
        text: 'Hear that chord echoing off the peaks? Two great bells answered as one — the aurora just spilled emerald across the whole sky!',
      },
      {
        speaker: 'bram',
        text: 'Yet the Hush is gathering above the pond for one final blizzard. Three bells together must crown the Grand Star at midnight.',
      },
    ],
    questHearths: 'Awaken the outer chalets & hearths',
    questBells: 'Toll the Market Arch & Midnight Belfry',
    questComplete: 'Two bells ring across the valley!',
    beats: {
      firstHearth: {
        speaker: 'pip',
        text: 'Another cottage home is glowing! Let us reach the west chalets and the Market Arch next.',
      },
      halfway: {
        speaker: 'nora',
        text: 'The village carol is swelling louder! Chain three rings for Chorus Overdrive.',
      },
      allHearths: {
        speaker: 'bram',
        text: 'All eleven hearths burn bright! Now harmonize the Market Arch and the Midnight Belfry.',
      },
      firstBell: {
        speaker: 'nora',
        text: 'One great bell calls across the snow! One more tower waits to answer the chord.',
      },
      lowWarmth: {
        speaker: 'maren',
        text: 'Hold tight to your warmth, Pip — glide through a golden chimney column or dispel a squall!',
      },
      finalMinute: {
        speaker: 'narrator',
        text: 'One minute remains before the valley clock strikes twelve!',
      },
    },
  },

  starspire: {
    actLabel: 'Chapter III · Act III',
    chapterTitle: 'The Midnight Chorus',
    clockTime: '11:57 PM',
    intro: [
      {
        speaker: 'narrator',
        text: 'Three minutes to midnight. The Long Hush gathers a swirling blizzard around Hearthbell Hollow, trying one last time to dim the Grand Tree.',
        cameraShot: 'aurora',
      },
      {
        speaker: 'bram',
        text: 'All fourteen cottages, the Market Arch, the Pond Chapel, and the Midnight Belfry must sing together to wake the Bethlehem Star.',
        cameraShot: 'pond',
      },
      {
        speaker: 'pip',
        text: 'No winter storm can hush a town that sings together. Light the final hearths — let us bring Christmas morning home!',
        cameraShot: 'pip',
      },
    ],
    outro: [
      {
        speaker: 'narrator',
        text: 'As the third great bell answered across the valley, the Long Hush unraveled into gentle falling snow. The Bethlehem Star blazed gold, and every window in Hearthbell Hollow shone home.',
      },
      {
        speaker: 'pip',
        text: 'Every hearth is warm, every bell is singing. Merry Christmas, Hearthbell Hollow.',
      },
    ],
    questHearths: 'Awaken all 14 village hearths',
    questBells: 'Unite all 3 Great Bells in chorus',
    questComplete: 'Christmas morning shines bright!',
    beats: {
      firstHearth: {
        speaker: 'bram',
        text: 'Even in the blizzard, the first ember holds! Keep gliding between the rooftops.',
      },
      halfway: {
        speaker: 'nora',
        text: 'Half the village shines! Look at the spiral lights climbing the Grand Evergreen Tree.',
      },
      allHearths: {
        speaker: 'pip',
        text: 'Every single hearth is awake! Now toll all three Great Bells to crown the Star!',
      },
      firstBell: {
        speaker: 'nora',
        text: 'First great bell rang clear! Two bells left to finish the Midnight Chorus.',
      },
      secondBell: {
        speaker: 'bram',
        text: 'Two bells sing as one — the final bell will shatter the Long Hush for good!',
      },
      lowWarmth: {
        speaker: 'maren',
        text: 'The gale is biting cold! Burst a frost squall or warm yourself in any chimney updraft.',
      },
      finalMinute: {
        speaker: 'narrator',
        text: 'Final minute! Toll the remaining bells before the clock strikes twelve.',
      },
    },
  },

  yule: {
    actLabel: 'Epilogue · Free-Roam',
    chapterTitle: 'Christmas Morning Glow',
    clockTime: '12:00 AM',
    intro: [
      {
        speaker: 'narrator',
        text: 'The Long Hush is gone, and every window across Hearthbell Hollow glows warmly beneath a calm emerald aurora.',
        cameraShot: 'panorama',
      },
      {
        speaker: 'pip',
        text: 'Take all the time you like — skate across the frozen pond, glide between roofs, and ring any bell to launch fireworks!',
        cameraShot: 'pip',
      },
    ],
    outro: [],
    questHearths: 'Wander freely under the aurora',
    questBells: 'Ring bells near the tree for fireworks',
    questComplete: 'Merry Christmas, Hearthbell Hollow!',
    beats: {
      peacefulWelcome: {
        speaker: 'pip',
        text: 'Welcome back to Peaceful Yule — ring the bell near the Grand Tree to send sky lanterns soaring!',
      },
    },
  },
};
