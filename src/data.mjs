// All site content lives here. Saintebrume is a fictional park: every place, person, figure and quote is invented.
// Colours in `c` are the two tints of the photo that will fill each placeholder (top, bottom).

export const site = {
  name: 'Saintebrume',
  full: 'Saintebrume National Park',
  tagline: 'Chalk cliffs, dunes and salt marsh on the Opal Coast',
  address: ['Maison du Parc', '2 rue des Mollières', '62180 Hautvent, France'],
  email: 'accueil@saintebrume-parc.fr',
  phone: '+33 3 21 00 48 17',
  coords: '50°36′ N, 1°36′ E',
};

export const nav = [
  { href: 'index.html', label: 'The park', key: 'home' },
  { href: 'areas.html', label: 'Areas', key: 'areas' },
  { href: 'wildlife.html', label: 'Wildlife', key: 'wildlife' },
  { href: 'stories.html', label: 'Stories', key: 'stories' },
  { href: 'about.html', label: 'About', key: 'about' },
  { href: 'visit.html', label: 'Visit', key: 'visit' },
];

export const areas = [
  {
    slug: 'cap-blanc-corbeau', name: 'Cap Blanc-Corbeau', kind: 'Chalk cliffs', c: ['#E9ECE6', '#8FA3A4'],
    tagline: 'A white wall 132 metres high, losing a hand’s width to the sea each year.',
    intro: 'The cliff is made of the shells of animals smaller than a grain of sand, laid down on a seabed 90 million years ago. Today it is home to the **largest kittiwake colony** on the French Channel coast, and to a path that has been moved inland three times since the park began.',
    body: [
      'From the top you can see England on four days out of ten. Below, the beach is strewn with flint nodules that fall out of the chalk as it erodes, each one the size of a fist and as sharp as glass when broken.',
      '**The turf on the cliff top has never been ploughed.** In May it turns pink with sea thrift, and in July the rare early gentian flowers in the short grass grazed by the park’s Boulonnais sheep.',
    ],
    facts: [['132', 'metres at the highest point'], ['6.2', 'kilometres of cliff'], ['1,140', 'pairs of nesting kittiwakes'], ['34', 'cm lost to the sea each year']],
    highlights: [
      { t: 'The kittiwake ledges', p: 'From March to July the north face holds 1,140 nesting pairs. The viewing platform at Pointe Noire puts you 60 metres from the nearest nest without disturbing it.' },
      { t: 'Flint beach at low tide', p: 'Walk under the cliff for two hours either side of low water. Fossil sea urchins turn up after every winter storm.' },
      { t: 'The old signal station', p: 'A 1903 semaphore post, restored in 2019 as a shelter with a wind-up radio for the shipping forecast.' },
    ],
    species: ['kittiwake', 'sea-thrift', 'northern-fulmar', 'peregrine-falcon'],
    trail: 'Sentier du Corbeau', gallery: ['Cliff face at sunrise from the beach', 'Kittiwakes on the north ledges', 'Flint nodules on wet chalk', 'Sheep on the cliff-top turf', 'The restored signal station', 'Fog rolling over the cap'],
  },
  {
    slug: 'dunes-de-la-garenne', name: 'Dunes de la Garenne', kind: 'Dunes', c: ['#EDE6CF', '#B9A574'],
    tagline: 'Forty metres of sand held in place by grass, rabbits and patience.',
    intro: 'The dunes stretch for nine kilometres behind the beach. They walk inland a few metres every decade, pushed by the west wind, ==and the park lets them.== In the wet hollows between the ridges grow 21 species of orchid.',
    body: [
      'Marram grass is the reason the dunes exist at all. Its roots go down **six metres** and it ^^grows faster when buried^^, so every storm that dumps sand on it makes it stronger.',
      'In the 1970s the dunes were planted with pine to stop them moving. The park has cleared 140 hectares of that forest since 2001, and the open sand has brought back the natterjack toad and the little tern.',
    ],
    facts: [['2,350', 'hectares of dune'], ['41', 'metres at the highest ridge'], ['21', 'orchid species'], ['140', 'hectares of pine cleared']],
    highlights: [
      { t: 'The great ridge', p: 'Climb the boardwalk to the top of the Mont des Garennes for the only view of all four landscapes at once.' },
      { t: 'Orchid slacks', p: 'In June the hollows near the Pointe aux Phoques hold thousands of marsh helleborines and the rare fen orchid.' },
      { t: 'Little tern colony', p: 'Fenced off from April to August. Wardens set up a telescope on the dune crest every weekend.' },
    ],
    species: ['natterjack-toad', 'little-tern', 'sea-holly', 'brown-hare'],
    trail: 'Traversée des Dunes', gallery: ['Marram grass against the sky', 'Boardwalk over the ridge', 'Orchids in a dune slack', 'Wind ripples on bare sand', 'Little tern on the beach', 'Dune edge at the high tide line'],
  },
  {
    slug: 'mollieres-de-vergny', name: 'Mollières de Vergny', kind: 'Salt marsh', c: ['#DCE3DA', '#6F8463'],
    tagline: 'A meadow the sea visits sixty times a year.',
    intro: 'The mollières are grazed salt marsh, flooded on the big spring tides. In 2014 the park ==opened an old sea wall== here and let the tide back onto 140 hectares of farmland. Within five years it had turned back into marsh on its own.',
    body: [
      '**Salt marsh grows upward.** Every tide leaves a film of silt, and in a good year the marsh rises by a centimetre, ==which is faster than the sea is rising==. That makes it the best sea defence the coast has.',
      'Lambs raised on the marsh grass are sold as pré-salé. The four families who graze here have done so **since the 1700s**, and the park sets the number of animals each year with them.',
    ],
    facts: [['1,780', 'hectares of salt marsh'], ['60', 'tides a year flood it'], ['9,000', 'geese in a cold winter'], ['2014', 'year the sea wall was opened']],
    highlights: [
      { t: 'The Vergny breach', p: 'Stand where the wall was cut and watch the tide pour through the gap. The hide beside it fills with birdwatchers in September.' },
      { t: 'Samphire season', p: 'From June to August, licensed pickers cut samphire by hand. Join a guided walk to learn which plants you may pick.' },
      { t: 'Winter geese', p: 'Brent and greylag geese arrive in October. At dusk they fly over the dyke path in flocks of hundreds.' },
    ],
    species: ['pied-avocet', 'sea-lavender', 'brent-goose', 'common-redshank'],
    trail: 'Digue des Mollières', gallery: ['Creeks filling at high tide', 'Sheep on the marsh at dusk', 'Sea lavender in flower', 'The opened sea wall', 'Samphire pickers bent over the mud', 'Geese over the dyke'],
  },
  {
    slug: 'marais-d-hautvent', name: 'Marais d’Hautvent', kind: 'Wet meadows', c: ['#E2E7D8', '#7F8F5E'],
    tagline: 'Fields cut by ditches, where the spoonbills came back.',
    intro: 'Behind the dunes, the land sits below the level of high tide. Farmers drained it in the 1800s with 212 kilometres of ditches. The park now keeps the water high in winter and spring, and the birds have followed.',
    body: [
      'Spoonbills had not nested in the region for a century when a single pair built in the alders here in 1996. ==There are 64 pairs today==, and the colony is the reason the meadows are closed to walkers from April to June.',
      'Bitterns boom from the reed beds in early spring. **The sound is so low that you feel it before you hear it**, and it carries for five kilometres on a still evening.',
    ],
    facts: [['3,100', 'hectares of meadow'], ['212', 'kilometres of ditches'], ['64', 'pairs of spoonbills'], ['1996', 'first spoonbill nest']],
    highlights: [
      { t: 'The alder hide', p: 'A screened walkway leads to a hide 120 metres from the spoonbill colony. Open daily, step-free.' },
      { t: 'Bittern evenings', p: 'Guided walks in March and April at dusk. Bring warm clothes and expect to stand still for an hour.' },
      { t: 'The water mill', p: 'The 1820 pumping mill that drained the marsh now runs in reverse twice a year, to raise the water level.' },
    ],
    species: ['eurasian-spoonbill', 'eurasian-bittern', 'brown-hare', 'common-redshank'],
    trail: 'Tour des Marais', gallery: ['Spoonbills feeding in a flooded field', 'Reed bed at first light', 'The old water mill', 'Cattle in the wet meadow', 'Ditch lined with yellow iris', 'Boardwalk to the alder hide'],
  },
  {
    slug: 'baie-de-saintebrume', name: 'Baie de Saintebrume', kind: 'Bay and sandbanks', c: ['#D7E2E2', '#4F7577'],
    tagline: 'Seventy square kilometres that are sea in the morning and sand by lunch.',
    intro: 'At low tide the bay empties almost completely, leaving sandbanks the size of villages. Harbour and grey seals haul out on them to rest and to give birth. The marine part of the park reaches three nautical miles offshore.',
    body: [
      '==The tide comes in faster than a person can walk== across the flats, and the channels fill first, cutting off the banks behind you. Every year the park’s wardens bring back walkers who went out alone.',
      'The safest and best way to see the seals is the guided crossing, which leaves from the Maison du Parc at low tide and stops 300 metres from the haul-out.',
    ],
    facts: [['6,200', 'hectares of sea'], ['823', 'seals counted in August'], ['9', 'metres of tidal range'], ['3', 'nautical miles offshore']],
    highlights: [
      { t: 'The guided crossing', p: 'Three hours on foot across the bay with a warden, timed to the tide. Barefoot in summer, waders in winter.' },
      { t: 'Pointe aux Phoques hide', p: 'A raised hide at the tip of the dunes with fixed telescopes on the seal banks. Staffed every day from June to September.' },
      { t: 'Shrimp fishing at dawn', p: 'Two families still fish for brown shrimp with push nets. In August you can walk out with them.' },
    ],
    species: ['harbour-seal', 'grey-seal', 'pied-avocet', 'little-tern'],
    trail: 'Traversée des Dunes', gallery: ['Seals on a sandbank at low tide', 'Walkers crossing the bay', 'Channels filling with the tide', 'Shrimp fisher with a push net', 'Lugworm casts on the flats', 'Storm light over the bay'],
  },
];

