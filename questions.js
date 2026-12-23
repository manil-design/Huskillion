/* Prompt bank. Public API: window.DawgQuestions
   Row: [id, category, prompt, hint, [10, 15, 30, 60, 85, 100]]. "Name|alias|alias" */
(() => {
  'use strict';
  const TIERS = [10, 15, 30, 60, 85, 100];
  const RAW = [
    ['bldg', 'Campus', 'Name a UW Seattle building.', 'Think past the postcard ones.', [
      'Suzzallo Library|suzzallo|suz,HUB|husky union building,Kane Hall|kane|kne,Odegaard Library|odegaard|ode,Allen Center|cse|paul allen center',
      'Gerberding Hall|gerberding|ger,Red Square Garage|central plaza garage,Drumheller Fountain|frosh pond,Meany Hall|meany,Bagley Hall|bagley|bag',
      'Mary Gates Hall|mgh|mary gates,Smith Hall|smi,Savery Hall|savery|sav,Guggenheim Hall|guggenheim|gug,Sieg Hall|sieg,Johnson Hall|johnson|jhn',
      'Loew Hall|loew|low,More Hall|more|mor,Gowen Hall|gowen|gwn,Thomson Hall|thomson|tho,Denny Hall|denny|den',
      'Anderson Hall|anderson,Winkenwerder Hall|winkenwerder|wfs,Roberts Hall|roberts,Wilcox Hall|wilcox,Mueller Hall|mueller|mue',
      'Lewis Hall|lewis,Clark Hall|clark,Communications Building|cmu,Hutchinson Hall|hutch hall,Atmospheric Sciences Building|atg']],
    ['ave', 'The Ave', 'Name a place to eat or drink in the U District.', 'Your third stop, not your first.', [
      "Starbucks|sbux,Chipotle,Thai Tom,Aladdin Gyro-Cery|aladdins|aladdin,Big Time Brewery|big time",
      "Dick's|dicks drive in,Husky Den,Panda Express|panda,Subway,McDonald's|mcds",
      "Cafe Allegro|allegro,Sweet Alchemy,Shultzy's|shultzys,Cafe On The Ave,Agua Verde",
      "Samir's Mediterranean Grill|samirs,Morsel,Xi'an Noodles|xian noodles,Thanh Vi,Off The Rez",
      "Bulldog News,Cafe Solstice|solstice,Memo's|memos,Ugly Mug,College Inn Pub|college inn",
      "Mee Sum Pastry|mee sum,Schultzy's Annex,Flowers Bar|flowers,Chi Mac,Portage Bay Cafe|portage bay"]],
    ['study', 'Study spots', 'Name a place students study at UW.', 'Somewhere with an outlet.', [
      'Suzzallo Reading Room|suzzallo|reading room,Odegaard|ode,HUB|husky union building,Allen Library|allen,Their Dorm|dorm',
      "Starbucks,Red Square,The Quad|quad,Library|the library,Home|bedroom",
      'Research Commons|rc,Mary Gates Hall|mgh,CSE Atrium|allen center atrium,Foster Library|foster,Engineering Library|eng library',
      'East Asia Library|gowen library,Health Sciences Library|hsl,Art Library,Music Library,Parnassus Cafe|parnassus',
      'Math Research Library|math library,Drama Library,Suzzallo Cafe,Husky Union Lyceum|lyceum,Instructional Center|ic',
      'Allen Center Breakout Room|breakout room,Intellectual House|ethnic cultural center,Grieg Garden,Burke Museum Cafe,Sylvan Grove Theater|sylvan grove']],
    ['hfs', 'Living and eating', 'Name a UW residence hall or campus eatery.', 'West, north, or somewhere quieter.', [
      'Lander Hall|lander,Alder Hall|alder,McMahon Hall|mcmahon,Local Point,Husky Den',
      'Haggett Hall|haggett,The 8|the eight,Greek Row,Mercer Court|mercer,Center Table',
      'Terry Hall|terry,Maple Hall|maple,Elm Hall|elm,Poplar Hall|poplar,By George',
      "McCarty Hall|mccarty,Willow Hall|willow,Madrona Hall|madrona,District Market,Orin's Place|orins",
      'Oak Hall|oak,Hansee Hall|hansee,Stevens Court|stevens,Cultivate,Public Grounds',
      'Cedar Apartments|cedar,Radford Court|radford,Nordheim Court|nordheim,Blakeley Village|blakeley,Laurel Village|laurel']],
    ['rso', 'Clubs and teams', 'Name a UW club or engineering team.', 'Rarer than Robotics.', [
      'ASUW,Husky Robotics|robotics,Dance Club,Chess Club|chess,Ski Club|husky ski club',
      'DubHacks,IEEE,ACM,Key Club,Greek Life|fraternity|sorority',
      'Society of Women Engineers|swe,Formula Motorsports|formula sae|uwfm,SARP|society for advanced rocket propulsion,The Daily,Indian Student Association|isa',
      'EcoCAR,Advanced Robotics at UW|aruw,Rainy Dawg Radio|rainy dawg,SHPE,NSBE',
      'Husky Satellite Lab|huskysat|hsl,Human Powered Submarine|hps|submarine,Design Build Fly|dbf,HuskyADAPT|adapt,Engineers Without Borders|ewb',
      'Washington Superbike|superbike,Husky Flying Club|flying club,SASE,UW Solar,Husky Coding Project|hcp']],
    ['major', 'Academics', 'Name a UW major.', 'Someone has to study it.', [
      'Computer Science|cs|cse,Biology|bio,Psychology|psych,Business|bba|foster,Economics|econ',
      'Undecided|pre major,Pre-Med|premed,Engineering,Electrical and Computer Engineering|ece|ee,Informatics|info',
      'Mechanical Engineering|meche|me,Political Science|polisci,Nursing,Public Health,Mathematics|math',
      'Aeronautics and Astronautics|aa|aerospace,Industrial Engineering|ise|indye,Oceanography|ocean,Philosophy|phil,Geography|geog',
      'Bioresource Science and Engineering|bse,Atmospheric Sciences|atmos,Linguistics|ling,Classics,Astronomy|astro',
      'Scandinavian Studies|scand,Aquatic and Fishery Sciences|safs|fish,Comparative History of Ideas|chid,Earth and Space Sciences|ess,Guitar']],
    ['sport', 'Husky sports', 'Name a sport played by a UW varsity or club team.', 'Not just Saturdays in the stadium.', [
      'Football,Basketball,Soccer,Volleyball,Baseball',
      'Quidditch,Hockey|ice hockey,Swimming,Wrestling,Esports',
      'Rowing|crew,Softball,Track and Field|track,Tennis,Golf',
      'Gymnastics,Cross Country|xc,Beach Volleyball,Lacrosse,Ultimate Frisbee|ultimate',
      'Sailing,Water Polo,Rugby,Rock Climbing|climbing,Badminton',
      'Fencing,Squash,Archery,Kendo,Curling']],
    ['spot', 'Landmarks', 'Name an outdoor spot or landmark on campus.', 'Look up, or look down.', [
      'Red Square,The Quad|quad|liberal arts quad,Drumheller Fountain|drumheller|frosh pond,Cherry Blossoms|cherry trees,Husky Stadium',
      "W Statue|the w,Suzzallo Steps,HUB Lawn,Burke-Gilman Trail|burke gilman,Gerberding Tower",
      'Rainier Vista,George Washington Statue|george statue,Broken Obelisk|obelisk,Waterfront Activities Center|wac,Denny Field',
      'Sylvan Grove Columns|sylvan columns,Medicinal Herb Garden|herb garden,Union Bay Natural Area|ubna,UW Farm,IMA Fields',
      'Grieg Statue,Columns of Sylvan Theater,Friendship Grove,Portage Bay Vista,Denny Yard',
      'Blaine Bench,Memorial Way,Stevens Way,Theodor Jacobsen Observatory|observatory,Kincaid Ravine']],
    ['sea', 'Seattle', 'Name a Seattle landmark or attraction.', 'Skip the needle.', [
      'Space Needle,Pike Place Market|pike place,Mount Rainier|rainier,Lumen Field,Chihuly Garden and Glass|chihuly',
      'Gum Wall,First Starbucks|original starbucks,T-Mobile Park,Great Wheel|ferris wheel,Smith Tower',
      "Gas Works Park|gas works,MoPOP,Fremont Troll|troll,Kerry Park,Woodland Park Zoo|zoo",
      'Seattle Aquarium|aquarium,Ballard Locks|locks,Museum of Flight,Discovery Park,Climate Pledge Arena',
      "Olympic Sculpture Park|sculpture park,Volunteer Park Conservatory|conservatory,MOHAI,Lenin Statue|lenin,Ye Olde Curiosity Shop|curiosity shop",
      "Waiting for the Interurban|interurban,Seattle Pinball Museum|pinball museum,Kubota Garden,Hat n Boots,Wall of Death"]],
    ['hood', 'Neighborhoods', 'Name a Seattle neighborhood.', 'Get off the light rail somewhere new.', [
      'U District|university district,Capitol Hill|cap hill,Ballard,Fremont,Downtown',
      'Bellevue,Redmond,Belltown,Queen Anne,South Lake Union|slu',
      'Wallingford,Ravenna,Green Lake,Pioneer Square,West Seattle',
      'Roosevelt,Northgate,Magnolia,Beacon Hill,Columbia City',
      'Laurelhurst,Montlake,Eastlake,Wedgwood,Georgetown',
      'Delridge,Haller Lake,Portage Bay,Bitter Lake,Rainier Beach']],
    ['water', 'Water', 'Name a Seattle-area waterway or bridge.', 'Plenty to cross.', [
      'Lake Washington,Puget Sound,Lake Union,Green Lake,520 Bridge|520',
      'Columbia River,I-90 Bridge|i90,Pacific Ocean,Montlake Bridge,Snoqualmie River',
      'Elliott Bay,Montlake Cut|the cut,Fremont Bridge,University Bridge,Ballard Bridge',
      'Portage Bay,Union Bay,Aurora Bridge,West Seattle Bridge,Lake Sammamish',
      'Fremont Cut,Ship Canal Bridge,Salmon Bay,Duwamish River|duwamish,Shilshole Bay|shilshole',
      'Spokane Street Swing Bridge|swing bridge,South Park Bridge,Ravenna Creek,Bitter Lake,Haller Lake']],
    ['work', 'Careers', 'Name a company with a Seattle-area office.', 'Think beyond the cloud.', [
      'Amazon|aws,Microsoft|msft,Google,Boeing,Starbucks',
      'Apple,Meta|facebook,Costco,Nordstrom,T-Mobile|tmobile',
      'Expedia,Zillow,REI,Redfin,Blue Origin',
      'Valve,Nintendo of America|nintendo,Alaska Airlines,Paccar,Tableau',
      'Fluke,SpaceX,F5,Stoke Space,Impinj',
      'Zap Energy,Helion,Kymeta,Starfish Space,Gravitics']],
    ['hike', 'Weekend trips', 'Name a Washington mountain, trail or park.', 'Bring a rain shell.', [
      'Mount Rainier|rainier,Rattlesnake Ledge|rattlesnake,Mount Si,Olympic National Park,Discovery Park',
      'Mount Hood,Mount Baker,Mount St Helens|st helens,Mount Adams,Snoqualmie Pass',
      'Poo Poo Point,Snow Lake,Lake 22,Wallace Falls,Deception Pass',
      'Mailbox Peak,Colchuck Lake,Franklin Falls,Heather Lake,Lake Serene',
      'The Enchantments|enchantments,Maple Pass Loop|maple pass,Mount Pilchuck,Ebey Landing,Shi Shi Beach',
      'Sauk Mountain,Gothic Basin,Mount Dickerman,Kendall Katwalk,Lena Lake']],
    ['game', 'Game day', 'Name something you see or hear on a Husky game day.', 'Listen closely.', [
      'Purple and Gold|purple,Dubs,Marching Band|band,Football,Fans',
      'The Wave|wave,Touchdown,Tailgating|tailgate,Cheerleaders,Student Section|dawg pack',
      'Bow Down to Washington|bow down,Harry the Husky|harry,Sailgating|boats,Husky Stadium,Go Dawgs Chant|go dawgs',
      'W Flags|flag,Siren|husky siren,Lake Washington,Mount Rainier,Light Rail',
      'Fireworks,Alumni Band,Flyover,Coin Toss,Blimp',
      'Kayaks,Husky Harbor,Senior Walk,Chain Crew,Instant Replay']]
  ];
  const BANK = RAW.map(([id, category, prompt, hint, tiers]) => ({
    id, category, prompt, hint,
    answers: tiers.flatMap((list, i) => list.split(',').map(entry => {
      const [name, ...aliases] = entry.split('|');
      return { name, points: TIERS[i], aliases };
    }))
  }));
  function getDailyDeck(dateKey, seedSuffix = '') {
    let h = 2166136261;
    for (const ch of dateKey + seedSuffix) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    const rand = () => {
      let t = h = h + 0x6D2B79F5 | 0;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
    const deck = [...BANK];
    for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1));[deck[i], deck[j]] = [deck[j], deck[i]]; }
    return deck.slice(0, 7);
  }
  window.DawgQuestions = { TIERS, BANK, getDailyDeck };
})();
