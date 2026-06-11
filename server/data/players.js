// Curated dataset of iconic English top-flight club-seasons.
// Each player: { name, pos, rating } where pos is the player's natural role and
// rating is an overall 0-99. Squads intentionally mix positions so any squad can
// (loosely) fill any formation slot, exactly like the real 38-0 draft.

export const CLUBS = [
  {
    name: "Manchester United",
    season: "1998-99",
    players: [
      { name: "Peter Schmeichel", pos: "GK", rating: 89 },
      { name: "Gary Neville", pos: "RB", rating: 82 },
      { name: "Jaap Stam", pos: "CB", rating: 87 },
      { name: "Ronny Johnsen", pos: "CB", rating: 80 },
      { name: "Denis Irwin", pos: "LB", rating: 83 },
      { name: "Roy Keane", pos: "CM", rating: 90 },
      { name: "Paul Scholes", pos: "CM", rating: 88 },
      { name: "David Beckham", pos: "RW", rating: 89 },
      { name: "Ryan Giggs", pos: "LW", rating: 88 },
      { name: "Dwight Yorke", pos: "ST", rating: 86 },
      { name: "Andy Cole", pos: "ST", rating: 85 },
      { name: "Ole Gunnar Solskjaer", pos: "ST", rating: 83 },
      { name: "Nicky Butt", pos: "CM", rating: 79 },
      { name: "Jesper Blomqvist", pos: "LW", rating: 76 }
    ]
  },
  {
    name: "Arsenal",
    season: "2003-04",
    players: [
      { name: "Jens Lehmann", pos: "GK", rating: 84 },
      { name: "Lauren", pos: "RB", rating: 81 },
      { name: "Sol Campbell", pos: "CB", rating: 87 },
      { name: "Kolo Toure", pos: "CB", rating: 83 },
      { name: "Ashley Cole", pos: "LB", rating: 85 },
      { name: "Patrick Vieira", pos: "CM", rating: 90 },
      { name: "Gilberto Silva", pos: "CM", rating: 82 },
      { name: "Freddie Ljungberg", pos: "RW", rating: 84 },
      { name: "Robert Pires", pos: "LW", rating: 88 },
      { name: "Thierry Henry", pos: "ST", rating: 94 },
      { name: "Dennis Bergkamp", pos: "ST", rating: 89 },
      { name: "Jose Antonio Reyes", pos: "LW", rating: 80 },
      { name: "Edu", pos: "CM", rating: 78 },
      { name: "Sylvain Wiltord", pos: "ST", rating: 79 }
    ]
  },
  {
    name: "Manchester City",
    season: "2017-18",
    players: [
      { name: "Ederson", pos: "GK", rating: 87 },
      { name: "Kyle Walker", pos: "RB", rating: 85 },
      { name: "Nicolas Otamendi", pos: "CB", rating: 83 },
      { name: "Aymeric Laporte", pos: "CB", rating: 84 },
      { name: "Fabian Delph", pos: "LB", rating: 78 },
      { name: "Fernandinho", pos: "CM", rating: 86 },
      { name: "Kevin De Bruyne", pos: "CM", rating: 93 },
      { name: "David Silva", pos: "CM", rating: 89 },
      { name: "Raheem Sterling", pos: "RW", rating: 86 },
      { name: "Sergio Aguero", pos: "ST", rating: 90 },
      { name: "Leroy Sane", pos: "LW", rating: 85 },
      { name: "Gabriel Jesus", pos: "ST", rating: 83 },
      { name: "Bernardo Silva", pos: "RW", rating: 84 },
      { name: "Ilkay Gundogan", pos: "CM", rating: 83 }
    ]
  },
  {
    name: "Liverpool",
    season: "2019-20",
    players: [
      { name: "Alisson", pos: "GK", rating: 89 },
      { name: "Trent Alexander-Arnold", pos: "RB", rating: 87 },
      { name: "Virgil van Dijk", pos: "CB", rating: 91 },
      { name: "Joe Gomez", pos: "CB", rating: 81 },
      { name: "Andrew Robertson", pos: "LB", rating: 86 },
      { name: "Fabinho", pos: "CM", rating: 85 },
      { name: "Jordan Henderson", pos: "CM", rating: 84 },
      { name: "Georginio Wijnaldum", pos: "CM", rating: 83 },
      { name: "Mohamed Salah", pos: "RW", rating: 90 },
      { name: "Roberto Firmino", pos: "ST", rating: 86 },
      { name: "Sadio Mane", pos: "LW", rating: 89 },
      { name: "Naby Keita", pos: "CM", rating: 80 },
      { name: "Xherdan Shaqiri", pos: "RW", rating: 79 },
      { name: "Divock Origi", pos: "ST", rating: 77 }
    ]
  },
  {
    name: "Chelsea",
    season: "2004-05",
    players: [
      { name: "Petr Cech", pos: "GK", rating: 88 },
      { name: "Paulo Ferreira", pos: "RB", rating: 80 },
      { name: "John Terry", pos: "CB", rating: 88 },
      { name: "Ricardo Carvalho", pos: "CB", rating: 85 },
      { name: "William Gallas", pos: "LB", rating: 83 },
      { name: "Claude Makelele", pos: "CM", rating: 86 },
      { name: "Frank Lampard", pos: "CM", rating: 89 },
      { name: "Arjen Robben", pos: "RW", rating: 85 },
      { name: "Damien Duff", pos: "LW", rating: 82 },
      { name: "Didier Drogba", pos: "ST", rating: 86 },
      { name: "Eidur Gudjohnsen", pos: "ST", rating: 81 },
      { name: "Joe Cole", pos: "LW", rating: 81 },
      { name: "Tiago", pos: "CM", rating: 78 },
      { name: "Mateja Kezman", pos: "ST", rating: 76 }
    ]
  },
  {
    name: "Leicester City",
    season: "2015-16",
    players: [
      { name: "Kasper Schmeichel", pos: "GK", rating: 82 },
      { name: "Danny Simpson", pos: "RB", rating: 75 },
      { name: "Wes Morgan", pos: "CB", rating: 78 },
      { name: "Robert Huth", pos: "CB", rating: 78 },
      { name: "Christian Fuchs", pos: "LB", rating: 77 },
      { name: "N'Golo Kante", pos: "CM", rating: 87 },
      { name: "Danny Drinkwater", pos: "CM", rating: 79 },
      { name: "Riyad Mahrez", pos: "RW", rating: 86 },
      { name: "Marc Albrighton", pos: "LW", rating: 76 },
      { name: "Jamie Vardy", pos: "ST", rating: 86 },
      { name: "Shinji Okazaki", pos: "ST", rating: 76 },
      { name: "Demarai Gray", pos: "LW", rating: 74 },
      { name: "Andy King", pos: "CM", rating: 73 },
      { name: "Leonardo Ulloa", pos: "ST", rating: 75 }
    ]
  },
  {
    name: "Manchester United",
    season: "2007-08",
    players: [
      { name: "Edwin van der Sar", pos: "GK", rating: 86 },
      { name: "Wes Brown", pos: "RB", rating: 79 },
      { name: "Rio Ferdinand", pos: "CB", rating: 88 },
      { name: "Nemanja Vidic", pos: "CB", rating: 88 },
      { name: "Patrice Evra", pos: "LB", rating: 84 },
      { name: "Michael Carrick", pos: "CM", rating: 83 },
      { name: "Paul Scholes", pos: "CM", rating: 86 },
      { name: "Cristiano Ronaldo", pos: "RW", rating: 93 },
      { name: "Ryan Giggs", pos: "LW", rating: 84 },
      { name: "Wayne Rooney", pos: "ST", rating: 88 },
      { name: "Carlos Tevez", pos: "ST", rating: 85 },
      { name: "Nani", pos: "RW", rating: 80 },
      { name: "Anderson", pos: "CM", rating: 78 },
      { name: "Owen Hargreaves", pos: "CM", rating: 80 }
    ]
  },
  {
    name: "Tottenham Hotspur",
    season: "2016-17",
    players: [
      { name: "Hugo Lloris", pos: "GK", rating: 85 },
      { name: "Kyle Walker", pos: "RB", rating: 83 },
      { name: "Toby Alderweireld", pos: "CB", rating: 86 },
      { name: "Jan Vertonghen", pos: "CB", rating: 84 },
      { name: "Danny Rose", pos: "LB", rating: 81 },
      { name: "Victor Wanyama", pos: "CM", rating: 81 },
      { name: "Mousa Dembele", pos: "CM", rating: 83 },
      { name: "Dele Alli", pos: "CM", rating: 84 },
      { name: "Christian Eriksen", pos: "RW", rating: 86 },
      { name: "Harry Kane", pos: "ST", rating: 88 },
      { name: "Son Heung-min", pos: "LW", rating: 84 },
      { name: "Erik Lamela", pos: "RW", rating: 79 },
      { name: "Eric Dier", pos: "CB", rating: 80 },
      { name: "Vincent Janssen", pos: "ST", rating: 74 }
    ]
  },
  {
    name: "Manchester City",
    season: "2011-12",
    players: [
      { name: "Joe Hart", pos: "GK", rating: 84 },
      { name: "Pablo Zabaleta", pos: "RB", rating: 82 },
      { name: "Vincent Kompany", pos: "CB", rating: 88 },
      { name: "Joleon Lescott", pos: "CB", rating: 80 },
      { name: "Gael Clichy", pos: "LB", rating: 80 },
      { name: "Yaya Toure", pos: "CM", rating: 87 },
      { name: "Gareth Barry", pos: "CM", rating: 80 },
      { name: "David Silva", pos: "CM", rating: 88 },
      { name: "Samir Nasri", pos: "RW", rating: 83 },
      { name: "Sergio Aguero", pos: "ST", rating: 89 },
      { name: "Edin Dzeko", pos: "ST", rating: 83 },
      { name: "Mario Balotelli", pos: "ST", rating: 82 },
      { name: "James Milner", pos: "RW", rating: 80 },
      { name: "Adam Johnson", pos: "LW", rating: 77 }
    ]
  },
  {
    name: "Blackburn Rovers",
    season: "1994-95",
    players: [
      { name: "Tim Flowers", pos: "GK", rating: 80 },
      { name: "Henning Berg", pos: "RB", rating: 78 },
      { name: "Colin Hendry", pos: "CB", rating: 81 },
      { name: "Ian Pearce", pos: "CB", rating: 75 },
      { name: "Graeme Le Saux", pos: "LB", rating: 80 },
      { name: "Tim Sherwood", pos: "CM", rating: 79 },
      { name: "Mark Atkins", pos: "CM", rating: 73 },
      { name: "Stuart Ripley", pos: "RW", rating: 76 },
      { name: "Jason Wilcox", pos: "LW", rating: 76 },
      { name: "Alan Shearer", pos: "ST", rating: 90 },
      { name: "Chris Sutton", pos: "ST", rating: 84 },
      { name: "Kevin Gallacher", pos: "ST", rating: 76 },
      { name: "David Batty", pos: "CM", rating: 78 },
      { name: "Jeff Kenna", pos: "RB", rating: 73 }
    ]
  },
  {
    name: "Liverpool",
    season: "2008-09",
    players: [
      { name: "Pepe Reina", pos: "GK", rating: 85 },
      { name: "Alvaro Arbeloa", pos: "RB", rating: 78 },
      { name: "Jamie Carragher", pos: "CB", rating: 84 },
      { name: "Daniel Agger", pos: "CB", rating: 81 },
      { name: "Fabio Aurelio", pos: "LB", rating: 78 },
      { name: "Javier Mascherano", pos: "CM", rating: 85 },
      { name: "Xabi Alonso", pos: "CM", rating: 87 },
      { name: "Steven Gerrard", pos: "CM", rating: 90 },
      { name: "Dirk Kuyt", pos: "RW", rating: 80 },
      { name: "Fernando Torres", pos: "ST", rating: 89 },
      { name: "Albert Riera", pos: "LW", rating: 77 },
      { name: "Yossi Benayoun", pos: "RW", rating: 79 },
      { name: "Ryan Babel", pos: "LW", rating: 76 },
      { name: "Lucas Leiva", pos: "CM", rating: 77 }
    ]
  },
  {
    name: "Chelsea",
    season: "2016-17",
    players: [
      { name: "Thibaut Courtois", pos: "GK", rating: 87 },
      { name: "Cesar Azpilicueta", pos: "RB", rating: 85 },
      { name: "David Luiz", pos: "CB", rating: 84 },
      { name: "Gary Cahill", pos: "CB", rating: 82 },
      { name: "Marcos Alonso", pos: "LB", rating: 82 },
      { name: "N'Golo Kante", pos: "CM", rating: 88 },
      { name: "Nemanja Matic", pos: "CM", rating: 82 },
      { name: "Cesc Fabregas", pos: "CM", rating: 83 },
      { name: "Pedro", pos: "RW", rating: 82 },
      { name: "Diego Costa", pos: "ST", rating: 86 },
      { name: "Eden Hazard", pos: "LW", rating: 90 },
      { name: "Victor Moses", pos: "RW", rating: 79 },
      { name: "Willian", pos: "LW", rating: 81 },
      { name: "Michy Batshuayi", pos: "ST", rating: 76 }
    ]
  }
];