export const groups = ['Mammals', 'Birds', 'Amphibians', 'Plants'];

export const animals = [
  { slug: 'harbour-seal', name: 'Harbour seal', latin: 'Phoca vitulina', group: 'Mammals', c: ['#D5DEDD', '#5B6B6B'], status: 'Protected', count: '641 counted in August 2026', best: [5, 6, 7, 8], areas: ['baie-de-saintebrume'],
    short: 'Pups are born on the banks in June and can swim within hours.',
    body: ['Harbour seals spend half their time hauled out on the sandbanks, digesting and resting. They lie in a banana shape, head and tail raised, and slide into the channel at the first sign of a person walking towards them.', 'In 1983 the bay held **eleven harbour seals.** The colony grew once hunting stopped and the banks were closed to boats at low tide, and it is now ==the largest in France.=='],
    facts: [['1.6 m', 'adult length'], ['30 yrs', 'lifespan'], ['June', 'pupping month'], ['300 m', 'distance to keep']] },
  { slug: 'grey-seal', name: 'Grey seal', latin: 'Halichoerus grypus', group: 'Mammals', c: ['#D9DDDA', '#6E7472'], status: 'Protected', count: '182 counted in August 2026', best: [11, 0, 1], areas: ['baie-de-saintebrume'],
    short: 'Larger and longer-nosed than the harbour seal, and pups in winter on the outer banks.',
    body: ['Grey seals have a straight, horse-like profile that makes them easy to tell from harbour seals. Bulls can weigh 300 kilograms.', 'They first pupped in the bay in 2011. The white-coated pups ==cannot swim for three weeks==, so the outer banks are closed to all visitors from December to February.'],
    facts: [['2.5 m', 'bull length'], ['300 kg', 'bull weight'], ['Dec', 'pupping month'], ['2011', 'first pup in the bay']] },
  { slug: 'eurasian-spoonbill', name: 'Eurasian spoonbill', latin: 'Platalea leucorodia', group: 'Birds', c: ['#EEF0EA', '#9BA98A'], status: 'Breeding', count: '64 pairs in 2026', best: [3, 4, 5, 6, 7], areas: ['marais-d-hautvent'],
    short: 'A white heron-like bird that feeds by sweeping its flat bill through shallow water.',
    body: ['Spoonbills feed by touch, walking through shallow pools and swinging the bill from side to side until it closes on a shrimp or small fish.', 'They winter in West Africa and arrive at Hautvent in March. The colony in the alders is watched by a camera that streams to the screen in the Maison du Parc.'],
    facts: [['85 cm', 'length'], ['64', 'breeding pairs'], ['Mar', 'arrival'], ['1996', 'first nest']] },
  { slug: 'pied-avocet', name: 'Pied avocet', latin: 'Recurvirostra avosetta', group: 'Birds', c: ['#E6ECEA', '#7E918C'], status: 'Breeding', count: '212 pairs in 2026', best: [3, 4, 5, 6], areas: ['mollieres-de-vergny', 'baie-de-saintebrume'],
    short: 'Black and white, with an upturned bill it sweeps through the mud.',
    body: ['Avocets nest on bare islands in the lagoons that formed after the Vergny breach. They defend their nests loudly and will mob a gull or a heron that comes too close.', 'The upturned bill is used like a scythe, sweeping sideways through soft mud for worms and small shrimps.'],
    facts: [['44 cm', 'length'], ['212', 'breeding pairs'], ['Apr', 'first eggs'], ['4', 'eggs a clutch']] },
  { slug: 'kittiwake', name: 'Kittiwake', latin: 'Rissa tridactyla', group: 'Birds', c: ['#EDEFEA', '#8A9A9C'], status: 'Declining in Europe', count: '1,140 pairs in 2026', best: [2, 3, 4, 5, 6], areas: ['cap-blanc-corbeau'],
    short: 'The cliff gull that lives at sea for most of the year. Its call sounds like its name.',
    body: ['Kittiwakes build nests of mud and seaweed on ledges no wider than a hand. The colony at Cap Blanc-Corbeau is the largest on the French Channel coast.', 'Across Europe their numbers have **fallen by 40 percent** since 2000, as the sand eels they feed on move north with warming water. ==The park’s colony has held steady==, and researchers are trying to find out why.'],
    facts: [['40 cm', 'length'], ['1,140', 'nesting pairs'], ['Mar', 'return to cliff'], ['-40%', 'decline in Europe']] },
  { slug: 'northern-fulmar', name: 'Northern fulmar', latin: 'Fulmarus glacialis', group: 'Birds', c: ['#E8EBE7', '#8C9895'], status: 'Resident', count: '96 pairs in 2026', best: [0, 1, 2, 3, 4, 5, 6, 7], areas: ['cap-blanc-corbeau'],
    short: 'Looks like a gull, flies like an albatross, on stiff wings along the cliff face.',
    body: ['Fulmars are related to albatrosses and share their tube nose, which lets them drink seawater and push out the salt.', 'They can live for 50 years. One bird ringed on the cliff in 1985 ==was still nesting on the same ledge in 2024.=='],
    facts: [['48 cm', 'length'], ['50 yrs', 'lifespan'], ['96', 'pairs'], ['1985', 'oldest ring']] },
  { slug: 'peregrine-falcon', name: 'Peregrine falcon', latin: 'Falco peregrinus', group: 'Birds', c: ['#E3E5E0', '#6C7470'], status: 'Breeding', count: '2 pairs in 2026', best: [1, 2, 3, 4, 5], areas: ['cap-blanc-corbeau'],
    short: 'The fastest animal on earth hunts pigeons along the cliff top.',
    body: ['Two pairs nest on the cliff, one on each side of the cap. In a hunting dive they pass **300 kilometres an hour.**', 'The south pair have used the same ledge since 2008. Rangers watch it through the spring to keep climbers away.'],
    facts: [['45 cm', 'length'], ['300 km/h', 'in a dive'], ['2', 'pairs'], ['2008', 'first nest here']] },
  { slug: 'little-tern', name: 'Little tern', latin: 'Sternula albifrons', group: 'Birds', c: ['#F0EDE2', '#B9AC86'], status: 'Endangered in France', count: '38 pairs in 2026', best: [4, 5, 6, 7], areas: ['dunes-de-la-garenne', 'baie-de-saintebrume'],
    short: 'A tiny tern that nests on bare shingle, and needs a fence and a warden to succeed.',
    body: ['Little terns lay their eggs in a scrape on the beach, where they are almost invisible against the pebbles. ==A single dog off its lead can wipe out a colony== in an afternoon.', 'Since the park fenced the nesting beach and posted volunteers there every day, the colony has grown from four pairs in 2009 **to 38.**'],
    facts: [['22 cm', 'length'], ['38', 'pairs'], ['May', 'first eggs'], ['2009', 'fencing began']] },
  { slug: 'eurasian-bittern', name: 'Eurasian bittern', latin: 'Botaurus stellaris', group: 'Birds', c: ['#E5E2D4', '#8D8361'], status: 'Rare', count: '7 booming males in 2026', best: [2, 3, 4], areas: ['marais-d-hautvent'],
    short: 'A heron in camouflage, heard far more often than seen.',
    body: ['Bitterns stand still among the reeds with their bill pointed at the sky, and their striped plumage turns them into part of the reed bed.', 'Males announce themselves with a booming call. Rangers count the booms each spring to estimate the population.'],
    facts: [['75 cm', 'length'], ['7', 'booming males'], ['5 km', 'call carries'], ['Mar', 'booming starts']] },
  { slug: 'brent-goose', name: 'Brent goose', latin: 'Branta bernicla', group: 'Birds', c: ['#DDE1DC', '#5E6A63'], status: 'Winter visitor', count: 'up to 6,500 in winter', best: [9, 10, 11, 0, 1, 2], areas: ['mollieres-de-vergny'],
    short: 'A small dark goose that flies 4,000 km from Siberia to spend the winter on the marsh.',
    body: ['Brent geese breed on the Arctic tundra and arrive on the marsh in October. They feed on eelgrass and marsh plants, and their low, rolling calls fill the bay at dusk.', 'The park closes the outer marsh to walkers from November to February so the flocks can feed without being put up.'],
    facts: [['60 cm', 'length'], ['4,000 km', 'migration'], ['Oct', 'arrival'], ['6,500', 'peak count']] },
  { slug: 'common-redshank', name: 'Common redshank', latin: 'Tringa totanus', group: 'Birds', c: ['#E4E4DC', '#837F6A'], status: 'Breeding', count: '140 pairs in 2026', best: [3, 4, 5, 6], areas: ['mollieres-de-vergny', 'marais-d-hautvent'],
    short: 'The warden of the marsh, first to call the alarm when someone approaches.',
    body: ['Redshanks nest in tussocks on the grazed marsh and the wet meadows. Their loud, piping alarm call warns every other bird nearby.', 'Grazing keeps the grass at the height they need: tall enough to hide a nest, short enough to see a fox coming.'],
    facts: [['28 cm', 'length'], ['140', 'pairs'], ['Apr', 'first eggs'], ['4', 'eggs a clutch']] },
  { slug: 'brown-hare', name: 'Brown hare', latin: 'Lepus europaeus', group: 'Mammals', c: ['#E8E2D2', '#9A8762'], status: 'Common', count: 'about 900 in the park', best: [1, 2, 3, 4], areas: ['dunes-de-la-garenne', 'marais-d-hautvent'],
    short: 'In March the hares box in the open meadows, and you can watch from the dyke.',
    body: ['The boxing is usually a female fending off a male who is not welcome yet. It happens in the open, in daylight, in the meadows below the Hautvent dyke.', 'Hares rely on speed rather than burrows, reaching 70 kilometres an hour across open ground.'],
    facts: [['60 cm', 'length'], ['70 km/h', 'top speed'], ['Mar', 'boxing'], ['900', 'in the park']] },
  { slug: 'natterjack-toad', name: 'Natterjack toad', latin: 'Epidalea calamita', group: 'Amphibians', c: ['#E9E4CF', '#8C865C'], status: 'Protected', count: '31 breeding pools', best: [3, 4, 5], areas: ['dunes-de-la-garenne'],
    short: 'A toad that runs instead of hopping, with a chorus that carries over a kilometre.',
    body: ['Natterjacks breed in shallow, warm pools in the dune slacks that dry out by late summer. **The drying is the point:** it keeps out the fish and newts that would eat the tadpoles.', 'Clearing the pine plantations brought the open sand back, and the number of breeding pools has risen ==from six to 31.=='],
    facts: [['7 cm', 'length'], ['31', 'breeding pools'], ['Apr', 'first calls'], ['1 km', 'chorus carries']] },
  { slug: 'sea-thrift', name: 'Sea thrift', latin: 'Armeria maritima', group: 'Plants', c: ['#EEE6E8', '#B7728A'], status: 'Common', count: 'covers 40 ha of cliff top', best: [4, 5], areas: ['cap-blanc-corbeau'],
    short: 'The pink cushion on the cliff top that the park chose as its waymark.',
    body: ['Thrift grows where salt spray kills almost everything else. Its tight cushions trap moisture and its long roots hold it in the thin soil over the chalk.', 'Every waymark post in the park carries a thrift flower, painted by hand by the park’s volunteers each spring.'],
    facts: [['20 cm', 'height'], ['May', 'flowering'], ['40 ha', 'on the cliff top'], ['1983', 'park emblem since']] },
  { slug: 'sea-holly', name: 'Sea holly', latin: 'Eryngium maritimum', group: 'Plants', c: ['#E5E9E8', '#8A9DA8'], status: 'Protected', count: 'about 4,000 plants', best: [6, 7, 8], areas: ['dunes-de-la-garenne'],
    short: 'Blue-grey, spiny and waxy, growing on the front of the dunes.',
    body: ['Sea holly grows on the youngest dunes nearest the sea. Its waxy leaves hold water, and its roots reach down two metres.', '**Picking it is forbidden.** In the 1950s so much was taken for dried bouquets that it almost vanished from the coast.'],
    facts: [['50 cm', 'height'], ['Jul', 'flowering'], ['2 m', 'root depth'], ['4,000', 'plants']] },
  { slug: 'sea-lavender', name: 'Sea lavender', latin: 'Limonium vulgare', group: 'Plants', c: ['#E6E3EC', '#8E86A8'], status: 'Common', count: 'covers most of the high marsh', best: [7, 8], areas: ['mollieres-de-vergny'],
    short: 'In August it turns the whole marsh a pale violet.',
    body: ['Sea lavender flowers late, when most of the marsh has gone brown. For three weeks in August ==the high marsh turns violet== from the dyke to the sea.', 'It is not related to true lavender and has no scent, but bees from the village hives work it until September.'],
    facts: [['40 cm', 'height'], ['Aug', 'flowering'], ['3 wks', 'peak colour'], ['12', 'hives nearby']] },
];

