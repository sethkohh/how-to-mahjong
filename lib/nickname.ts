const FIRST = ["Kopi", "Teh Peng", "Kaya Toast", "Chilli Crab", "Roti Prata", "Ice Kacang", "Milo Dino", "Satay", "Laksa", "Chendol", "Durian", "Bak Kwa", "Mee Goreng", "Ondeh", "Char Siew", "Popiah"];
const SECOND = ["Auntie", "Uncle", "Ah Boy", "Ah Girl", "Boss", "Towkay", "Champion", "Otter", "Merlion", "Ninja", "Sifu", "Tiger"];

/** The same player always gets the same name, so nobody types one and nothing rude reaches the big screen. */
export function nickname(playerId: string) {
  let hash = 0;
  for (const c of playerId) hash = (hash * 31 + c.charCodeAt(0)) >>> 0;
  return `${FIRST[hash % FIRST.length]} ${SECOND[Math.floor(hash / FIRST.length) % SECOND.length]}`;
}
