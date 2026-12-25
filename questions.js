// HUSKILLION  •  Daily editor
// Paste your days between the two backticks below. No commas between questions.
// The game uses Seattle dates. Write up to 7 prompts per day, in playing order.
// Copy the example below the editor. Delete the example text you don't need.
// Save and publish questions.js. No other files need changing.
// Avoid backticks and dollar signs followed by a left brace in the editor.
(() => {
'use strict';
const DAILY = `
@2026-12-25
+ weedouts
+ football
+ minors
+ shops
+ food
+ engineering
+ alumni

`;

/* COPY EXAMPLE — paste only the lines from @ through the last answer into DAILY.

@2026-12-26
? Name a UW library or reading room.
10: Suzzallo Library|suz|suzzallo, Odegaard Library|ode|odegaard
15: Allen Library|allen
30: Engineering Library|eng library
60: Music Library, Art Library
85: East Asia Library, Foster Business Library|foster
100: Built Environments Library|built environments

+ game
+ rso
+ hood
+ water
+ sport
+ hike

END EXAMPLE

Start another question with ? or reuse an existing bank question with + and its ID.
Start another day with @YYYY-MM-DD. You can publish multiple days at once.
A comma separates answers. A vertical bar adds an alternate spelling to the SAME answer.
10 Tourist / 15 Overthinker / 30 Freshman / 60 Upperclassman / 85 True Husky
100 One in a Huskillion — exactly one per question. Other tiers can be omitted.
Repeat a tier line to add more answers. Blank lines are fine.
No schedule? The existing daily shuffle still runs. Practice uses the regular bank.
Check your work by opening the game URL with ?checkQuestions=1 at the end.
The checker reports errors and shows the complete order for each scheduled day.
Answer lists and future schedules are public in a static website. Publish daily
if you want to minimize spoilers. Keep already published days through Seattle midnight.
*/

// REGULAR BANK — reuse these IDs with + or edit the prompts below.
// Scheduled sets are reusable by ID and excluded from automatic rotation.
const scheduledOnly=new Set(["weedouts", "football", "minors", "shops", "food", "engineering", "alumni"]);
const REGULAR = `
# weedouts / UW / Rarer answers climb higher
? Name a UW course students call a “weed-out” early in college.
10: CHEM 142|gen chem 1|general chemistry 1, MATH 124|calc 1|calculus 1|differential calculus, MATH 125|calc 2|calculus 2|integral calculus
15: BIOL 180|bio 1|intro biology, CSE 121|intro to computer programming 1, MATH 126|calc 3|calculus 3|multivariable calculus, PHYS 121|physics 1|mechanics
30: BIOL 200|bio 2, CHEM 152|gen chem 2|general chemistry 2, CHEM 162|gen chem 3|general chemistry 3, CSE 122, CSE 123, ECON 200|microeconomics
30: MATH 120|precalc|precalculus, PHYS 122|physics 2
60: ACCTG 215, BIOL 220|bio 3, CHEM 120, CHEM 237|ochem 1|organic chemistry 1, CSE 142, CSE 143
60: ECON 201|macroeconomics, MATH 111, MATH 112, MATH 207|diff eq|math 307, MATH 208|linear algebra|math 308, PHYS 114
60: PHYS 123|physics 3, STAT 311
85: AA 210|statics, ACCTG 225, AMATH 301, CHEM 143, CHEM 145, CHEM 155
85: CHEM 165, CHEM 220, CHEM 238|ochem 2, CHEM 239|ochem 3, CSE 160, EE 215
85: MATH 135, MATH 136, MATH 224|math 324, PHYS 115, PHYS 116, Q SCI 291
85: STAT 220
100: MATH 134|accelerated honors calculus 1

# football / UW / Rarer answers climb higher
? Name a current or former UW Huskies football player.
10: Demond Williams Jr.|demond, Michael Penix Jr.|mpj, Rome Odunze
15: Denzel Boston, Jake Browning|browning, Jake Locker, Jalen McMillan, Jermaine Kearse, John Ross|john ross iii
15: Jonah Coleman, Myles Gaskin, Warren Moon
30: Austin Seferian-Jenkins, Bishop Sankey, Bralen Trice, Brock Huard, Budda Baker, Cade Otton
30: Dante Pettis, Grady Gross, Ja'Lynn Polk, Keith Price, Laiatu Latu, Mark Brunell
30: Marques Tuiasosopo|tui, Shaq Thompson, Sonny Sixkiller, Steve Emtman, Trent McDuffie, Vita Vea
30: Will Dissly, Zion Tupuola-Fetui|ztf
60: Ah Deong Reti Yang, Al Worley, Alameda Ta'amu, Alex McLaughlin, Ansu Sanoe, Arnie Weinmeister
60: Asa Thompson, Austin Simmons, Baron Naone, Beck Walker, Ben Ferber, Benji Olson
60: Bern Brostek, Billy Joe Hobert, Blaise LaVista, Bodpegn Miller, Brian Bonner Jr., Byron Murphy
60: C.J. Wallace, CJ Christian, Cam Cleeland, Carson Bruener, Champ Taulealea, Charlie Crowell
60: Chris Chandler, Chris Lawson, Chris Polk, Christian Moss, Chuck Carroll, Cody Pickett
60: Corey Dillon, Curtis Williams, D'Marco Farr, Damon Huard, Daniel Te'o-Nesheim, Danny Shelton
60: Darin Conley, Darrell Daniels, Dash Beierly, Dashon Goldson, Dave Hoffmann, Dave Pear
60: David Kopay, David Schwerzel, DeSean Watts, Decker DeGraaf, Deji Ajose, Dennis Brown
60: Derek Colman-Brusa, Derek Zammit, Derrick Johnson, Desmond Trufant, Dezmen Roebuck, Dillon Johnson
60: Dominic Harris, Don Heinrich, Donald Butler, Donovan Robinson Jr., Drew Azzopardi, Dylan Robinson
60: D’Aryhian Clemons, Edefuan Ulofoshio, Elias Johnson, Elijah Brown, Elijah Durr, Elinneus Davis
60: Elishah Jackett, Emmanuel Karnley, Eric Bjornson, Erik Folk, Ernie Conwell, Ernie Janet
60: Ezaya Tokio, Fred Provo, Gavin Day, Geirean Hatchett, George Fleming, Germie Bernard
60: Greg Lewis, Hayden Moore, Hugh McElhenny, Hugh Millen, Hunter Green, Hunter McKee
60: Isaiah Stanback, Isaiah Ward, JD Hill, Jace Burton, Jack Westover, Jacob Lane
60: Jacob Manu, Jake Flores, Jake Kupp, Jaxson Kirkland, Jayden Limar, Jeff Jaeger
60: Jerome Pathon, Jeron Jones, Jerramy Stevens, Jesse Ewell Jr., Jim Jones, Jim L. Mora
60: Jim Norton, Joe Toledo, John Mills, Jordan Clay, Jordan Washington, Joseph Peko
60: Julian McMahan, Justice Williams, Justin Hylkema, Kade Eldridge, Kai McClendon, KasenWilliams
60: Kayden Greene, Kekua Aumua, Kevin Gogan, Khalif Barnes, Kodi Greene, Kolt Dieterich
60: Ksani Jiles, Landen Hatchett, Lawyer Milloy, Lee Folkins, Lester Towns, Lincoln Kennedy
60: Logan George, Lowen Colman-Brusa, Luke Dunne, Marcel Reece, Marcus Peters, Mario Bailey
60: Mark Bruener, Marquis Cooper, Mason Foster, Mason James, Matthew Rogers, Napoleon Kaufman
60: Nesby Glasgow, Nick Harris, Olin Kreutz, Omar Khan, Parker Cross, Paul Mencke Jr.
60: Quaid Carr, Rahim Wright II, Rahshawn Clark, Rahsjon Duncan, Ramonz Adams Jr., Ramzak Fruean
60: Rashaan Shehee, Rashid Williams, Ray Frankowski, Reggie Rogers, Reggie Williams, Rich Alexis
60: Russell Davis II, Ryan Kean, Ryken Moon, Rylon Dillard-Allen, Sam Vyhlidal, Senio Kelemete
60: Siupeli Malamala, Soane Faasolo, Stanley Daniels, Steve Pelluer, Ta'a Malu, Ta'ita'i Uiagalelei
60: Taariq Al-Uqdah, Tank Johnson, Taylor Rapp, Tony Parrish, Treston "Kini" McMillan|kini mcmillan|treston mcmillan, Trez Davis
60: Tufanua Ionatana Umu-Cais, Tyler Robles, Victor Aiyewa, Victor Sanchez Hernandez, Vince Albritton, William Arley Smith
60: Xe'ree Alexander, Zaydrius Rainey-Sale
85: A.J. Carty, A.J. Kneip, Aaron Dumas, Aaron Fuller, Adam Mohammed, Adam Saul
85: Addison Shrock, Aidan Anderson, Alex Cook, Alex Froelich, Alex Johnson, Alphonzo Tuputala
85: Amandre Williams, Anay Nagarajan, Andre Baccellia, Andrew Hudson, Andrew Kirkland, Annas Davis
85: Antavius Sims, Anterio Thompson, Anthony James, Anthony Ward, Antonio Hill, Ariel Ngata
85: Armon Parker, Asa Turner, Audric Harris, Austin Harnetiaux, Austin Joyner, Austin Mack
85: Austin Osborne, Azeem Victor, Ben Burr-Kirven, Ben Hines, Ben Riva, Benning Potoa'e
85: Blake Gregory, Brandon Beaver, Brandon Lewis, Brandon McKinney, Brandon Wellington, Brayden Dickey
85: Braydon Bruener, Brendan Radley-Hiles, Brennan Holmes, Brian Clay, Brody Reese, Bryce Butler
85: Bryce Sterk, Caden Jumper, Caleb Berry, Caleb Johnston, Caleb Presley, Caleb Smith
85: Caleb Taylor, Cam Bright, Camden Sirmon, Camden VerStrate, Camdyn Stiegeler, Cameron Broussard
85: Cameron Davis, Cameron Van Winkle, Cameron Warchuck, Cameron Williams, Camilo Eifler, Capassio Cherry
85: Carson Smith, Carver Willis, Charlie Fuller, Chase Skuza, Chico McClatcher, Christian Galvan
85: Cleveland Wallace, Cole Norgaard, Coleman Shelton, Colin Tanigawa, Connor Cree, Connor Griffin
85: Connor O'Brien, Cooper McDonald, Corey Luciano, Cory Fuavai, Cory Littleton, Curley Reed III
85: D'Angalo Titialii, DJ Beavers, Damion Turpin, Dane Crane, Daniel Bridge-Gadd, Daniel Heimuli
85: Daniyel Ngata, Darren Barkins, Darren Gardenhire, David Ajamu, David Pritchard, Davit Boyajyan
85: Davon Banks, Demario King, Deontae Cooper, Derek Hunter, Deshawn Lynch, Deven Bryant
85: Devin Burleson, Devin Culp, Devin Hyde, Dexter Charles, DiAndre Campbell, Diesel Gordon
85: Dominic Macon, Dominique Hampton, Draco Bynum, Drew Before, Drew Fowler, Drew Sample
85: Drew Schultz, Duke Clinch, Dustin Bush, Dwayne Washington, Dylan Morris, Dyson McCutcheon
85: Elijah Jackson, Elijah Molden, Elijah Qualls, Emeka Megwa, Enokk Vimahi, Ephesians Prysock
85: Eric Rauch, Erik Kohler, Ethan Garbers, Ethan Moczulski, Evan Hudson, Ezekiel Turner
85: Faatui Tuitele, Fatu Sua-Godinet, Forrest Dunivin, Gaard Memmelaar, Gabe Nelson, Gage Harty
85: Gavin McDaniel, Giles Jackson, Greg Gaines, Gregory Ducre, Griffin Miller, Griffin Waiss
85: Habib Bello, Hau'oli Kikaha, Hayden Schuh, Henry Bainivalu, Henry Roberts, Hunter Bryant
85: Hunter Hansen, Hunter Solwold, Ian Biddle, Isaiah Gilchrist, Jabbar Muhammad, Jabez Tinae
85: Jack McCallister, Jack Shaffer, Jack Stewardson, Jack Yary, Jackson Girouard, Jackson Sirmon
85: Jacob Bandes, Jacob Eason, Jacob Kizer, Jacob Mason, Jacob Sirmon, Jacobe Covington
85: Jaden Green, Jaden Sheffey, Jahleel Heath, Jaivion Green, Jake Eldrenkamp, Jake Jennings
85: Jake Parnagian, Jake Wambaugh, Jakson Berman, Jalen Klemm, Jamaal Kearse, James Smith
85: Jared Hilbers, Jared Pulu, Jarett Finau, Jason Robinson Jr., Jason Scrempos, Javon Forward
85: Jay'Veon Sunday, Jayden Wayne, Jaydon Mickens, Jaylen Johnson, Jayvon Parker, Jeff Lindquist
85: Jeremiah Hunter, Jeremiah Martin, Jermaine Kelly, Jesse Callier, Jesse Martineau, Jesse Sosebee
85: JoJo McIntosh, Joe Mathis, Joe Tryon, Joel Whitford, John Clark, John Frazier
85: John Gardner, John Timu, John Turner, Jomon Dotson, Jonathan Epperson Jr., Jordan Chin
85: Jordan Lolohea, Jordan Miller, Jordan Perryman, Jordan Shaw, Jordan Whitney, Josh Banks
85: Josh Calvert, Josh Cuevas, Josh Rasmussen, Joshua Perkins, Josiah Bronson, Julius Buelow
85: Julius Irvin, Junior Faualo, Jusstis Warren, Justin Harrington, K.J. Carta-Samuels, K.J. Young
85: Kahlee Tafai, Kai Horton, Kaleb McGary, Kamari Pleasant, Kamren Fabiculanan, Kasen Kinchen
85: Keishawn Bierria, Keith Reynolds, Keith Taylor, Keleki Latu, Kendyl Taylor, Kentrell Love
85: Kevin Green Jr., Kevin King, Kevin Ryan, Kevin Smith, Kevin Thomson, Khmori House
85: Korey Durkee, Kristopher Moll, Kuao Peihopa, Kyle Nelson, Kyler Gordon, Kyler Manu
85: Lance Holtzclaw, Lavon Coleman, Lawrence Lagafuaina, Leroy Bryant, Levi Onwuzurike, Logan Bruce-Jones
85: Logan Hurst, Logan Lisherness, Logan Sagapolu, Lonyatta Alexander Jr., Luke Gayton, Luke Hutchison
85: Luke Lane, Luke Luchini, Luke Wattenberg, MJ Tafisi, Makana Haynes, Makell Esteen
85: Malik Braxton, Marcus Harris, Mark Redman, Marquis Spiker, Marvin Hall, Mason Stone
85: Mason West, Mason Wheeler, Matt James, Matt Preston, Matteo Mele, Maurice Heims
85: Max Richmond, Maximus McCree, Meki Pei, Micah Hatchie, Michael Hartvigson, Michael Kneip
85: Michael Levelle Watkins, Michael Neal, Mike Criste, Mike Petroff, Miki Ah You, Milton Hopkins Jr.
85: Mishael Powell, Myles Bryant, Myles Murao, Myles Rice, Nate Kalepo, Neel Salukhe
85: Nick Juran, Nik Little, Noa Ngalu, Noah Hellyer, Omari Evans, Owen Coutts
85: Owen Prentice, Paki Finau, Parker Brailsford, Patrick O'Brien, Peyton Henry, Peyton Waters
85: Princeton Fuimaono, Psalm Wooching, Puka Nacua, Quentin Moore, Quinten Pounds, Race Porter
85: Raiden Vines-Bright, Ralen Goforth, Ralph Kinne, Richard Newton, Ricky McCoy, Robert Wyrsch
85: Roger Rosengarten, Roice Cleeland, Ronnie Espedal, Ross Dolbec, Ruperake Fuavai, Ryan Bowman
85: Ryan Masel, Ryan Otton, Ryder Bumgarner, Salvon Ahmed, Sam Adams II, Sam Finnegan
85: Sam Huard, Sam Taimani, Sama Paama, Samuel Peacock, Sav'ell Smalls, Sawyer Racanelli
85: Scott Lawyer, Sean Constantine, Sean McGrew, Sean Parker, Sean Toomey-Stout, Sean Vergara
85: Sebastian Valdez, Sebastian Valerio, Sekai Asoau-Afoa, Shane Bowman, Shane Brostek, Shea Kuykendall
85: Siaosi Finau, Sidney Jones, Simote Pepa, Sione Potoa'e, Siosifa Tufunga, Styles Siva-Tu'u
85: Tacario Davis, Taelon Parson, Taeshaun Lyons, Taj Davis, Taniela Tupou, Taz Stevenson
85: Teddy Purcell, Terrell Bynum, Tevis Bartlett, Thaddeus Dixon, Thomas Tutogi, Thomas Vincent
85: Tim Horn, Tony Rodriguez, Travell Dixon, Travis Coons, Travis Feeney, Tre Watson
85: Trevor Allen, Trevor Walker, Trey Adams, Tristan Dunn, Tristan Vizcaino, Tristan Warner
85: Triston Brown, Troy Fautanu, Troy Petz, Tuli Letuligasenoa, Ty Jones, Tybo Rogers
85: Tyrese Johnson, Tyson Lang, Ulumoo Ale, Van Soderberg, Victor Curne, Vincent Holmes
85: Vincent Nunley, Voi Tunuufi, Wayne Taulapapa, Wesley Salyer, Weston Blackburn, Will Nixon
85: Will Pliska, Will Rogers, Will Shamburger, William Haskell, Wilson Schwartz, Zach Durfee
85: Zach Grossnickle, Zachary Henning, Zakhari Spears, Zechariah Brown, Zeke Pelluer
100: Bradley McGannon

# minors / UW / Rarer answers climb higher
? Name an undergraduate minor at UW Seattle.
10: Business|biz, Data Science|data sci, Informatics|info, Mathematics|math|maths
15: Applied Mathematics|amath|applied math, Business Administration|business admin, Entrepreneurship|entre, Global Health|gh, Spanish, Statistics|stats|stat
30: American Sign Language|asl, Architecture, Chemistry|chem, Education Learning and Society|els|education, English, History
30: Japanese, Law Societies and Justice|lsj, Marine Biology|marine bio, Music, Philosophy, Physics|phys
30: Political Science|polisci|pol s, Real Estate|re
60: Acting, Aeronautics and Astronautics|aa|aero astro|aerospace engineering, American Indian Studies|ais, Anthropology, Art History, Bioethics and Humanities
60: Chinese, Climate Science, Computational Finance, Computational Finance and Risk Management|cfrm, Construction Management, Dance
60: Disability Studies, Diversity, Earth and Space Sciences|ess, Environmental Studies|env studies, Ethics, French
60: Gender Women and Sexuality Studies|gwss, Geography, Human Rights, International Studies|jsis, Korean, Leadership
60: Linguistics, Materials Science and Engineering|mse|material science, Microbiology|microbio, Nutritional Sciences|nutrition, Public Policy
85: Aerospace Studies, Africa and the African Diaspora, Arabic, Architectural Studies, Arctic Studies, Atmospheric Sciences|atmos
85: Baltic Studies, Classical Studies, Classics and Ancient History, Comparative History of Ideas|chid, Comparative Islamic Studies, Comparative Religion
85: DXARTS, Danish, Design for Performance, Ecological Restoration, Environmental Cultures and Values, Environmental Public Health
85: Environmental Science and Terrestrial Resource Management|esrm, Estonian, European Studies, Finnish, Freshwater Science & Management, German Linguistics
85: German Studies, Greek, Hellenic Studies, History of Science, Indonesian Language and Culture|indonesian, Italian Language and Culture|italian
85: Jewish Studies, Labor Studies, Latin, Latin American and Caribbean Studies, Latvian, Lithuanian
85: Middle East Studies, Middle Eastern Languages and Cultures|melc, Military Science, Modern Hebrew, Naval Science, Neural Computation and Engineering|nce
85: Norwegian, Oceanography, Persian, Pharmaceutical Sciences|pharm sci, Portuguese Language & Luso-Brazilian Studies|portuguese|Portuguese Language and Luso Brazilian Studies, Quantitative Science
85: Russia East Europe and Central Asia Studies, Russian Language, Russian Literature/Slavic Literatures, Scandinavian Studies, Slavic Languages, Slavic Languages and Literatures
85: South Asian Languages and Cultures, Sustainability and Environmental Justice, Swedish, Technical and Professional Communication|tpc, Textual Studies & Digital Humanities, Theatre Studies|theater studies
85: Turkic Languages, Turkish, Urban Design and Planning|urban planning, Urban Ecological Design, Vietnamese Language and Culture|vietnamese
100: Paleobiology

# shops / UW / Rarer answers climb higher
? Name a U District shop. Groceries, coffee and boba count too.
10: H Mart, Safeway, Starbucks, Target|city target, Trader Joe’s|trader joe|tjs, University Book Store|ubookstore|uw bookstore|u book store|ubs
15: 7-Eleven|seven eleven|711, BOBA UP, BobaLust, Cafe on the Ave|coffee on the ave, Crossroads Trading|crossroads|crossroads trading co, Ding Tea|ding tea seattle
15: Lucky Vintage, Magus Books|magus|magus bookstore, Pink Gorilla|pink gorilla games, Sunright Tea Studio|sunright, TP Tea, The Alley
30: Bulldog News & Café|bulldog news|bulldog, Cafe Allegro|allegro, Cafe Happy, Cafe Solstice|solstice, Chayan, CoCo Fresh Tea & Juice|coco
30: Cold Plate, Don't Yell At Me, Hi-Fi Lo-Fi, Lucky Dog On The Ave|lucky dog, Macu Tea|macu tea uw, Morsel
30: Muddy Waters Coffee Company|muddy waters, Red Light Vintage & Costume|red light|red light vintage, Saint Bread, Seattle Best Tea, Sip House, Snowy Village
30: Sweet Alchemy Ice Creamery|sweet alchemy, Tea Republik, Timeless Tea, Trinity Market, Ugly Mug Cafe|ugly mug
60: Al's Music Games and Video|als music|als, Artist & Craftsman Supply|artist and craftsman, Boon Boona Coffee|boon boona, Fancy Plants Seattle|fancy plants, Gargoyles Statuary|gargoyles, George Coffee & Pastries|george coffee
60: Herkimer Coffee|herkimer, Joy Mini Mart, Neptune Music Co|neptune music, OH! Bear Cafe & TeaHouse|oh bear|oh bear cafe, PAWS Cat City|cat city|paws, Poindexter Coffee|poindexter
60: Seattle Records, Seven Market & Cafe|seven market|7 market, Shiga's Import Shop|shigas|shigas imports, Woolly Mammoth
85: Audi Seattle & University VW, Centerstage Dance Shop, Christian Science Reading Room (Third Church)|christian science reading room, Continent Books & Music, Davis Optical, Deako Lighting
85: Go E Bits, Innervisions, Oasis Antique Oriental Rugs, R+E Cycles (Rodriguez Bicycle Company)|r and e cycles|rodriguez bicycle company|re cycles, Ted Brown Music|ted brown, The Audio Connection
85: The Globe Bookstore, Tower Café, U Break I Fix, University Volkswagen Service Center, University Volkswagen|university vw, University Westmans Bagel|westmans|westmans bagel
85: Yan Tea
100: Edge of the Circle Books|edge of the circle

# food / UW / Rarer answers climb higher
? Name a food served at Center Table or Local Point. Past menus count.
10: Burger|hamburger|beef burger, Chicken tenders|tenders|chicken strips|dub me tenders, Fries|french fries|fry, Pasta|noodles, Pizza|pizza slice|slice of pizza
15: Cheese pizza|cheese slice, Cheeseburger, Chicken nuggets|nuggets, Chicken sandwich, Chicken wings|wings|fried chicken wings, Dub Burger|classic dub burger|dub street burger
15: Pancakes, Pepperoni pizza|pepperoni, Salad|garden salad, Sandwich|deli sandwich, Scrambled eggs|eggs
30: Alfredo pasta|alfredo|pasta alfredo, Bacon, Baked pasta, Breadstick|garlic breadstick, Breakfast burrito, Breakfast sandwich
30: Burrito, Caesar salad, Chicken Caesar salad, Chicken wrap, Chocolate chip cookie|cookie, Curly fries
30: French toast, Fried chicken|fried chicken drumsticks, Fruit|whole fruit, Garlic knots, Grilled cheese|toasted cheese, Hash browns|hash brown patty
30: Ice cream|soft serve|soft serve ice cream, Marinara pasta|marinara, Meatballs, Milkshake|shake, Onion rings, Pesto pasta|kale pesto
30: Rice, Soup, Turkey burger, Turkey sandwich|turkey cheddar sandwich, Veggie burger|plant based burger, Veggie pizza
30: Waffles|waffle, Yogurt
60: Apple, BBQ chicken pizza, BBQ chicken wrap, BLTC sandwich|blt|bltc, Banana, Biscuit & sausage gravy|biscuits and gravy
60: Broccoli cheddar soup, Buffalo chicken wrap, Cannoli|chocolate chip cannoli, Caprese sandwich, Chicken bacon ranch pizza, Chicken sausage|chicken sausage link
60: Chocolate chip pancakes, Chorizo breakfast burrito, French toast sticks, Greek pizza, Hawaiian pizza, Hellfire Burger
60: Husky Combo, Italian club sandwich|italian club, Lil Dub Burger|little dub burger, Meat lovers pizza, Nashville hot chicken sandwich|nashville chicken|hot chicken sandwich|spicy chicken sandwich, Orange
60: Pesto pizza, Plant based eggs|plant based scrambled eggs, Roasted carrots|herb roasted carrots, Sausage patty, Smokestack Burger, Supreme pizza
60: Tiramisu, Tomato basil soup|tomato soup, Tuna salad sandwich|tuna sandwich, Two bean chili|chili|fiery two bean chili
85: Andouille pepper jack scramble, Apple strudel, BBQ nugget plate, Bacon & onion quiche|quiche, Caprese pizza, Cheese rollettes|lasagna rollettes
85: Chicken rollette|cheese rollette and chicken, Chorizo pizza, Congee with ginger pork & egg|congee, Corn and rice pasta, Cuban breakfast sandwich, Garlic lemon chicken strips
85: Goat cheese pizza, Grilled broccolini, Ham & cheddar scramble, Ham and Havarti sandwich, Herb pasta, Honey glazed carrots
85: Honeycomb toffee ice cream, Italian sausage scramble, Jackfruit meatballs, Kale pesto alfredo cellentani, Mango pancakes, Mint chocolate chip ice cream
85: Mudslide ice cream, Mushroom & mozzarella scramble, Onion & pepper scramble, Plant based BBQ nuggets, Plant based sausage patty, Plant-based Alfredo
85: Plant-based Husky Combo, Roasted vegetable wrap|veggie wrap, Sausage rollette|cheese rollette and sausage, Spam and eggs bowl|hawaiian style spam and eggs bowl, Sundried tomato pesto cellentani, Tillamook ice cream
85: Turkish garbanzo bean salad, Upma with yogurt & lemon|upma, Vanilla bean ice cream
100: Tofu Goddess Sandwich|tofu goddess

# engineering / UW / Rarer answers climb higher
? Name a UW Seattle engineering club, society or competition team.
10: Formula Motorsports|formula|formula sae|fsae|formula racing|uwfm, Husky Robotics Team|hrt|husky robotics, Society of Advanced Rocket Propulsion|sarp|society for advanced rocket propulsion|uw rocketry|sarp rocket
15: Advanced Robotics|aruw|advanced robotics at uw, Engineers Without Borders|EWB, Husky Satellite Lab|hsl|husky sat|huskysat lab, IEEE/HKN|ieee|hkn|eta kappa nu|institute of electrical and electronics engineers, Society of Women Engineers|swe, Washington Superbike|superbike|wa superbike
30: American Institute of Aeronautics & Astronautics|AIAA, American Society of Civil Engineers|ASCE, American Society of Mechanical Engineers|ASME, Concrete Canoe, Design Build Fly|DBF, Human Powered Submarine Team|human powered submarine|hps|submarine team
30: Husky Micromouse, HuskyADAPT, National Society of Black Engineers|NSBE, Society of Hispanic Professional Engineers|shpe, Steel Bridge|steel bridge team, UW Solar|solar
30: WOOF3D|woof|washington open object fabricators, Washington Hyperloop|hyperloop
60: American Concrete Institute|aci, American Institute of Chemical Engineers|AIChE, BioExplore, Bioengineers Without Borders|BWB, Chem-E-Car, DubHacks
60: E-Truck, Engineers In Action|EIA, Human Centered Design & Engineering Student Association|hcdesa|hcde sa, Husky Coding Project|hcp, Husky Flying Club|HFC, IEEE Women in Engineering|ieee wie|wie|women in engineering
60: Institute of Industrial and Systems Engineers|iise|institute of industrial and system engineers, Makers at UW, Mechanical Contractors Association|mca|mcaa, Phi Sigma Rho, SACNAS, Tau Beta Pi|tbp
60: UW Engineering Student Council|uwesc|engineering student council, Women in Science and Engineering|wise
85: ASHRAE|ashrae student chapter, Accelerated Mechatronics Prototyping|AMP, Alpha Pi Mu, American Indian Science & Engineering Society|AISES, American Water Resources Association|AWRA, Association of Energy Engineers|AEE
85: ChemE Brewing & Distilling Club|ChemE Brew, Earthquake Engineering Research Institute|EERI, Fitness Tech, Global Renewable Infrastructure Development|GRID, Human Factors & Ergonomics Society|HFES, Institute of Transportation Engineers|ITE
85: Material Advantage, NOBCChE, Science and Engineering Business Association|SEBA, Society for the Advancement of Materials & Process Engineering|SAMPE
100: Project Indoor Farm

# alumni / UW / Rarer answers climb higher
? Name a notable person who attended UW Seattle. Graduating is optional.
10: Bruce Lee, Kelsey Plum, Kenny G|kenneth gorelick, Michael Penix Jr.|mpj, Rainn Wilson
15: Anna Faris, Brandon Roy, Hope Solo|hope amelia solo, Isaiah Thomas|isaiah thomas uw, Joel McHale, Kyle MacLachlan|kyle maclachlan
15: Markelle Fultz, Nate Robinson, Rick Steves, Rome Odunze
30: Brock Huard, Bruce Harrell, Budda Baker, Dale Chihuly, Dante Pettis, Dejounte Murray
30: Detlef Schrempf, Frances Farmer, Jaden McDaniels, Jake Browning|browning, Jake Locker, James Caviezel|jim caviezel
30: Jay Inslee, Jean Smart, Jermaine Kearse, Joe Rantz|joseph rantz, Ken Jennings, Mary Maxwell Gates|mary gates
30: Matisse Thybulle, Myles Gaskin, Ryan Lewis, Steve Emtman, Tim Lincecum, Warren Moon
60: Abdul Gaddy, Ada Limón, Adam Smith, Al Worley, Alameda Ta'amu, Ann Rule
60: Arnie Weinmeister, Benji Olson, Bern Brostek, Billy Joe Hobert, Bob Houbregs, Bob Sapp
60: Bonnie Dunbar, CJ Wallace, Cade Otton, Chris Chandler, Chris Polk, Christian Welp
60: Christine Gregoire, Chuck Carroll, Chuck Close, Cody Pickett, Corey Dillon, D'Marco Farr
60: Damon Huard, Daniel J. Evans|dan evans, Daniel Te'o-Nesheim, Danny Shelton, Darrell Daniels, Dashon Goldson
60: Dave Hoffmann, Dave Pear, David Kopay, Dawn Wells, Dennis Brown, Derrick Johnson
60: Dillon Johnson, Don Heinrich, Donald Butler, Dyan Cannon, Eldridge Recasner, Eric Bjornson
60: Ernie Conwell, Ernie Janet, Fred Provo, Gary Kildall, George Fleming, George Tsutakawa
60: Greg Lewis, Hugh McElhenny, Isaiah Stanback, Ivar Haglund, Ja'Lynn Polk, Jack Nichols
60: Jake Kupp, Jalen McMillan, James Edwards, Jeff Dean, Jeff Jaeger, Jerome Pathon
60: Jerramy Stevens, Jim Jones, Jim L. Mora, Jim Norton, Joe Toledo, John Okada
60: John Ross|john ross iii, Justin Holiday, Kevin Gogan, Khalif Barnes, Kim Thayil, Lawyer Milloy
60: Lee Folkins, Lester Towns, Lincoln Kennedy, Linda B. Buck, Lorenzo Romar, Louie Nelson
60: Marcel Reece, Marcus Peters, Mark Arm, Mark Bruener, Mark Brunell, Mark Emmert
60: Mark Sanford, Marques Tuiasosopo|tui, Marquis Cooper, Mason Foster, Matthew Rogers, Minoru Yamasaki
60: Napoleon Kaufman, Nesby Glasgow, Olin Kreutz, Phil Zevenbergen, Quincy Pondexter, Ray Frankowski
60: Reggie Williams, Richard Karn, Rod Thorn, Senio Kelemete, Shaq Thompson, Siupeli Malamala
60: Sonny Sixkiller, Spencer Hawes, Stanley Daniels, Steve Hawes, Steve Pelluer, Steve Pool
60: Tank Johnson, Taylor Rapp, Terrence Ross, Todd MacCulloch, Tom Robbins, Tony Parrish
60: Tony Wroten Jr., Tre Simmons, Trent McDuffie, Victor Aiyewa, Vince Albritton, Vita Vea
60: Will Dissly, William Arley Smith, William Bolcom, Wing Luke
85: Adrienne Martelli, Albert Rosellini, Albert Scott Crossfield, Alex Ifeanyichukwu Ekwueme, Alex Steffen, Alex Veley
85: Alfred M. Moen, Alfredo Arreguín, Allan Phillip Mustard, Allen Morgan, Alyson Shotz, Andrew Brimmer
85: Angus Bowmer, Ani Widyani, Anita Eileen Gale, Anna Cummins, Annabel Ritchie, Anne Salomon
85: Anomie Belle, Antxon Olarrea, Armida Alisjahbana, Art Wolfe, Arthur D. Levinson, Arthur R. Thompson
85: Ashutosh Chilkoti, Ayşenur Eygi, Barbara Ann Crancer, Bell M. Shimada, Beverly Cleary, Bill Atkinson
85: Bob Martin, Bob Wallace, Bob Will, Booth Gardner, Brad Walker, Brandon Prideaux
85: Brent Lillibridge, Brock Adams, Bruce W. Clingan, Bud Tribble, Cathy McMorris Rodgers, Charles Day
85: Chris DeWolfe, Clarence D. Martin, Conlin McCabe, Cornelia Ulrich, Craig Waibel, Cristian Roldan
85: Dafydd Williams, Dale Kinkade, Dallas McKennon, Dan Corson, Dan Dickau, Darryl N. Johnson
85: Daryl Chapin, David Bonderman, David Brooks, David Calder, David Eddings, David Estudillo
85: David Goodstein, David Guterson, David Horsey, Deborah Aschheim, Deborah Parker, Dennis Nyback
85: Derek Blake Booth, Diane Katsiaficas, Dionne Foster, Don Hume, Don Kardong, Donald Bren
85: Donald E. McQuinn, Donald Petersen, Dorothy Provine, Douglas Robinson, Dustin Nickerson, Dwight L. Stuart
85: Dylan Bruce, Earl Cole, Earl D. Eisenhower, Ed Felten, Ed Guthman, Ed Viesturs
85: Edward Carlson, Edwin L. MacLean, Elaine Tuttle Hansen, Elizabeth Haswell, Elizabeth Topham Kennan, Elizabeth Van Volkenburgh
85: Ellis McLoughlin, Elmer Gill, Emily Compagno, Eric Temple Bell, Erik M. Jorgensen, Ernest Martin
85: Esther Wilkins, Eteni Longondo, F. Lennox Campello, Faith Ireland, Fouad Ajami, Frank E. Garretson
85: Frank Herbert, Fred Beckey, Fredericka Foster, Garret Dillahunt, Gary Peacock, George "Pinky" Nelson
85: George C. Martin, George H. Hitchings, George Hunt, George J. Stigler, George John, George Nakashima
85: Geraldine Dawson, Gertrude F. Rempfer, Gordon Adam, Gordon Hirabayashi, Gordy Giovanelli, Greg Nickels
85: Greg Overstreet, Greg Weisenstein, Gregory C. Johnson, H. Kim Bottomly, H. Roger Morris, Hank Ketcham
85: Harley D. Nygren, Harold Hotelling, Harry Arend, Hean Tat Keh, Henry M. Jackson|scoop jackson, Horace Yomishi Mochizuki
85: Howard P. Robertson, Imogen Cunningham, Irene Reed, Irv Robbins, Irving Kanarek, J. Arthur Younger
85: Jack Endino, Jaime Herrera, Jake Lamb, Jake One, James B. Carrell, James G. Anderson
85: James Sun, James Wright, Jean-Paul Pecqueur, Jeannette Rankin, Jeffrey Brotman, Jeffrey C. Hall
85: Jeffrey Combs, Jennifer Dunn, Jennifer Hunter, Jerry Pournelle, Jill Otake, Jim McMillin
85: Joanna Fuhrman, Joe Franchino, John Aylward, John Fluke, John G. Matsusaka, John M. Fabian
85: John M. Koenig, John Patric, John Pollini, John Roderick, John Straley, John Urquhart
85: John White, Johnson Toribiong, Jon Brockman, Jonathan Bricker, Joseph John "Tym" Tymczyszyn, Julia Sweeney
85: Justin Dentmon, Karen A. Holbrook, Kate Deines, Kathleen Wakefield, Keith Harvey Miller, Kelly E. Taggart
85: Kelsey Schmidt, Ken Stringfellow, Kenji Yamada, Kent R. Weeks, Kermit Ritland, Kevin Stocker
85: Kitty Kelley, Kristin Halbrook, Kristin Hannah, Larry Coryell, Lauren J. King, Leann Hunley
85: Lee Shallat Chemel, Lena Kenin, Leonard H. Lavin, Lina Nilsson, Linda Bierds, Lindsay Elston
85: Lloyd Barber, Lois Wilfred Griffiths, Loren Carpenter, Lou Stewart, Louise Friberg, Luke Burbank
85: Lynn Woolsey, Mabel Byrd, Mable E. Buland Campbell, Malcolm Hamilton, Manick Sorcar, Margaret Allemang
85: Marilyn Stablein, Marilynne Robinson, Mark S. Ghiorso, Marquese Chriss, Martin Friedman, Martin Rodbell
85: Martin Welzel, Martina López, Mary Argo, Mary E. Brunkow, Mary Mapes, Mary Whipple
85: Matt Briggs, Maynard Pennell, Melvin Defleur, Michael Hardt, Michael Mackey, Michael P. Anderson
85: Michael R. Barratt, Michael Schick, Mike Blowers, Mike Luckovich, Mike McGavick, Milton O. Thompson
85: Mohamed Hashish, Morgan Christen, Muhammad Zafar Iqbal, Nancy Carman, Norie Sato, Norm Rice
85: Norman D. Dicks, Orin C. Smith, P. T. Deutermann, PZ Myers, Pamela Reed, Pan Cheng-tsung
85: Pat Russell, Patricia J. Lancaster, Patricia Louise Dudley, Patrick Duffy, Paul Brass, Paul Kuniholm
85: Paul Zellinsky, Paula Mary Turnbull, Peter Adkison, Peter Blecha, Peter Hallock, Peter Rinearson
85: Peter W. Chiarelli, Queenie Chu, Ralph Angel, Raquel Montoya-Lewis, Ratul Mahajan, Richard F. Gordon
85: Richard Sparks, Rielly Milne, Rita R. Colwell, Rob Gibson, Rob McKenna, Rob Saka
85: Robb Weller, Robert A. Dahl, Robert Armstrong, Robert G. Roeder, Robert J. Helberg, Robert Moch
85: Robert Osborne, Robert Zubrin, Robin Raphel, Robin Reid, Roger Shimomura, Ron Chew
85: Ron Dittemore, Ronald R. Van Stockum, Ruth Todd, Sally Jewell, Salvador Mendoza Jr., Sammy White
85: Sanford Brown, Sarah Andrews, Sean White, Sharon Hillier, Shoshichi Kobayashi, Stan Boreson
85: Stanley G. Love, Stephen McAlpine, Steve Wiebe, Steven Holl, Steven Rogel, Summer Ross
85: Susan Hekman, Susan Silver, Suzan DelBene, Suzanna Darcy-Henneman, Suzanne Matson, T. K. Jones
85: Takuji Yamashita, Tatsuji Suga, Ted Woolsey, Tess Gallagher, Tessa Lau, Thom Jones
85: Thor C. Tollefson, Tim Paterson, Timothy Egan, Tina Kotek, Tom Foley, Tom Lantos
85: Tom M. Apostol, Tracy L. Garrett, Tristram Coffin, Ukshin Hoti, Venise Chan, Veronica Perez
85: Victor Grinich, Victor Mills, Victor Steinbrueck, Virginia Minnich, Waldo R. Tobler, Waldo Semon
85: Wang Chiu-Hwa, Warren G. Magnuson, Warren Westlund, Wendy Boss, Will Crothers, William C. Dement
85: William Foege, William H. Holloman III, William Hutchinson, William Ka Ming Lau, William Quillian, William S. Ayer
85: Yehuda Hayuth, Yoshihiko Miyauchi, Zelma Maine-Jackson
100: Joseph Sutter|joe sutter


# bldg / Campus / Think past the postcard ones.
? Name a UW Seattle building.
10: Suzzallo Library|suzzallo|suz, HUB|husky union building, Kane Hall|kane|kne, Odegaard Library|odegaard|ode, Allen Center|cse|paul allen center
15: Gerberding Hall|gerberding|ger, Red Square Garage|central plaza garage, Drumheller Fountain|frosh pond, Meany Hall|meany, Bagley Hall|bagley|bag
30: Mary Gates Hall|mgh|mary gates, Smith Hall|smi, Savery Hall|savery|sav, Guggenheim Hall|guggenheim|gug, Sieg Hall|sieg, Johnson Hall|johnson|jhn
60: Loew Hall|loew|low, More Hall|more|mor, Gowen Hall|gowen|gwn, Thomson Hall|thomson|tho, Denny Hall|denny|den
85: Anderson Hall|anderson, Winkenwerder Hall|winkenwerder|wfs, Roberts Hall|roberts, Wilcox Hall|wilcox, Mueller Hall|mueller|mue, Lewis Hall|lewis, Clark Hall|clark, Communications Building|cmu, Hutchinson Hall|hutch hall
100: Atmospheric Sciences Building|atg

# ave / The Ave / Your third stop, not your first.
? Name a place to eat or drink in the U District.
10: Starbucks|sbux, Chipotle, Thai Tom, Aladdin Gyro-Cery|aladdins|aladdin, Big Time Brewery|big time
15: Dick's|dicks drive in, Husky Den, Panda Express|panda, Subway, McDonald's|mcds
30: Cafe Allegro|allegro, Sweet Alchemy, Shultzy's|shultzys, Cafe On The Ave, Agua Verde
60: Samir's Mediterranean Grill|samirs, Morsel, Xi'an Noodles|xian noodles, Thanh Vi, Off The Rez
85: Bulldog News, Cafe Solstice|solstice, Memo's|memos, Ugly Mug, College Inn Pub|college inn, Schultzy's Annex, Flowers Bar|flowers, Chi Mac, Portage Bay Cafe|portage bay
100: Mee Sum Pastry|mee sum

# study / Study spots / Somewhere with an outlet.
? Name a place students study at UW.
10: Suzzallo Reading Room|suzzallo|reading room, Odegaard|ode, HUB|husky union building, Allen Library|allen, Their Dorm|dorm
15: Starbucks, Red Square, The Quad|quad, Library|the library, Home|bedroom
30: Research Commons|rc, Mary Gates Hall|mgh, CSE Atrium|allen center atrium, Foster Library|foster, Engineering Library|eng library
60: East Asia Library|gowen library, Health Sciences Library|hsl, Art Library, Music Library, Parnassus Cafe|parnassus
85: Math Research Library|math library, Drama Library, Suzzallo Cafe, Husky Union Lyceum|lyceum, Instructional Center|ic, Allen Center Breakout Room|breakout room, Intellectual House|ethnic cultural center, Burke Museum Cafe, Sylvan Grove Theater|sylvan grove
100: Grieg Garden

# hfs / Living and eating / West, north, or somewhere quieter.
? Name a UW residence hall or campus eatery.
10: Lander Hall|lander, Alder Hall|alder, McMahon Hall|mcmahon, Local Point, Husky Den
15: Haggett Hall|haggett, The 8|the eight, Greek Row, Mercer Court|mercer, Center Table
30: Terry Hall|terry, Maple Hall|maple, Elm Hall|elm, Poplar Hall|poplar, By George
60: McCarty Hall|mccarty, Willow Hall|willow, Madrona Hall|madrona, District Market, Orin's Place|orins
85: Oak Hall|oak, Hansee Hall|hansee, Stevens Court|stevens, Cultivate, Public Grounds, Cedar Apartments|cedar, Radford Court|radford, Nordheim Court|nordheim, Blakeley Village|blakeley
100: Laurel Village|laurel

# rso / Clubs and teams / Rarer than Robotics.
? Name a UW club or engineering team.
10: ASUW, Husky Robotics|robotics, Dance Club, Chess Club|chess, Ski Club|husky ski club
15: DubHacks, IEEE, ACM, Key Club, Greek Life|fraternity|sorority
30: Society of Women Engineers|swe, Formula Motorsports|formula sae|uwfm, SARP|society for advanced rocket propulsion, The Daily, Indian Student Association|isa
60: EcoCAR, Advanced Robotics at UW|aruw, Rainy Dawg Radio|rainy dawg, SHPE, NSBE
85: Husky Satellite Lab|huskysat|hsl, Human Powered Submarine|hps|submarine, Design Build Fly|dbf, HuskyADAPT|adapt, Engineers Without Borders|ewb, Husky Flying Club|flying club, SASE, UW Solar, Husky Coding Project|hcp
100: Washington Superbike|superbike

# major / Academics / Someone has to study it.
? Name a UW major.
10: Computer Science|cs|cse, Biology|bio, Psychology|psych, Business|bba|foster, Economics|econ
15: Undecided|pre major, Pre-Med|premed, Engineering, Electrical and Computer Engineering|ece|ee, Informatics|info
30: Mechanical Engineering|meche|me, Political Science|polisci, Nursing, Public Health, Mathematics|math
60: Aeronautics and Astronautics|aa|aerospace, Industrial Engineering|ise|indye, Oceanography|ocean, Philosophy|phil, Geography|geog
85: Bioresource Science and Engineering|bse, Atmospheric Sciences|atmos, Linguistics|ling, Classics, Astronomy|astro, Scandinavian Studies|scand, Aquatic and Fishery Sciences|safs|fish, Earth and Space Sciences|ess, Guitar
100: Comparative History of Ideas|chid

# sport / Husky sports / Not just Saturdays in the stadium.
? Name a sport played by a UW varsity or club team.
10: Football, Basketball, Soccer, Volleyball, Baseball
15: Quidditch, Hockey|ice hockey, Swimming, Wrestling, Esports
30: Rowing|crew, Softball, Track and Field|track, Tennis, Golf
60: Gymnastics, Cross Country|xc, Beach Volleyball, Lacrosse, Ultimate Frisbee|ultimate
85: Sailing, Water Polo, Rugby, Rock Climbing|climbing, Badminton, Fencing, Squash, Archery, Curling
100: Kendo

# spot / Landmarks / Look up, or look down.
? Name an outdoor spot or landmark on campus.
10: Red Square, The Quad|quad|liberal arts quad, Drumheller Fountain|drumheller|frosh pond, Cherry Blossoms|cherry trees, Husky Stadium
15: W Statue|the w, Suzzallo Steps, HUB Lawn, Burke-Gilman Trail|burke gilman, Gerberding Tower
30: Rainier Vista, George Washington Statue|george statue, Broken Obelisk|obelisk, Waterfront Activities Center|wac, Denny Field
60: Sylvan Grove Columns|sylvan columns, Medicinal Herb Garden|herb garden, Union Bay Natural Area|ubna, UW Farm, IMA Fields
85: Grieg Statue, Columns of Sylvan Theater, Friendship Grove, Portage Bay Vista, Denny Yard, Blaine Bench, Memorial Way, Stevens Way, Theodor Jacobsen Observatory|observatory
100: Kincaid Ravine

# sea / Seattle / Skip the needle.
? Name a Seattle landmark or attraction.
10: Space Needle, Pike Place Market|pike place, Mount Rainier|rainier, Lumen Field, Chihuly Garden and Glass|chihuly
15: Gum Wall, First Starbucks|original starbucks, T-Mobile Park, Great Wheel|ferris wheel, Smith Tower
30: Gas Works Park|gas works, MoPOP, Fremont Troll|troll, Kerry Park, Woodland Park Zoo|zoo
60: Seattle Aquarium|aquarium, Ballard Locks|locks, Museum of Flight, Discovery Park, Climate Pledge Arena
85: Olympic Sculpture Park|sculpture park, Volunteer Park Conservatory|conservatory, MOHAI, Lenin Statue|lenin, Ye Olde Curiosity Shop|curiosity shop, Waiting for the Interurban|interurban, Seattle Pinball Museum|pinball museum, Kubota Garden, Wall of Death
100: Hat n Boots

# hood / Neighborhoods / Get off the light rail somewhere new.
? Name a Seattle neighborhood.
10: U District|university district, Capitol Hill|cap hill, Ballard, Fremont, Downtown
15: Bellevue, Redmond, Belltown, Queen Anne, South Lake Union|slu
30: Wallingford, Ravenna, Green Lake, Pioneer Square, West Seattle
60: Roosevelt, Northgate, Magnolia, Beacon Hill, Columbia City
85: Laurelhurst, Montlake, Eastlake, Wedgwood, Georgetown, Delridge, Portage Bay, Bitter Lake, Rainier Beach
100: Haller Lake

# water / Water / Plenty to cross.
? Name a Seattle-area waterway or bridge.
10: Lake Washington, Puget Sound, Lake Union, Green Lake, 520 Bridge|520
15: Columbia River, I-90 Bridge|i90, Pacific Ocean, Montlake Bridge, Snoqualmie River
30: Elliott Bay, Montlake Cut|the cut, Fremont Bridge, University Bridge, Ballard Bridge
60: Portage Bay, Union Bay, Aurora Bridge, West Seattle Bridge, Lake Sammamish
85: Fremont Cut, Ship Canal Bridge, Salmon Bay, Duwamish River|duwamish, Shilshole Bay|shilshole, Spokane Street Swing Bridge|swing bridge, South Park Bridge, Bitter Lake, Haller Lake
100: Ravenna Creek

# work / Careers / Think beyond the cloud.
? Name a company with a Seattle-area office.
10: Amazon|aws, Microsoft|msft, Google, Boeing, Starbucks
15: Apple, Meta|facebook, Costco, Nordstrom, T-Mobile|tmobile
30: Expedia, Zillow, REI, Redfin, Blue Origin
60: Valve, Nintendo of America|nintendo, Alaska Airlines, Paccar, Tableau
85: Fluke, SpaceX, F5, Stoke Space, Impinj, Helion, Kymeta, Starfish Space, Gravitics
100: Zap Energy

# hike / Weekend trips / Bring a rain shell.
? Name a Washington mountain, trail or park.
10: Mount Rainier|rainier, Rattlesnake Ledge|rattlesnake, Mount Si, Olympic National Park, Discovery Park
15: Mount Hood, Mount Baker, Mount St Helens|st helens, Mount Adams, Snoqualmie Pass
30: Poo Poo Point, Snow Lake, Lake 22, Wallace Falls, Deception Pass
60: Mailbox Peak, Colchuck Lake, Franklin Falls, Heather Lake, Lake Serene
85: The Enchantments|enchantments, Maple Pass Loop|maple pass, Mount Pilchuck, Ebey Landing, Shi Shi Beach, Sauk Mountain, Gothic Basin, Mount Dickerman, Lena Lake
100: Kendall Katwalk

# game / Game day / Listen closely.
? Name something you see or hear on a Husky game day.
10: Purple and Gold|purple, Dubs, Marching Band|band, Football, Fans
15: The Wave|wave, Touchdown, Tailgating|tailgate, Cheerleaders, Student Section|dawg pack
30: Bow Down to Washington|bow down, Harry the Husky|harry, Sailgating|boats, Husky Stadium, Go Dawgs Chant|go dawgs
60: W Flags|flag, Siren|husky siren, Lake Washington, Mount Rainier, Light Rail
85: Fireworks, Alumni Band, Flyover, Coin Toss, Blimp, Kayaks, Husky Harbor, Senior Walk, Instant Replay
100: Chain Crew

`;

// ENGINE — nothing below here needs editing.
const TIERS=[10,15,30,60,85,100], regular=[], plans=new Map(), errors=[];
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  .replace(/&/g,' and ').replace(/['’.]/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/^the /,'').replace(/ /g,'');
function parse(source,daily){
  let day='',meta=null,current=null,entries=regular;
  const report=(line,msg)=>{
    errors.push((daily?'Daily':'Bank')+' line '+line+': '+msg);
    if(daily && day)plans.set(day,null);
  };
  function finish(){
    if(!current)return;
    const q=current; current=null;
    const fail=msg=>report(q.line,q.prompt+' — '+msg);
    if(q.answers.filter(a=>a.points===100).length!==1)return fail('Provide exactly one 100-point answer.');
    const seen=new Map();
    for(const a of q.answers)for(const variant of [a.name,...a.aliases]){
      const key=norm(variant);
      if(!key||key.length>60)return fail('Check answer length or spelling for '+variant);
      if(seen.has(key)&&seen.get(key)!==a)return fail('Conflicting name or alias: '+variant);
      seen.set(key,a);
    }
    if(!q.prompt||entries.some(p=>p.id===q.id||norm(p.prompt)===norm(q.prompt)))return fail('Empty or repeated question.');
    entries.push(q);
  }
  source.split(/\r?\n/).forEach((raw,i)=>{
    const s=raw.trim(),line=i+1;
    if(!s||s.startsWith('//'))return;
    if(daily&&s.startsWith('@')){
      finish();day=s.slice(1).trim();entries=[];
      const date=new Date(day+'T00:00:00Z');
      if(!/^\d{4}-\d\d-\d\d$/.test(day)||!Number.isFinite(+date)||date.toISOString().slice(0,10)!==day)
        return report(line,'Invalid date '+day);
      if(plans.has(day))return report(line,'Duplicate date '+day);
      plans.set(day,entries);return;
    }
    if(daily&&!day)return report(line,'Add @YYYY-MM-DD before the first prompt.');
    if(!daily&&s.startsWith('#')){finish();meta=s.slice(1).trim().split(' / ');return;}
    if(daily&&s.startsWith('+')){
      finish();const id=s.slice(1).trim(),q=regular.find(p=>p.id===id);
      if(!q||entries.some(p=>p.id===id||norm(p.prompt)===norm(q.prompt)))return report(line,'Unknown or repeated ID '+id);
      entries.push(q);return;
    }
    if(s.startsWith('?')){
      finish();
      const [id,category,hint]=daily?['daily-'+day+'-'+entries.length,'Daily','']:meta||[];
      if(!id)return report(line,'Missing bank ID.');
      current={id,category,hint,prompt:s.slice(1).trim(),answers:[],line};meta=null;return;
    }
    const match=s.match(/^(10|15|30|60|85|100)\s*:\s*(.*)$/);
    if(!current||!match)return report(line,'Expected a question or tier. Check '+s.slice(0,45));
    for(const text of match[2].split(',')){
      if(!text.trim())continue;
      const [name,...aliases]=text.split('|').map(v=>v.trim());
      current.answers.push({name,aliases,points:Number(match[1])});
    }
  });
  finish();
}
parse(REGULAR,false);
parse(DAILY,true);
for(const [day,entries] of plans)if(entries&&(!entries.length||entries.length>7)){
  errors.push(day+' needs 1–7 questions.');plans.set(day,null);
}
const BANK=[...regular,...Array.from(plans.values()).flatMap(day=>(day||[]).filter(q=>q.id.startsWith('daily-')))];
function getDailyDeck(dateKey,seedSuffix=''){
  const chosen=seedSuffix?[]:[...(plans.get(dateKey)||[])];
  let h=2166136261;
  for(const ch of dateKey+seedSuffix)h=Math.imul(h^ch.charCodeAt(0),16777619);
  function rand(){
    let t=h=h+0x6D2B79F5|0;
    t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);
    return ((t^t>>>14)>>>0)/4294967296;
  }
  const pool=regular.filter(q=>!scheduledOnly.has(q.id));
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
  for(const q of pool){
    if(chosen.length===7)break;
    if(!chosen.some(p=>p.id===q.id||norm(p.prompt)===norm(q.prompt)))chosen.push(q);
  }
  return chosen;
}
window.DawgQuestions={TIERS,BANK,getDailyDeck,errors};
if(errors.length)console.warn('Huskillion question check',errors);
if(typeof location!=='undefined'&&new URLSearchParams(location.search).get('checkQuestions')==='1'){
  const panel=document.createElement('dialog');
  panel.style.cssText='position:fixed;inset:0;margin:auto;width:min(680px,94vw);max-height:88vh;overflow:auto;background:white;color:#241342;padding:22px;font:16px/1.5 system-ui;white-space:pre-wrap';
  const lines=['Huskillion question check',regular.length+' reusable prompts · '+plans.size+' scheduled dates','',
    ...(errors.length?errors:['All checks passed.'])];
  if(!plans.size)lines.push('No custom dates yet. The regular shuffle is active.');
  for(const [date,entries] of plans){
    lines.push('',date+' · '+(entries?entries.length+' scheduled, '+(7-entries.length)+' automatic':'Invalid schedule. Using regular shuffle.'));
    getDailyDeck(date).forEach((q,i)=>lines.push((i+1)+'. '+q.prompt+' ('+q.answers.length+' answers)'));
  }
  panel.textContent=lines.join('\n')+'\n\n';
  const toolsPanel=document.createElement('div');toolsPanel.id='uw-question-tools';panel.append(toolsPanel);
  const close=document.createElement('button');close.textContent='Close';close.onclick=()=>panel.close();panel.append(close);
  document.body.append(panel);panel.showModal();
}
})();