export const stories = [
  { slug: 'the-night-the-wall-was-opened', title: 'The night the wall was opened', kind: 'Story', author: 'Margaux Leclercq', role: 'Coastal engineer', date: '14 March 2024', read: 7, c: ['#D9E1DC', '#4F6F6E'],
    excerpt: 'Ten years ago we ==cut a hole in a 200-year-old sea wall on purpose.== I was standing in the gap when the first tide came through.',
    body: [
      ['p', 'Everyone in Vergny had an opinion about the wall. It had been built by prisoners of war in 1811, it had held through the storm of 1953, and my grandfather had helped repair it. Cutting it felt like a betrayal to half the village.'],
      ['p', 'The argument for opening it was simple on paper. The fields behind it were too salty to farm. Keeping the wall standing cost the commune 80,000 euros a year. And salt marsh, given room, builds itself up faster than the sea rises.'],
      ['img', 'The breach at the first spring tide, March 2014', ['#D5DEDB', '#56706C']],
      ['p', 'We cut the wall on a neap tide so the first water would be gentle. At 11 at night the tide reached the gap, hesitated for a moment, and then spread across the field in a sheet as thin as paper. People had brought torches. Nobody spoke.'],
      ['quote', '**By the third summer there were avocets nesting on the islands.** My grandfather came to see them and stayed for an hour.', 'Margaux Leclercq'],
      ['p', '==The marsh came back faster than any of our models said it would.== Samphire in the first year, sea purslane in the second, and by 2019 the mud had risen 14 centimetres. The fields that had cost money to defend were protecting the village behind them.'],
    ] },
  { slug: 'a-winter-counting-seals', title: 'A winter counting seals', kind: 'Field report', author: 'Yanis Bourdon', role: 'Marine ranger', date: '9 February 2026', read: 5, c: ['#D8E0E1', '#5C7072'],
    excerpt: 'Grey seal pups do not swim for three weeks. Someone has to keep the banks quiet, and this winter that was me.',
    body: [
      ['p', 'The count happens from the dune top at the Pointe aux Phoques, at the lowest tide of each week. Two of us, two telescopes, a clicker each, and a flask of coffee that is never hot enough.'],
      ['p', 'This winter we counted **47 grey seal pups**, up from 39 last year. They are born in a white coat that is useless in water, so for the first weeks they wait on the sand while their mothers feed offshore.'],
      ['img', 'White-coated grey seal pup on the outer bank', ['#E3E6E3', '#7C8584']],
      ['quote', '**You learn every pup by its markings.** By February you are worried about them like they were your own.', 'Yanis Bourdon'],
      ['p', 'Our biggest problem is not storms. ==It is drones.== A drone at 50 metres will send every adult seal into the water, and some pups are left behind. We now have a radio receiver that picks up drone signals over the bay, and a warden on a quad bike who can reach the pilot in four minutes.'],
    ] },
  { slug: 'my-father-and-the-shrimp-nets', title: 'My father and the shrimp nets', kind: 'Memory', author: 'Odile Vasseur', role: 'Shrimp fisher, Saintebrume-sur-Mer', date: '22 August 2025', read: 4, c: ['#E6E2D3', '#8D8566'],
    excerpt: 'He walked out into the bay ==every summer morning for 51 years.== I have walked out with the same net for 12.',
    body: [
      ['p', 'The net is a wooden frame on a long pole, and you push it ahead of you through the shallow water as the tide goes out. My father made his in 1961 from a broken oar. I still use it.'],
      ['p', '**He knew the bay by the shape of the sand.** He would stop, look at the ripples, and turn left for no reason I could see, and the shrimp would be there.'],
      ['img', 'Push net resting on the sand at dawn', ['#E8E3D3', '#A0926A']],
      ['quote', 'He said ==the bay was never the same twice==, and that was why he never got bored of it.', 'Odile Vasseur'],
      ['p', 'Two families still fish this way. In August you can walk out with us. We cook the catch on the beach, in seawater, and eat it with bread and butter before the tide comes back.'],
    ] },
  { slug: 'why-we-cut-down-a-forest', title: 'Why we cut down a forest', kind: 'Story', author: 'Thibault Mercier', role: 'Head ranger, dunes', date: '3 November 2025', read: 6, c: ['#E5E3D2', '#7D7A56'],
    excerpt: 'People write to us angry when they see the stumps. Here is what grew back in their place.',
    body: [
      ['p', 'In the 1970s the dunes were planted with Corsican pine to stop them moving. It worked. The sand stopped, the hollows dried out, and the orchids and toads disappeared under a carpet of needles.'],
      ['p', 'Since 2001 we have cleared 140 hectares. ==It is the most complained-about thing the park does.== I understand why. A forest looks like nature, and a field of stumps looks like damage.'],
      ['img', 'Cleared dune slack one year after felling', ['#ECE6D2', '#9C9068']],
      ['quote', 'The first spring after a clearing, the natterjacks come back. **You hear them before you see a single one.**', 'Thibault Mercier'],
      ['p', 'We count everything. Where there were six breeding pools for natterjacks there are now 31. Fen orchids have gone from one site to nine. ==Open sand is rarer in Europe than forest,== and the animals that need it have nowhere else to go.'],
    ] },
  { slug: 'the-first-spoonbill', title: 'The first spoonbill', kind: 'Memory', author: 'Hélène Marchand', role: 'Park director 1983-2001', date: '6 May 2026', read: 3, c: ['#ECEEE8', '#93A385'],
    excerpt: 'In April 1996 a farmer phoned the park to say there was **a white bird with a spoon on its face** in his alders.',
    body: [
      ['p', 'I thought he was joking. Spoonbills had not nested in the north of France for a hundred years. I drove out with binoculars and a thermos, and there it was, sweeping its bill through his flooded field.'],
      ['p', '==We kept the nest a secret for three years.== Then there were five pairs, and we had to tell people, and we built the hide.'],
      ['img', 'Spoonbill nest in the Hautvent alders', ['#E8ECE3', '#8B9B78']],
      ['quote', 'That farmer still calls me every March, ==the day the first one comes back.==', 'Hélène Marchand'],
    ] },
  { slug: 'a-day-with-the-shepherd', title: 'A day with the shepherd', kind: 'Interview', author: 'Camille Duhamel', role: 'Park writer', date: '18 June 2026', read: 6, c: ['#E3E6DC', '#7A8862'],
    excerpt: 'Bastien Lefort moves 210 sheep across the cliff top and the marsh. He has not taken a summer holiday since 2009.',
    body: [
      ['p', 'Bastien starts at five, before the walkers. His sheep are Boulonnais, a local breed that nearly disappeared in the 1980s, and they eat the cliff-top grass down to the height that thrift and gentians need.'],
      ['quote', 'People think the sheep are for the view. ==They are the most useful staff the park has.==', 'Bastien Lefort'],
      ['img', 'Sheep and dog on the cliff path', ['#E4E7DD', '#7F8B6A']],
      ['p', 'The flock moves on a rota agreed with the rangers each winter: cliff top in spring, the dune slacks in summer, the salt marsh in autumn. His dog, Pelote, does most of the work.'],
    ] },
  { slug: 'the-storm-of-january-2026', title: 'The storm of January 2026', kind: 'Field report', author: 'Yanis Bourdon', role: 'Marine ranger', date: '30 January 2026', read: 4, c: ['#D3DADB', '#465A5E'],
    excerpt: 'Storm Ilona took ==six metres off the cap in one night.== This is what we found the next morning.',
    body: [
      ['p', 'The wind reached 140 kilometres an hour at the signal station. By morning a slab of chalk the size of a house lay on the beach below Pointe Noire.'],
      ['img', 'Fresh chalk fall below Pointe Noire', ['#E8EAE6', '#8F9998']],
      ['p', 'Nobody was hurt. The cliff path had been moved back 25 metres in 2025, and the old line now ends in air. Within a week, fossil hunters had found 30 sea urchins in the fallen chalk.'],
      ['quote', 'The cliff does not erode slowly. **It erodes all at once,** every few years, and ==we plan for that.==', 'Yanis Bourdon'],
    ] },
  { slug: 'learning-to-hear-a-bittern', title: 'Learning to hear a bittern', kind: 'Memory', author: 'Inès Carpentier', role: 'Volunteer since 2019', date: '2 April 2026', read: 3, c: ['#E6E3D5', '#857A58'],
    excerpt: 'For two springs I stood in the reeds and heard nothing. Then someone told me to stop listening with my ears.',
    body: [
      ['p', 'A bittern boom is so low that it sits under the noise of the wind. The first year I joined the count, I wrote down zero every evening.'],
      ['quote', 'Put your hand on the boardwalk rail, the ranger said. Feel for it.', 'Inès Carpentier'],
      ['p', 'The rail hummed. A second later I heard it, like someone blowing across the top of a huge bottle a long way off. We counted seven males that spring, the most since records began.'],
      ['img', 'Reed bed at dusk from the boardwalk', ['#E0DCC9', '#7C7253']],
    ] },
];

export const people = [
  { name: 'Hélène Marchand', role: 'Park director 1983-2001', c: ['#E2E4DE', '#7A8480'], note: 'Led the campaign that created the park and stopped the Vergny marina.' },
  { name: 'Thibault Mercier', role: 'Head ranger, dunes', c: ['#E7E3D3', '#8F8762'], note: 'Has cleared 140 hectares of pine and counts every natterjack pool by hand.' },
  { name: 'Yanis Bourdon', role: 'Marine ranger', c: ['#D9E0E0', '#5E7476'], note: 'Runs the seal counts and the drone watch over the bay.' },
  { name: 'Margaux Leclercq', role: 'Coastal engineer', c: ['#DDE3DE', '#5D7570'], note: 'Designed the Vergny breach and monitors how fast the marsh is rising.' },
  { name: 'Bastien Lefort', role: 'Shepherd', c: ['#E3E6DB', '#7A8762'], note: 'Moves 210 Boulonnais sheep across the park on a yearly rota.' },
  { name: 'Odile Vasseur', role: 'Shrimp fisher', c: ['#E6E1D1', '#94876A'], note: 'Takes visitors shrimp fishing at dawn every August.' },
];

export const timeline = [
  { y: 1973, t: 'A marina is proposed', p: 'Plans for a 600-berth marina in the Vergny marsh start a campaign led by the three coastal villages.', c: ['#DEE2DD', '#6D7773'] },
  { y: 1983, t: 'The park is created', p: 'On 14 June, 9,400 hectares of shore become a national park. The marina is cancelled.', c: ['#E5E8E1', '#7C8C80'] },
  { y: 1996, t: 'Spoonbills return', p: 'One pair nests in the Hautvent alders, the first in the region for a century.', c: ['#ECEEE8', '#93A385'] },
  { y: 2001, t: 'The pines come down', p: 'Clearing begins on the dune plantations. 140 hectares of open sand return over 20 years.', c: ['#E8E3D1', '#958A63'] },
  { y: 2003, t: 'The sea joins the park', p: 'The park reaches three nautical miles offshore, doubling its size and covering the seal banks.', c: ['#D6E0E0', '#517173'] },
  { y: 2014, t: 'The Vergny breach', p: 'A 200-year-old sea wall is opened and 140 hectares of farmland return to salt marsh.', c: ['#D5DEDB', '#56706C'] },
  { y: 2026, t: 'The path moves again', p: 'A section of the cliff path moves 25 metres inland, the third move since 1983.', c: ['#E2E5E2', '#808B8A'] },
];

export const seasons = [
  { m: 'Mar-May', t: 'Spring', p: 'Natterjacks call from the slacks, thrift turns the cliff top pink and the spoonbills arrive from Africa.', c: ['#E3EAD9', '#8FA67A'] },
  { m: 'Jun-Aug', t: 'Summer', p: 'Seal pups on the banks, orchids in the dunes and the longest low tides. Book the guided crossing early.', c: ['#F0E8CF', '#C2A96E'] },
  { m: 'Sep-Nov', t: 'Autumn', p: 'Sea lavender on the marsh, the first geese overhead and the biggest tides of the year in late September.', c: ['#EBDDD3', '#A9826F'] },
  { m: 'Dec-Feb', t: 'Winter', p: 'Grey seal pups on the outer banks and 9,000 geese on the marsh. Storms show how the cliff is made.', c: ['#DCE3E6', '#7E959C'] },
];

export const trails = [
  { t: 'Sentier du Corbeau', d: '6.4 km loop', time: '2 h', level: 'Steep in places', p: 'From Saintebrume-sur-Mer up to the cliff top and back along the beach at low tide.', color: '#E0446F', path: 'M120 150C150 110 210 92 260 110S330 170 300 210 190 240 150 210 100 180 120 150Z' },
  { t: 'Traversée des Dunes', d: '9.1 km one way', time: '3 h', level: 'Soft sand', p: 'Along the dune ridges to the Pointe aux Phoques hide. A shuttle brings you back in summer.', color: '#C8A85E', path: 'M300 210C340 250 380 300 430 330S520 390 560 440' },
  { t: 'Digue des Mollières', d: '4.2 km loop', time: '1 h 20', level: 'Step-free', p: 'A level path on the old sea wall at Vergny, with two hides over the marsh.', color: '#3E7C80', path: 'M230 440C270 410 330 420 360 450S350 520 300 520 210 480 230 440Z' },
  { t: 'Tour des Marais', d: '12.8 km loop', time: '4 h, or 1 h by bike', level: 'Flat tracks', p: 'Through the wet meadows behind the dunes, on farm tracks and boardwalks.', color: '#6E8A4E', path: 'M440 250C500 210 590 220 620 280S600 400 540 400 450 360 430 310 420 270 440 250Z' },
];

export const tickets = [
  { id: 'crossing', t: 'Guided bay crossing', price: 18, child: 9, dur: '3 h', when: 'Daily at low tide, Apr-Oct', p: 'Walk across the bay with a warden to within 300 metres of the seal banks. Barefoot in summer, waders lent in spring and autumn.', inc: ['Warden guide', 'Telescope at the banks', 'Waders lent if needed'], c: ['#D6E1E1', '#4F7577'] },
  { id: 'dawn', t: 'Dawn on the cliffs', price: 14, child: 7, dur: '2 h', when: 'Sat and Sun, Mar-Jul', p: 'Meet at the signal station before sunrise and watch the kittiwake colony wake up from the Pointe Noire platform.', inc: ['Ranger guide', 'Hot drink at the station', 'Binoculars lent'], c: ['#EDE6E2', '#B07F8C'] },
  { id: 'natterjack', t: 'Night of the natterjacks', price: 10, child: 5, dur: '1 h 30', when: 'Fri, Apr-May, after dark', p: 'Follow a ranger into the dune slacks with red torches to hear, and find, the loudest toad in Europe.', inc: ['Ranger guide', 'Red torches', 'Hot soup after'], c: ['#E3E1CE', '#7F7A52'] },
  { id: 'museum', t: 'Maison du Parc exhibition', price: 6, child: 0, dur: 'About 1 h', when: 'Every day', p: 'The story of the bay in six rooms, with the live spoonbill camera and a tide table you can walk across.', inc: ['Exhibition entry', 'Live nest cameras', 'Free for under 12s'], c: ['#E2E6E3', '#7A8A88'] },
];

export const faqs = [
  ['Do I need a ticket to enter the park?', 'No. The park and all trails are free and open every day. Tickets are only for guided outings and the exhibition at the Maison du Parc.'],
  ['Can I bring my dog?', 'Yes, on a lead on every trail. Dogs are not allowed on the dunes of La Garenne from April to July, when terns and plovers nest, or on the guided crossing.'],
  ['Is it safe to walk out to the seals on my own?', 'No. The tide comes in faster than you can walk and fills the channels behind you. Join the guided crossing, or watch from the Pointe aux Phoques hide.'],
  ['What if the weather is bad?', 'Outings run in rain. If a storm warning is issued we cancel and refund the full price by email the day before.'],
  ['Is the park accessible?', 'The Digue des Mollières trail, the alder hide and the Maison du Parc are step-free. All-terrain wheelchairs can be borrowed free at the Maison du Parc.'],
];

export const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/* ---------- report layer (v2): the site reads as a chaptered report, like the reference ---------- */

// Fictional survey that gives the park its numbers.
export const survey = { by: 'Observatoire de la Côte d’Opale', n: '2,400', year: 2026, line: 'A Saintebrume National Park report with the Observatoire de la Côte d’Opale' };

// Chapters, in order. Numbers appear in the menu and on related cards.
export const chapters = [
  { n: '01', key: 'home', href: 'index.html', title: 'Where the wild coast comes back', short: 'The park', c: ['#D7E2E2', '#4F7577'] },
  { n: '02', key: 'areas', href: 'areas.html', title: 'Five landscapes, one moving shore', short: 'Areas', c: ['#E9ECE6', '#8FA3A4'] },
  { n: '03', key: 'wildlife', href: 'wildlife.html', title: 'Living alongside the wild', short: 'Wildlife', c: ['#EEF0EA', '#9BA98A'] },
  { n: '04', key: 'stories', href: 'stories.html', title: 'The people who know the bay', short: 'Stories', c: ['#E6E2D3', '#8D8566'] },
  { n: '05', key: 'about', href: 'about.html', title: 'Forty years of looking after it', short: 'About', c: ['#E2E4DE', '#7A8480'] },
  { n: '06', key: 'visit', href: 'visit.html', title: 'Come and walk it with us', short: 'Visit', c: ['#E2E6E3', '#7A8A88'] },
];

const P = (l, a, b) => ({ l, c: [a, b] });

export const home = {
  heroBack: [
    P('Chalk cliff in morning fog', '#E9ECE6', '#8FA3A4'), P('Bay at low tide from the dune crest', '#D7E2E2', '#4F7577'),
    P('Salt marsh creeks from above', '#DCE3DA', '#6F8463'), P('Wet meadow with grazing cattle', '#E2E7D8', '#7F8F5E'),
    P('Marram grass on the dune ridge', '#EDE6CF', '#B9A574'), P('Storm light over the sandbanks', '#D3DADB', '#465A5E'),
  ],
  heroFront: [
    P('Spoonbill in flight, cut out', '#EEF0EA', '#9BA98A'), P('Harbour seal on wet sand', '#D5DEDD', '#5B6B6B'),
    P('Child holding a shrimp net', '#E6E2D3', '#8D8566'), P('Sea thrift cushion', '#EEE6E8', '#B7728A'),
    P('Ranger with a telescope', '#D9E0E0', '#5E7476'), P('Kittiwake on a ledge', '#EDEFEA', '#8A9A9C'),
    P('Sea holly flower', '#E5E9E8', '#8A9DA8'),
  ],
  trail1: [
    P('Footprints on the flats', '#E3E6E1', '#8E9A96'), P('Flint on wet chalk', '#E8EAE6', '#8F9998'), P('Lugworm casts', '#E2DED0', '#958B6E'),
    P('Avocet chick', '#E6ECEA', '#7E918C'), P('Orchid in a dune slack', '#E7E4EA', '#8D84A0'), P('Samphire in a hand', '#DDE5D5', '#6F8A58'),
    P('Fog on the cap', '#E5E8E5', '#9BA6A6'), P('Waymark post with a thrift flower', '#EDE4E7', '#B57A8C'),
  ],
  circles: [
    P('Grandmother and grandson on the dyke', '#E3E6DB', '#7A8762'), P('Ranger counting seals', '#D9E0E0', '#5E7476'), P('Shepherd and dog', '#E4E7DD', '#7F8B6A'),
    P('Volunteer at the tern fence', '#F0EDE2', '#B9AC86'), P('Shrimp fisher at dawn', '#E8E3D3', '#A0926A'), P('School group at the hide', '#E2E6E3', '#7A8A88'),
    P('Cyclist on the marsh track', '#E2E7D8', '#7F8F5E'), P('Engineer at the breach', '#D5DEDB', '#56706C'), P('Birdwatcher with a scope', '#E5E2D4', '#8D8361'),
    P('Family on the beach', '#EDE6CF', '#B9A574'), P('Café owner on the harbour', '#E6E2D9', '#8F8574'),
  ],
  stats: [
    { id: 'stay', n: 72, suf: '%', t: 'of people who live beside the park say it is the reason they stay.' },
    { id: 'twice', n: 2, suf: 'x', t: 'Residents who walk in the park weekly are twice as likely to say their life is going well.' },
    { id: 'invest', n: 8, pre: '', suf: ' in 10', t: 'agree that money spent on the coast is money spent on their village.' },
  ],
  cine: [P('Walkers crossing the bay toward the seal banks', '#CFDCDC', '#3D6064'), P('The tide filling the channels at dusk', '#D3DADB', '#465A5E')],
  side: [
    { n: 61, suf: '%', t: 'say the coast near them is in better shape than ten years ago.', ph: P('Restored marsh at the Vergny breach', '#D5DEDB', '#56706C') },
    { n: 68, suf: '%', t: 'expect their children to be able to live and work by the bay.', ph: P('Children on the harbour wall', '#E6E2D9', '#8F8574') },
  ],
  shapes: [
    { t: 'Room to move', n: '1 in 3', p: 'residents think the shore should be held in place at any cost. The park works with the two thirds who would rather give it room, like at Vergny in 2014.' },
    { t: 'Quiet when it counts', n: '83%', p: 'support closing the outer banks while seal pups are born, up from 51% in 2010, once people saw the counts rise.' },
    { t: 'Hands that know it', n: '46%', p: 'of residents have a family member who has farmed, fished or grazed inside the park. Their knowledge sets the rules for each season.' },
  ],
  trail3: [P('Ranger and farmer at a gate', '#E3E6DB', '#7A8762'), P('Sheep crossing the dyke', '#E4E7DD', '#7F8B6A'), P('Volunteers planting marram', '#EDE6CF', '#B9A574'), P('Mill sluice gate', '#E2E5DF', '#7D8A80'), P('Tern fence at sunrise', '#F0EDE2', '#B9AC86')],
  programs: [
    { key: 'areas', href: 'areas.html', title: 'The <em>landscapes</em>', lead: 'Cliff, dune, marsh, meadow and bay are one system. Sand from the cliff feeds the dunes, the dunes shelter the meadows, and the marsh slows the tide for all of them.',
      points: [{ n: 57, suf: '%', t: 'of the park’s shore is now left to move on its own.', ph: P('Dune edge after a storm', '#ECE6D2', '#9C9068') }, { n: 80, suf: '%', t: 'of visitors name a single landscape as the reason they came.', ph: P('Boardwalk through the dunes', '#EDE6CF', '#B9A574') }, { n: 14, suf: ' cm', t: 'that the Vergny marsh has risen since the wall was opened.', ph: P('Silt layers in a marsh creek', '#DCE3DA', '#6F8463') }],
      pillars: [['Give the shore room', 'Move paths and car parks inland before the sea does it for us. The cliff path has moved three times since 1983.'], ['Let water back in', 'Raise the water in the meadows each winter and reopen old sea walls where farming no longer pays.'], ['Graze, do not mow', 'Sheep and cattle keep the grass at the height that flowers and nesting birds need.']],
      summary: ['Cliff top in May', 'Dune slack in June', 'Marsh at high tide', 'Meadow in flood', 'Bay at sunrise', 'The old mill'].map((l, i) => P(l, ...[['#E9ECE6', '#8FA3A4'], ['#EDE6CF', '#B9A574'], ['#DCE3DA', '#6F8463'], ['#E2E7D8', '#7F8F5E'], ['#D7E2E2', '#4F7577'], ['#E2E5DF', '#7D8A80']][i])) },
    { key: 'wildlife', href: 'wildlife.html', title: 'The <em>wildlife</em>', lead: 'Sixteen species are watched closely, from the seal colony to a single cushion of thrift. Most came back on their own once they were given time and space.',
      points: [{ n: 823, suf: '', t: 'seals counted on the banks in August 2026, from 11 in 1983.', ph: P('Seals hauled out on a bank', '#D5DEDD', '#5B6B6B') }, { n: 64, suf: '', t: 'pairs of spoonbills, a century after the last one nested here.', ph: P('Spoonbill colony in the alders', '#EEF0EA', '#9BA98A') }, { n: 31, suf: '', t: 'natterjack breeding pools, up from six before the pines came down.', ph: P('Natterjack in a dune pool', '#E9E4CF', '#8C865C') }],
      pillars: [['Count everything', 'Rangers and volunteers run 40 counts a year. The numbers decide where people can walk and when.'], ['Close, then open', 'Nesting beaches and pupping banks close for a season and reopen when the young have left.'], ['Watch without disturbing', 'Hides, telescopes and nest cameras put visitors close without anyone stepping onto the sand.']],
      summary: ['Grey seal pup', 'Avocet on a nest', 'Kittiwake ledge', 'Brown hares boxing', 'Little tern with a fish', 'Bittern in the reeds'].map((l, i) => P(l, ...[['#D9DDDA', '#6E7472'], ['#E6ECEA', '#7E918C'], ['#EDEFEA', '#8A9A9C'], ['#E8E2D2', '#9A8762'], ['#F0EDE2', '#B9AC86'], ['#E5E2D4', '#8D8361']][i])) },
    { key: 'stories', href: 'stories.html', title: 'The <em>people</em>', lead: 'Four villages sit inside the park. Shepherds, shrimp fishers, rangers and volunteers decide together how each season is run.',
      points: [{ n: 640, suf: '', t: 'volunteers gave at least one day to the park in 2026.', ph: P('Volunteers at the seal count', '#D9E0E0', '#5E7476') }, { n: 4, suf: '', t: 'families still graze the salt marsh, as they have since the 1700s.', ph: P('Lambs on the salt marsh', '#E3E6DB', '#7A8762') }, { n: 71, suf: '%', t: 'of residents say they have a say in how the park is run.', ph: P('Village meeting in the mairie', '#E6E2D9', '#8F8574') }],
      pillars: [['Rules made locally', 'Each winter the park, the communes and the graziers agree the year’s rota in an open meeting.'], ['Work that stays', 'Guides, wardens and shepherds are hired from the four villages first.'], ['Stories kept', 'Memories of the bay are recorded and kept in the archive at the Maison du Parc.']],
      summary: ['Shepherd at dawn', 'Shrimp nets drying', 'Ranger on a quad', 'Count sheet and pencil', 'School trip at the hide', 'Fisher’s hands'].map((l, i) => P(l, ...[['#E4E7DD', '#7F8B6A'], ['#E8E3D3', '#A0926A'], ['#D9E0E0', '#5E7476'], ['#E6E3D5', '#857A58'], ['#E2E6E3', '#7A8A88'], ['#E6E2D3', '#8D8566']][i])) },
  ],
  about: [P('The Maison du Parc', '#E2E6E3', '#7A8A88'), P('First park sign, 1983', '#E2E4DE', '#7A8480'), P('Campaign poster against the marina', '#E5E8E1', '#7C8C80'), P('Hélène Marchand in 1990', '#E2E4DE', '#7A8480'), P('Rangers’ hut on the dune', '#EDE6CF', '#B9A574'), P('Wall breach, 2014', '#D5DEDB', '#56706C'), P('Count ledger', '#E6E3D5', '#857A58'), P('Volunteer day on the beach', '#F0EDE2', '#B9AC86'), P('Spoonbill camera screen', '#ECEEE8', '#93A385'), P('Signal station restored', '#E2E5E2', '#808B8A')],
  quote: { q: 'We did not make the coast wild again. ==We stopped getting in its way,== and then we **paid attention.**', by: 'Hélène Marchand', role: 'Park director 1983-2001' },
};
